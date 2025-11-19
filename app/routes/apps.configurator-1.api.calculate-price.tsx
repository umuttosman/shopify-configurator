import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { InputValidator } from "../services/validation.server";
import { priceCache, getPriceCacheKey } from "../services/cache.server";
import { ProductionLogger } from "../services/logger.server";

type MaterialType = "ahşap" | "metal" | "plastik" | "cam";

interface PricingConfig {
  boy: number;
  en: number;
  materyal: MaterialType;
}

interface PriceCalculation {
  basePrice: number;
  sizeMultiplier: number;
  materialCost: number;
  totalPrice: number;
  breakdown: {
    area: number;
    coefficient: number;
    materialPrice: number;
  };
}

const PRICING_MATRIX = {
  sizeCoefficients: {
    "0-500": {
      "0-300": 1.0,
      "301-600": 1.2,
      "601-1000": 1.5
    },
    "501-1000": {
      "0-300": 1.3,
      "301-600": 1.6,
      "601-1000": 2.0
    },
    "1001-2000": {
      "0-300": 1.8,
      "301-600": 2.2,
      "601-1000": 2.8
    }
  },
  materialPrices: {
    "ahşap": { basePrice: 50, perUnitMultiplier: 0.1 },
    "metal": { basePrice: 80, perUnitMultiplier: 0.15 },
    "plastik": { basePrice: 30, perUnitMultiplier: 0.08 },
    "cam": { basePrice: 120, perUnitMultiplier: 0.2 }
  } as Record<MaterialType, { basePrice: number; perUnitMultiplier: number }>
};

function getSizeCoefficient(boy: number, en: number): number {
  const boyRange = boy <= 500 ? "0-500" : boy <= 1000 ? "501-1000" : "1001-2000";
  const enRange = en <= 300 ? "0-300" : en <= 600 ? "301-600" : "601-1000";
  
  return PRICING_MATRIX.sizeCoefficients[boyRange]?.[enRange] || 1.0;
}

function calculatePrice(config: PricingConfig): PriceCalculation {
  const { boy, en, materyal } = config;
  
  if (!PRICING_MATRIX.materialPrices[materyal]) {
    throw new Error(`Unknown material: ${materyal}`);
  }
  
  const area = boy * en;
  const coefficient = getSizeCoefficient(boy, en);
  const material = PRICING_MATRIX.materialPrices[materyal];
  
  const materialCost = material.basePrice;
  const sizeCost = area * coefficient * material.perUnitMultiplier;
  const totalPrice = materialCost + sizeCost;
  
  return {
    basePrice: material.basePrice,
    sizeMultiplier: coefficient,
    materialCost: sizeCost,
    totalPrice: Math.round(totalPrice * 100) / 100,
    breakdown: {
      area,
      coefficient,
      materialPrice: material.basePrice
    }
  };
}

// Public loader - no auth required
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json",
  };
  
  return json({ 
    endpoint: "/apps/configurator/api/calculate-price",
    method: "POST",
    status: "ready" 
  }, { headers });
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const startTime = Date.now();
  
  // Add CORS headers for storefront access
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405, headers });
  }
  
  try {
    const rawConfig = await request.json();
    
    const validation = InputValidator.validatePricingConfig(rawConfig);
    
    if (!validation.isValid) {
      await ProductionLogger.logAPIPerformance(
        "/apps/configurator/api/calculate-price",
        request.method,
        400,
        Date.now() - startTime
      );
      
      return json(
        {
          success: false,
          error: "Validation failed",
          details: validation.errors
        },
        { status: 400, headers }
      );
    }
    
    const config: PricingConfig = validation.sanitizedData!;
    
    const cacheKey = getPriceCacheKey(config.boy, config.en, config.materyal);
    const cachedPrice = priceCache.get<PriceCalculation>(cacheKey);
    
    if (cachedPrice) {
      await ProductionLogger.logAPIPerformance(
        "/apps/configurator/api/calculate-price",
        request.method,
        200,
        Date.now() - startTime
      );
      
      return json(
        { success: true, data: cachedPrice, cached: true },
        { headers }
      );
    }
    
    const priceCalculation = calculatePrice(config);
    
    priceCache.set(cacheKey, priceCalculation);
    
    await ProductionLogger.logAPIPerformance(
      "/apps/configurator/api/calculate-price",
      request.method,
      200,
      Date.now() - startTime
    );
    
    return json(
      { success: true, data: priceCalculation, cached: false },
      { headers }
    );
    
  } catch (error) {
    console.error("Price calculation error:", error);
    
    await ProductionLogger.logAPIPerformance(
      "/apps/configurator/api/calculate-price",
      request.method,
      500,
      Date.now() - startTime
    );
    
    return json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error"
      },
      { status: 500, headers }
    );
  }
};
