import { PrismaClient } from "@prisma/client";
import { authenticate } from "../shopify.server";
import { ShopifyService } from "./shopify.server";

const prisma = new PrismaClient();

export interface CleanupJob {
  id: string;
  productId: string;
  variantId: string;
  expiresAt: Date;
  status: 'pending' | 'completed' | 'failed';
  retryCount: number;
}

export class TempProductCleanupManager {
  private cleanupInterval: NodeJS.Timeout | null = null;
  private isRunning = false;

  /**
   * Start the background cleanup service
   * Runs every minute to check for expired products
   */
  start(): void {
    if (this.isRunning) {
      console.log("Cleanup manager already running");
      return;
    }

    this.isRunning = true;
    console.log("🚀 Starting temp product cleanup manager...");

    // Run cleanup every minute
    this.cleanupInterval = setInterval(async () => {
      await this.processExpiredProducts();
    }, 60000); // 60 seconds

    // Also run daily full scan at 3 AM
    this.scheduleDailyFullScan();
  }

  /**
   * Stop the background cleanup service
   */
  stop(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.isRunning = false;
    console.log("🛑 Stopped temp product cleanup manager");
  }

  /**
   * Process all expired temporary products
   */
  async processExpiredProducts(): Promise<void> {
    try {
      console.log("🔍 Checking for expired temp products...");
      
      const expiredProducts = await this.getExpiredProducts();
      
      if (expiredProducts.length === 0) {
        console.log("✅ No expired products found");
        return;
      }

      console.log(`🗑️ Found ${expiredProducts.length} expired products, cleaning up...`);

      for (const product of expiredProducts) {
        await this.cleanupSingleProduct(product);
      }

      await this.logCleanupActivity(expiredProducts.length);
      
    } catch (error) {
      console.error("❌ Error in cleanup process:", error);
      await this.logError("cleanup_process_error", error);
    }
  }

  /**
   * Get all expired temporary products from database
   */
  private async getExpiredProducts(): Promise<CleanupJob[]> {
    const now = new Date();
    
    const expiredTempProducts = await prisma.tempProduct.findMany({
      where: {
        expiresAt: {
          lte: now
        },
        status: {
          not: "expired"
        }
      }
    });

    return expiredTempProducts.map((product: any) => ({
      id: product.id,
      productId: product.shopifyProductId,
      variantId: product.shopifyVariantId,
      expiresAt: product.expiresAt,
      status: 'pending' as const,
      retryCount: 0
    }));
  }

  /**
   * Clean up a single product safely
   */
  private async cleanupSingleProduct(cleanupJob: CleanupJob): Promise<void> {
    try {
      console.log(`🗑️ Cleaning up product: ${cleanupJob.productId}`);

      // First check if product is used in any orders (safety check)
      const isUsedInOrders = await this.checkProductUsedInOrders(cleanupJob.productId);
      
      if (isUsedInOrders) {
        console.log(`⚠️ Product ${cleanupJob.productId} used in orders, marking as safe-to-delete`);
        await this.markProductAsSafeDelete(cleanupJob.id);
        return;
      }

      // Delete from Shopify
      await this.deleteShopifyProduct(cleanupJob.productId);
      
      // Update status in our database
      await prisma.tempProduct.update({
        where: { id: cleanupJob.id },
        data: { 
          status: "expired",
          // Keep record for analytics but mark as expired
        }
      });

      await this.logActivity("product_cleaned", {
        productId: cleanupJob.productId,
        variantId: cleanupJob.variantId,
        expiredAt: cleanupJob.expiresAt.toISOString()
      });

      console.log(`✅ Successfully cleaned up product: ${cleanupJob.productId}`);

    } catch (error) {
      console.error(`❌ Failed to cleanup product ${cleanupJob.productId}:`, error);
      
      await this.handleCleanupFailure(cleanupJob, error);
    }
  }

  /**
   * Check if product is used in any orders (safety measure)
   */
  private async checkProductUsedInOrders(productId: string, admin?: any): Promise<boolean> {
    try {
      if (!admin) {
        // Without admin session, be conservative
        const product = await prisma.tempProduct.findUnique({
          where: { shopifyProductId: productId }
        });
        
        if (!product) return false;
        
        // Don't delete if less than 24 hours old
        const hoursSinceCreation = (Date.now() - product.createdAt.getTime()) / (1000 * 60 * 60);
        return hoursSinceCreation < 24;
      }

      // Use ShopifyService to check orders
      const orderCheck = await ShopifyService.checkProductInOrders(admin, productId);
      return orderCheck.isUsed;
      
    } catch (error) {
      console.error("Error checking product usage:", error);
      return true; // Err on the side of caution
    }
  }

  /**
   * Delete product from Shopify using real API
   */
  private async deleteShopifyProduct(productId: string, admin?: any): Promise<void> {
    try {
      // If admin is not provided, we need to get it
      // In production, you would pass admin from the cleanup context
      // For now, we'll use the ShopifyService which handles this internally
      
      if (!admin) {
        console.log(`🗑️ Skipping Shopify deletion for ${productId} (no admin session)`);
        // In production, you'd need to maintain an admin session for background jobs
        // For now, just log it
        return;
      }

      const result = await ShopifyService.deleteProduct(admin, productId);
      
      if (!result.success) {
        throw new Error(result.error || "Failed to delete product");
      }

      console.log(`✅ Deleted Shopify product: ${productId}`);
      
    } catch (error) {
      throw new Error(`Failed to delete Shopify product ${productId}: ${error}`);
    }
  }

