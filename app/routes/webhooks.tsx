/**
 * Shopify Webhooks Handler
 * Handles order creation and other Shopify events
 */

import { ActionFunctionArgs, json } from "@remix-run/node";
import { PrismaClient } from "@prisma/client";
import { ProductionLogger } from "../services/logger.server";
import crypto from "crypto";

const prisma = new PrismaClient();

/**
 * Verify Shopify webhook signature
 */
function verifyWebhook(data: string, hmacHeader: string | null): boolean {
  if (!hmacHeader) return false;

  const secret = process.env.SHOPIFY_API_SECRET;
  if (!secret) {
    console.error("SHOPIFY_API_SECRET not configured");
    return false;
  }

  const hash = crypto.createHmac("sha256", secret).update(data, "utf8").digest("base64");

  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(hmacHeader));
}

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    // Get webhook topic from header
    const topic = request.headers.get("X-Shopify-Topic");
    const hmacHeader = request.headers.get("X-Shopify-Hmac-Sha256");
    const shopDomain = request.headers.get("X-Shopify-Shop-Domain");

    // Get raw body for signature verification
    const rawBody = await request.text();

    // Verify webhook signature (in production)
    if (process.env.NODE_ENV === "production") {
      if (!verifyWebhook(rawBody, hmacHeader)) {
        console.error("Invalid webhook signature");
        return json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const data = JSON.parse(rawBody);

    console.log(`📨 Received webhook: ${topic} from ${shopDomain}`);

    // Route to appropriate handler
    switch (topic) {
      case "orders/create":
        await handleOrderCreate(data);
        break;

      case "orders/updated":
        await handleOrderUpdate(data);
        break;

      case "orders/cancelled":
        await handleOrderCancel(data);
        break;

      case "products/delete":
        await handleProductDelete(data);
        break;

      default:
        console.log(`Unhandled webhook topic: ${topic}`);
    }

    return json({ success: true, topic });
  } catch (error) {
    console.error("Webhook processing error:", error);

    await ProductionLogger.logEvent(
      "webhook_processing_error",
      {
        error: error instanceof Error ? error.message : "Unknown error",
        stack: error instanceof Error ? error.stack : undefined,
      },
      "error"
    );

    // Always return 200 to Shopify to prevent retries on our errors
    return json({ success: false, error: "Processing error" }, { status: 200 });
  }
};

/**
 * Handle order creation webhook
 */
async function handleOrderCreate(order: any): Promise<void> {
  console.log(`📦 Processing order creation: ${order.id} (${order.name})`);

  try {
    // Check if order contains temporary products
    for (const lineItem of order.line_items || []) {
      // Check if this is a configurator temp product
      const isTempProduct =
        lineItem.properties?.some(
          (prop: any) => prop.name === "_configurator_temp_product" && prop.value === "true"
        ) || false;

      if (isTempProduct) {
        // Find the temp product in our database
        const tempProduct = await prisma.tempProduct.findFirst({
          where: {
            shopifyProductId: `gid://shopify/Product/${lineItem.product_id}`,
            status: "active",
          },
        });

        if (tempProduct) {
          // Mark as ordered - don't delete this product
          await prisma.tempProduct.update({
            where: { id: tempProduct.id },
            data: {
              status: "ordered",
              // Store order info for reference
            },
          });

          await ProductionLogger.logEvent("temp_product_ordered", {
            productId: tempProduct.shopifyProductId,
            orderId: order.id,
            orderName: order.name,
            lineItemId: lineItem.id,
            configuration: {
              boy: tempProduct.boy,
              en: tempProduct.en,
              materyal: tempProduct.materyal,
            },
          });

          console.log(
            `✅ Marked temp product ${tempProduct.id} as ordered (Order: ${order.name})`
          );
        }
      }
    }

    await ProductionLogger.logEvent("order_created", {
      orderId: order.id,
      orderName: order.name,
      totalPrice: order.total_price,
      lineItemsCount: order.line_items?.length || 0,
    });
  } catch (error) {
    console.error("Error handling order creation:", error);
    throw error;
  }
}

/**
 * Handle order update webhook
 */
async function handleOrderUpdate(order: any): Promise<void> {
  console.log(`📝 Processing order update: ${order.id} (${order.name})`);

  try {
    // Check if order was cancelled or refunded
    if (order.cancelled_at || order.financial_status === "refunded") {
      // Find temp products associated with this order
      const tempProducts = await prisma.tempProduct.findMany({
        where: {
          status: "ordered",
          // We would need to store orderId to match properly
          // For now, we'll log this
        },
      });

      await ProductionLogger.logEvent("order_updated", {
        orderId: order.id,
        orderName: order.name,
        cancelled: !!order.cancelled_at,
        financialStatus: order.financial_status,
      });
    }
  } catch (error) {
    console.error("Error handling order update:", error);
    throw error;
  }
}

/**
 * Handle order cancellation webhook
 */
async function handleOrderCancel(order: any): Promise<void> {
  console.log(`❌ Processing order cancellation: ${order.id} (${order.name})`);

  try {
    await ProductionLogger.logEvent("order_cancelled", {
      orderId: order.id,
      orderName: order.name,
      cancelReason: order.cancel_reason,
      totalPrice: order.total_price,
    });

    // Optionally: mark temp products as available for cleanup again
  } catch (error) {
    console.error("Error handling order cancellation:", error);
    throw error;
  }
}

/**
 * Handle product deletion webhook
 */
async function handleProductDelete(product: any): Promise<void> {
  console.log(`🗑️ Processing product deletion: ${product.id}`);

  try {
    // Clean up our database record
    const productId = `gid://shopify/Product/${product.id}`;

    const deleted = await prisma.tempProduct.deleteMany({
      where: {
        shopifyProductId: productId,
      },
    });

    if (deleted.count > 0) {
      await ProductionLogger.logEvent("temp_product_deleted_by_webhook", {
        productId,
        count: deleted.count,
      });

      console.log(`✅ Cleaned up ${deleted.count} temp product record(s)`);
    }
  } catch (error) {
    console.error("Error handling product deletion:", error);
    throw error;
  }
}
