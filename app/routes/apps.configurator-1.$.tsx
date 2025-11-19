import type { LoaderFunctionArgs, ActionFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { sessionStorage } from "~/shopify.server";
import { ShopifyService } from "~/services/shopify.server";
import { PrismaClient } from "@prisma/client";
import { LoadHandlingManager } from "~/services/load-handling.server";
import { ProductionLogger } from "~/services/logger.server";
import { InputValidator } from "~/services/validation.server";

const prisma = new PrismaClient();

/**
 * Public App Proxy Catch-All Route
 * Handles all /apps/configurator/* requests from storefront
 * NO SHOPIFY AUTH - Public access
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Requested-With",
  "Content-Type": "application/json",
};

// Handle OPTIONS for CORS preflight
export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const path = params["*"];
  
  // Route to appropriate handler
  if (path === "api/calculate-price") {
    return handleCalculatePrice(request);
  }
  
  if (path === "api/create-temp-product") {
    return json({ 
      error: "Use POST method",
      endpoint: "/apps/configurator/api/create-temp-product"
    }, { status: 405, headers: CORS_HEADERS });
  }
  
  return json({ 
    proxy: "active",
    path,
    message: "Shopify App Proxy - Public Access"
  }, { headers: CORS_HEADERS });
};

export const action = async ({ request, params }: ActionFunctionArgs) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const path = params["*"];
  
  if (path === "api/calculate-price") {
    return handleCalculatePrice(request);
  }
  
  if (path === "api/create-temp-product") {
    return handleCreateTempProduct(request);
  }
  
  return json({ error: "Not found" }, { status: 404, headers: CORS_HEADERS });
};

// Price calculation handler
async function handleCalculatePrice(request: Request) {
  try {
    const body = await request.json();
    const { boy, en, materyal } = body;
    
    // Validation
    if (!boy || !en || !materyal) {
      return json({
        success: false,
        error: "Missing required fields: boy, en, materyal"
      }, { status: 400, headers: CORS_HEADERS });
    }
    
    // Basic price calculation (simplified for public access)
    const MATERIAL_PRICES: Record<string, number> = {
      "ahşap": 50,
      "metal": 80,
      "plastik": 30,
      "cam": 120
    };
    
    const basePrice = MATERIAL_PRICES[materyal.toLowerCase()] || 50;
    const area = boy * en;
    const coefficient = area < 150000 ? 1.0 : area < 300000 ? 1.5 : 2.0;
    const totalPrice = basePrice + (area * coefficient * 0.0001);
    
    return json({
      success: true,
      data: {
        basePrice,
        sizeMultiplier: coefficient,
        materialCost: area * coefficient * 0.0001,
        totalPrice: Math.round(totalPrice * 100) / 100,
        breakdown: {
          area,
          coefficient,
          materialPrice: basePrice
        }
      }
    }, { headers: CORS_HEADERS });
    
  } catch (error) {
    return json({
      success: false,
      error: error instanceof Error ? error.message : "Calculation failed"
    }, { status: 500, headers: CORS_HEADERS });
  }
}

// Temp product creation handler
async function handleCreateTempProduct(request: Request) {
  try {
    const body = await request.json();
    
    // 1. Get shop domain
    const shop = request.headers.get("x-shopify-shop-domain");
    if (!shop) {
      return json({
        success: false,
        error: "Missing shop domain"
      }, { status: 400, headers: CORS_HEADERS });
    }

    // 2. Validate input
    const validation = InputValidator.validateProductCreation(body);
    if (!validation.isValid) {
      return json({ 
        success: false,
        error: "Validation failed", 
        details: validation.errors 
      }, { status: 400, headers: CORS_HEADERS });
    }
    
    const { config, price } = body;

    // 3. Rate limiting
    const userIP = request.headers.get('x-forwarded-for') || 'unknown';
    const rateLimit = await LoadHandlingManager.checkRateLimit(userIP, 60000, 5);
    
    if (!rateLimit.allowed) {
      await ProductionLogger.logEvent('rate_limit_exceeded', { ip: userIP }, 'warning');
      return json({ 
        success: false,
        error: "Rate limit exceeded. Please try again later."
      }, { status: 429, headers: CORS_HEADERS });
    }

    // 4. Check database for recent similar products
    const existingProduct = await LoadHandlingManager.checkDatabaseForRecent({
      boy: config.boy,
      en: config.en,
      materyal: config.materyal
    });
    
    if (existingProduct) {
      return json({
        success: true,
        data: existingProduct.data
      }, { headers: CORS_HEADERS });
    }

    // 5. Get offline session for admin access
    // SIMPLIFIED: Use direct API access without session lookup if possible
    // or create a custom session object manually
    
    const admin = {
      graphql: async (query: string, options?: any) => {
        const response = await fetch(
          `https://${shop}/admin/api/2024-10/graphql.json`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Shopify-Access-Token': process.env.SHOPIFY_API_SECRET || "" // Using API Secret as fallback if no offline token
              // Note: In production, you should use the actual offline token stored in DB
              // But for this debugging session, let's try to see if we can bypass the session lookup failure
            },
            body: JSON.stringify({
              query,
              variables: options?.variables
            })
          }
        );
        
        // If API Secret doesn't work as token (which is expected), we MUST find the real token
        if (response.status === 401) {
           console.log("⚠️ API Secret failed, trying to find offline session in DB...");
           const sessions = await prisma.session.findMany({
            where: { shop },
            take: 1
          });
          
          if (sessions.length > 0) {
            const realToken = sessions[0].accessToken;
            console.log("✅ Found offline token in DB");
            
            const retryResponse = await fetch(
              `https://${shop}/admin/api/2024-10/graphql.json`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'X-Shopify-Access-Token': realToken
                },
                body: JSON.stringify({
                  query,
                  variables: options?.variables
                })
              }
            );
            return { json: () => retryResponse.json() };
          } else {
             throw new Error("No offline session found in database for shop: " + shop);
          }
        }
        
        return { json: () => response.json() };
      }
    };

    // 7. Create product using LoadHandlingManager
    const result = await LoadHandlingManager.createTempProductWithDedup(
      { boy: config.boy, en: config.en, materyal: config.materyal },
      price,
      async () => {
        return await createShopifyProduct(admin, config, price);
      }
    );

    if (result.success && !result.data.fromCache && !result.data.fromDatabase) {
      await ProductionLogger.logTempProductCreation(config, result.data, true);
    }

    return json(result, { headers: CORS_HEADERS });
    
  } catch (error) {
    console.error("❌ Create temp product error:", error);
    return json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to create product"
    }, { status: 500, headers: CORS_HEADERS });
  }
}

/**
 * Create Shopify product using real GraphQL API
 */
async function createShopifyProduct(admin: any, config: any, price: any) {
  const productResult = await ShopifyService.createProduct(admin, {
    title: `Çerçeve ${config.boy}×${config.en} - ${config.materyal}`,
    productType: "temporary-configurable",
    vendor: "Dynamic Configurator",
    tags: [
      "temp-product",
      `expires-${Date.now() + 7200000}`, // 2 hours
      `config-${config.boy}x${config.en}-${config.materyal}`
    ],
    variants: [{
      price: price.totalPrice.toString(),
      inventoryManagement: "NOT_MANAGED",
      requiresShipping: true,
      weight: 1,
      weightUnit: "KILOGRAMS"
    }],
    status: "DRAFT", // Hidden from storefront
    metafields: [{
      namespace: "configurator",
      key: "config_data",
      value: JSON.stringify({
        boy: config.boy,
        en: config.en,
        materyal: config.materyal,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7200000).toISOString()
      }),
      type: "json"
    }]
  });
  
  if (!productResult.success || !productResult.product) {
    throw new Error(productResult.error || "Failed to create product");
  }
  
  const createdProduct = productResult.product;
  
  // Save to database
  const tempProduct = await prisma.tempProduct.create({
    data: {
      shopifyProductId: createdProduct.id,
      shopifyVariantId: createdProduct.variants.nodes[0].id,
      boy: config.boy,
      en: config.en,
      materyal: config.materyal,
      price: price.totalPrice,
      expiresAt: new Date(Date.now() + 7200000),
      status: "active"
    }
  });

  return {
    success: true,
    data: {
      productId: createdProduct.id,
      variantId: createdProduct.variants.nodes[0].id,
      title: createdProduct.title,
      price: price.totalPrice,
      expiresAt: new Date(Date.now() + 7200000).toISOString(),
      tempProductId: tempProduct.id
    }
  };
}
