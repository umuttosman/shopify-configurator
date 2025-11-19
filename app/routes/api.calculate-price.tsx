import { ActionFunctionArgs, json } from "@remix-run/node";
import { ProductionLogger } from "../services/logger.server";
import { InputValidator } from "../services/validation.server";
import { priceCache, getPriceCacheKey } from "../services/cache.server";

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

// Pricing Matrix - Real implementation data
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
    totalPrice: Math.round(totalPrice * 100) / 100, // Round to 2 decimals
    breakdown: {
      area,
      coefficient,
      materialPrice: material.basePrice
    }
  };
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const startTime = Date.now();
  
  if (request.method !== "POST") {
    await ProductionLogger.logAPIPerformance(
      "/api/calculate-price", 
      request.method, 
      405, 
      Date.now() - startTime
    );
    return json({ error: "Method not allowed" }, { status: 405 });
  }
  
  try {
    const rawConfig = await request.json();
    
    // Validate and sanitize input
    const validation = InputValidator.validatePricingConfig(rawConfig);
    
    if (!validation.isValid) {
      await ProductionLogger.logAPIPerformance(
        "/api/calculate-price", 
        "POST", 
        400, 
        Date.now() - startTime
      );
      return json({ 
        error: "Validation failed", 
        details: validation.errors 
      }, { status: 400 });
    }
    
    const config: PricingConfig = validation.sanitizedData!;
    
    // Check cache first
    const cacheKey = getPriceCacheKey(config.boy, config.en, config.materyal);
    const cachedPrice = priceCache.get<PriceCalculation>(cacheKey);
    
    if (cachedPrice) {
      const duration = Date.now() - startTime;
      await ProductionLogger.logAPIPerformance("/api/calculate-price", "POST", 200, duration);
      
      return json({
        success: true,
        data: cachedPrice,
        cached: true
      });
    }
    
    // Calculate price
    const priceCalculation = calculatePrice(config);
    const duration = Date.now() - startTime;
    
    // Store in cache
    priceCache.set(cacheKey, priceCalculation);
    
    // Log successful calculation
    await ProductionLogger.logPriceCalculation(config, priceCalculation, duration);
    await ProductionLogger.logAPIPerformance("/api/calculate-price", "POST", 200, duration);
    
    return json({
      success: true,
      data: priceCalculation,
      cached: false
    });
    
  } catch (error) {
    const duration = Date.now() - startTime;
    
    console.error("Price calculation error:", error);
    
    await ProductionLogger.logEvent("price_calculation_failed", {
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
      duration
    }, 'error');
    
    await ProductionLogger.logAPIPerformance("/api/calculate-price", "POST", 500, duration);
    
    return json(
      { error: error instanceof Error ? error.message : "Calculation failed" },
      { status: 500 }
    );
  }
};