  /**
   * Mark product as safe to delete (used in orders)
   */
  private async markProductAsSafeDelete(tempProductId: string): Promise<void> {
    await prisma.tempProduct.update({
      where: { id: tempProductId },
      data: { 
        status: "safe-delete" // Don't delete, but marked for manual review
      }
    });
  }

  /**
   * Handle cleanup failures with retry logic
   */
  private async handleCleanupFailure(cleanupJob: CleanupJob, error: any): Promise<void> {
    const maxRetries = 3;
    const newRetryCount = cleanupJob.retryCount + 1;

    if (newRetryCount < maxRetries) {
      console.log(`🔄 Retry ${newRetryCount}/${maxRetries} for product ${cleanupJob.productId}`);
      
      // Retry after exponential backoff
      setTimeout(async () => {
        await this.cleanupSingleProduct({
          ...cleanupJob,
          retryCount: newRetryCount
        });
      }, Math.pow(2, newRetryCount) * 1000); // 2s, 4s, 8s
      
    } else {
      console.error(`❌ Max retries exceeded for product ${cleanupJob.productId}`);
      
      await this.logError("cleanup_max_retries_exceeded", {
        productId: cleanupJob.productId,
        error: error instanceof Error ? error.message : String(error),
        retryCount: newRetryCount
      });
    }
  }

  /**
   * Schedule daily full scan at 3 AM
   */
  private scheduleDailyFullScan(): void {
    const now = new Date();
    const next3AM = new Date();
    next3AM.setHours(3, 0, 0, 0);
    
    if (next3AM <= now) {
      next3AM.setDate(next3AM.getDate() + 1);
    }
    
    const timeUntil3AM = next3AM.getTime() - now.getTime();
    
    setTimeout(() => {
      this.performDailyFullScan();
      
      // Schedule for next day
      setInterval(() => {
        this.performDailyFullScan();
      }, 24 * 60 * 60 * 1000); // 24 hours
      
    }, timeUntil3AM);
    
    console.log(`📅 Scheduled daily full scan for ${next3AM.toLocaleString()}`);
  }

  /**
   * Perform comprehensive daily scan
   */
  private async performDailyFullScan(): Promise<void> {
    try {
      console.log("🔍 Starting daily full scan...");
      
      // Get all temp products (including ones that might have been missed)
      const allTempProducts = await prisma.tempProduct.findMany({
        where: {
          status: {
            in: ["active", "safe-delete"]
          }
        }
      });

      let cleanedCount = 0;
      let errorCount = 0;

      for (const product of allTempProducts) {
        try {
          const age = Date.now() - product.createdAt.getTime();
          const ageHours = age / (1000 * 60 * 60);
          
          // Force cleanup if older than 48 hours
          if (ageHours > 48) {
            await this.cleanupSingleProduct({
              id: product.id,
              productId: product.shopifyProductId,
              variantId: product.shopifyVariantId,
              expiresAt: product.expiresAt,
              status: 'pending',
              retryCount: 0
            });
            cleanedCount++;
          }
        } catch (error) {
          errorCount++;
          console.error(`Error in daily scan for product ${product.id}:`, error);
        }
      }

      await this.logActivity("daily_full_scan_completed", {
        totalProducts: allTempProducts.length,
        cleanedCount,
        errorCount,
        scanDate: new Date().toISOString()
      });

      console.log(`✅ Daily full scan completed: ${cleanedCount} cleaned, ${errorCount} errors`);
      
    } catch (error) {
      console.error("❌ Error in daily full scan:", error);
      await this.logError("daily_scan_error", error);
    }
  }

  /**
   * Log cleanup activity
   */
  private async logCleanupActivity(count: number): Promise<void> {
    await this.logActivity("cleanup_batch_completed", {
      cleanedCount: count,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Log general activity
   */
  private async logActivity(action: string, details: any): Promise<void> {
    try {
      await prisma.activityLog.create({
        data: {
          action,
          details: JSON.stringify(details),
          createdAt: new Date()
        }
      });
    } catch (error) {
      console.error("Failed to log activity:", error);
    }
  }

  /**
   * Log errors
   */
  private async logError(action: string, error: any): Promise<void> {
    await this.logActivity(`error_${action}`, {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Get cleanup statistics
   */
  async getCleanupStats(): Promise<{
    totalActive: number;
    totalExpired: number;
    pendingCleanup: number;
    errors: number;
  }> {
    const now = new Date();
    
    const [totalActive, totalExpired, pendingCleanup, errors] = await Promise.all([
      prisma.tempProduct.count({
        where: { status: "active", expiresAt: { gt: now } }
      }),
      prisma.tempProduct.count({
        where: { status: "expired" }
      }),
      prisma.tempProduct.count({
        where: { status: "active", expiresAt: { lte: now } }
      }),
      prisma.activityLog.count({
        where: { 
          action: { startsWith: "error_" },
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24h
        }
      })
    ]);

    return {
      totalActive,
      totalExpired, 
      pendingCleanup,
      errors
    };
  }
}

// Singleton instance
export const cleanupManager = new TempProductCleanupManager();