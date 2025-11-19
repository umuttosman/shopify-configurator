import { ActionFunctionArgs, json } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import { PrismaClient } from "@prisma/client";
import { LoadHandlingManager } from "../services/load-handling.server";
import { ProductionLogger } from "../services/logger.server";
import { ShopifyService } from "../services/shopify.server";
import { InputValidator } from "../services/validation.server";

const prisma = new PrismaClient();

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }
  
  try {
    // Check for internal app token OR admin session
    const appToken = request.headers.get("X-Shopify-Access-Token");
    const isInternalRequest = appToken === process.env.SHOPIFY_API_SECRET;
    
    let admin;
    
    if (isInternalRequest) {
      // Internal request from app proxy - use offline session
      const shop = request.headers.get("X-Shopify-Shop-Domain");
      if (!shop) {
        return json({ error: "Missing shop domain" }, { status: 400 });
      }
      
      // Get offline session
      const sessions = await prisma.session.findMany({
        where: { shop },
        orderBy: { expires: 'desc' },
        take: 1
      });
      
      if (!sessions || sessions.length === 0) {
        return json({ 
          error: "No active session. Please install the app first." 
        }, { status: 401 });
      }
      
      // Create admin client from session
      const session = sessions[0];
      admin = {
        graphql: async (query: string, options?: any) => {
          const response = await fetch(
            `https://${shop}/admin/api/2024-10/graphql.json`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Shopify-Access-Token': session.accessToken
              },
              body: JSON.stringify({
                query,
                variables: options?.variables
              })
            }
          );
          return { json: () => response.json() };
        }
      };
    } else {
      // Regular admin request
      const authResult = await authenticate.admin(request);
      admin = authResult.admin;
    }
    
    const rawData = await request.json();
    
    // Validate input
    const validation = InputValidator.validateProductCreation(rawData);
    
    if (!validation.isValid) {
      return json({ 
        error: "Validation failed", 
        details: validation.errors 
      }, { status: 400 });
    }
    
    const { config, price } = rawData;
    
    // Rate limiting check
    const userIP = request.headers.get('x-forwarded-for') || 'localhost';
    const rateLimit = await LoadHandlingManager.checkRateLimit(
      userIP, 
      60000, // 1 minute window
      5      // Max 5 product creations per minute per IP
    );
    
    if (!rateLimit.allowed) {
      await ProductionLogger.logEvent('rate_limit_exceeded', {
        ip: userIP,
        remaining: rateLimit.remaining,
        resetTime: rateLimit.resetTime
      }, 'warning');
      
      return json({ 
        error: "Rate limit exceeded. Please try again later.",
        retryAfter: Math.ceil((rateLimit.resetTime - Date.now()) / 1000)
      }, { status: 429 });
    }

    // Check database for recent similar products first
    const existingProduct = await LoadHandlingManager.checkDatabaseForRecent({
      boy: config.boy,
      en: config.en,
      materyal: config.materyal
    });
    
    if (existingProduct) {
      return json(existingProduct);
    }

    // Use load handling manager with deduplication
    const result = await LoadHandlingManager.createTempProductWithDedup(
      { boy: config.boy, en: config.en, materyal: config.materyal },
      price,
      async () => {
        // This is the actual product creation function using real Shopify API
        return await createShopifyProduct(admin, config, price);
      }
    );

    if (result.success && !result.data.fromCache && !result.data.fromDatabase) {
      // Log to our own activity log only for new creations
      await ProductionLogger.logTempProductCreation(
        config,
        result.data,
        true
      );
    }

    return json(result);
    
  } catch (error) {
    console.error("Temp product creation error:", error);
    
    await ProductionLogger.logTempProductCreation(
      {},
      null,
      false,
      error instanceof Error ? error.message : String(error)
    );
    
    return json(
      { error: error instanceof Error ? error.message : "Product creation failed" },
      { status: 500 }
    );
  }
};

/**
 * Create Shopify product using real GraphQL API
 */
async function createShopifyProduct(admin: any, config: any, price: any) {
  // Use ShopifyService for product creation
  const productResult = await ShopifyService.createProduct(admin, {
    title: `Çerçeve ${config.boy}×${config.en} - ${config.materyal}`,
    productType: "temporary-configurable",
    vendor: "Dynamic Configurator",
    tags: [
      "temp-product",
      `expires-${Date.now() + 7200000}`, // 2 hours from now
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
  
  // Save to our database for cleanup tracking
  const tempProduct = await prisma.tempProduct.create({
    data: {
      shopifyProductId: createdProduct.id,
      shopifyVariantId: createdProduct.variants.nodes[0].id,
      boy: config.boy,
      en: config.en,
      materyal: config.materyal,
      price: price.totalPrice,
      expiresAt: new Date(Date.now() + 7200000), // 2 hours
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