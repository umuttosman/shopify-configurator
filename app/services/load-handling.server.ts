import { PrismaClient } from "@prisma/client";
import { ProductionLogger } from "./logger.server";

const prisma = new PrismaClient();

export interface ProductCache {
  productId: string;
  variantId: string;
  tempProductId: string;
  price: number;
  createdAt: number;
  expiresAt: Date;
}

export interface ConfigurationKey {
  boy: number;
  en: number;
  materyal: string;
}

export class LoadHandlingManager {
  private static productCache = new Map<string, ProductCache>();
  private static pendingRequests = new Map<string, Promise<any>>();
  
  /**
   * Generate cache key from configuration
   */
  private static generateCacheKey(config: ConfigurationKey): string {
    return `${config.boy}x${config.en}-${config.materyal}`;
  }

  /**
   * Check if cached product is still valid (within 5 minutes and not expired)
   */
  private static isCacheValid(cached: ProductCache): boolean {
    const now = Date.now();
    const fiveMinutesAgo = now - (5 * 60 * 1000); // 5 minutes
    
    // Cache is valid if:
    // 1. Created within last 5 minutes
    // 2. Product hasn't expired yet
    return cached.createdAt > fiveMinutesAgo && cached.expiresAt > new Date();
  }

  /**
   * Create temp product with deduplication
   */
  static async createTempProductWithDedup(
    config: ConfigurationKey,
    price: any,
    createProductFn: () => Promise<any>
  ): Promise<any> {
    const cacheKey = this.generateCacheKey(config);
    
    // Check cache first
    const cached = this.productCache.get(cacheKey);
    if (cached && this.isCacheValid(cached)) {
      await ProductionLogger.logEvent('temp_product_cache_hit', {
        config,
        cachedProductId: cached.productId,
        cacheAge: Date.now() - cached.createdAt
      });
      
      return {
        success: true,
        data: {
          productId: cached.productId,
          variantId: cached.variantId,
          tempProductId: cached.tempProductId,
          price: cached.price,
          expiresAt: cached.expiresAt.toISOString(),
          fromCache: true
        }
      };
    }

    // Check if there's already a pending request for this configuration
    const existingRequest = this.pendingRequests.get(cacheKey);
    if (existingRequest) {
      await ProductionLogger.logEvent('temp_product_dedup_wait', {
        config,
        message: 'Waiting for existing request to complete'
      });
      
      try {
        return await existingRequest;
      } catch (error) {
        // If existing request failed, we'll create a new one below
        this.pendingRequests.delete(cacheKey);
      }
    }

    // Create new product
    const createPromise = this.createNewTempProduct(config, price, createProductFn, cacheKey);
    this.pendingRequests.set(cacheKey, createPromise);

    try {
      const result = await createPromise;
      return result;
    } finally {
      this.pendingRequests.delete(cacheKey);
    }
  }

  /**
   * Create new temp product and update cache
   */
  private static async createNewTempProduct(
    config: ConfigurationKey,
    price: any,
    createProductFn: () => Promise<any>,
    cacheKey: string
  ): Promise<any> {
    try {
      await ProductionLogger.logEvent('temp_product_creation_started', {
        config,
        cacheKey,
        queuePosition: this.pendingRequests.size
      });

      const result = await createProductFn();
      
      if (result.success) {
        // Update cache
        const cacheEntry: ProductCache = {
          productId: result.data.productId,
          variantId: result.data.variantId,
          tempProductId: result.data.tempProductId,
          price: result.data.price,
          createdAt: Date.now(),
          expiresAt: new Date(result.data.expiresAt)
        };
        
        this.productCache.set(cacheKey, cacheEntry);
        
        await ProductionLogger.logEvent('temp_product_cached', {
          config,
          cacheKey,
          productId: result.data.productId,
          cacheSize: this.productCache.size
        });

        // Clean old cache entries periodically
        this.cleanExpiredCache();
      }

      return result;
      
    } catch (error) {
      await ProductionLogger.logEvent('temp_product_creation_failed', {
        config,
        error: error instanceof Error ? error.message : String(error)
      }, 'error');
      
      throw error;
    }
  }

  /**
   * Clean expired entries from cache
   */
  private static cleanExpiredCache(): void {
    const now = Date.now();
    const tenMinutesAgo = now - (10 * 60 * 1000);
    
    let cleanedCount = 0;
    
    for (const [key, cached] of this.productCache.entries()) {
      if (cached.createdAt < tenMinutesAgo || cached.expiresAt < new Date()) {
        this.productCache.delete(key);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      ProductionLogger.logEvent('cache_cleanup', {
        cleanedCount,
        remainingSize: this.productCache.size
      });
    }
  }

  /**
   * Rate limiting for API requests
   */
  static async checkRateLimit(
    identifier: string, 
    windowMs: number = 60000, 
    maxRequests: number = 10
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    const key = `rate_limit_${identifier}`;
    const now = Date.now();
    const windowStart = now - windowMs;

    try {
      // Get recent requests for this identifier
      const recentRequests = await prisma.activityLog.count({
        where: {
          action: { contains: identifier },
          createdAt: {
            gte: new Date(windowStart)
          }
        }
      });

      const remaining = Math.max(0, maxRequests - recentRequests);
      const allowed = recentRequests < maxRequests;
      
      if (!allowed) {
        await ProductionLogger.logEvent('rate_limit_exceeded', {
          identifier,
          requests: recentRequests,
          maxRequests,
          windowMs
        }, 'warning');
      }

      return {
        allowed,
        remaining,
        resetTime: now + windowMs
      };

    } catch (error) {
      // If rate limiting fails, allow the request but log the error
      await ProductionLogger.logEvent('rate_limit_check_failed', {
        identifier,
        error: error instanceof Error ? error.message : String(error)
      }, 'error');
      
      return {
        allowed: true,
        remaining: maxRequests,
        resetTime: now + windowMs
      };
    }
  }

  /**
   * Check database for existing recent products (fallback)
   */
  static async checkDatabaseForRecent(config: ConfigurationKey): Promise<any | null> {
    try {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      
      const existing = await prisma.tempProduct.findFirst({
        where: {
          boy: config.boy,
          en: config.en,
          materyal: config.materyal,
          status: 'active',
          expiresAt: {
            gt: new Date() // Not expired yet
          },
          createdAt: {
            gte: fiveMinutesAgo // Created within last 5 minutes
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      if (existing) {
        await ProductionLogger.logEvent('temp_product_database_dedup', {
          config,
          foundProductId: existing.shopifyProductId,
          createdAt: existing.createdAt
        });

        return {
          success: true,
          data: {
            productId: existing.shopifyProductId,
            variantId: existing.shopifyVariantId,
            tempProductId: existing.id,
            price: existing.price,
            expiresAt: existing.expiresAt.toISOString(),
            fromDatabase: true
          }
        };
      }

      return null;
    } catch (error) {
      await ProductionLogger.logEvent('database_dedup_check_failed', {
        config,
        error: error instanceof Error ? error.message : String(error)
      }, 'error');
      
      return null;
    }
  }

  /**
   * Circuit breaker for external services
   */
  static async executeWithCircuitBreaker<T>(
    operation: () => Promise<T>,
    operationName: string,
    options: {
      failureThreshold?: number;
      recoveryTimeout?: number;
      timeout?: number;
    } = {}
  ): Promise<T> {
    const {
      failureThreshold = 5,
      recoveryTimeout = 60000, // 1 minute
      timeout = 30000 // 30 seconds
    } = options;

    const circuitKey = `circuit_${operationName}`;
    
    try {
      // Check recent failures
      const recentFailures = await prisma.activityLog.count({
        where: {
          action: `error_${operationName}`,
          createdAt: {
            gte: new Date(Date.now() - recoveryTimeout)
          }
        }
      });

      // Circuit is open (too many recent failures)
      if (recentFailures >= failureThreshold) {
        await ProductionLogger.logEvent('circuit_breaker_open', {
          operationName,
          recentFailures,
          failureThreshold
        }, 'warning');
        
        throw new Error(`Circuit breaker open for ${operationName}. Too many recent failures.`);
      }

      // Execute with timeout
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error(`Operation ${operationName} timed out`)), timeout);
      });

      const result = await Promise.race([operation(), timeoutPromise]);
      
      await ProductionLogger.logEvent('circuit_breaker_success', {
        operationName,
        recentFailures
      });

      return result;

    } catch (error) {
      await ProductionLogger.logEvent(`${operationName}_circuit_failure`, {
        operationName,
        error: error instanceof Error ? error.message : String(error)
      }, 'error');
      
      throw error;
    }
  }

  /**
   * Get load handling statistics
   */
  static async getLoadStats(): Promise<{
    cacheSize: number;
    pendingRequests: number;
    cacheHitRate: number;
    recentDuplicatePrevention: number;
  }> {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    
    const [cacheHits, totalRequests, duplicatePreventions] = await Promise.all([
      prisma.activityLog.count({
        where: {
          action: 'info_temp_product_cache_hit',
          createdAt: { gte: oneHourAgo }
        }
      }),
      prisma.activityLog.count({
        where: {
          action: { contains: 'temp_product_creation' },
          createdAt: { gte: oneHourAgo }
        }
      }),
      prisma.activityLog.count({
        where: {
          action: { in: ['info_temp_product_dedup_wait', 'info_temp_product_database_dedup'] },
          createdAt: { gte: oneHourAgo }
        }
      })
    ]);

    const cacheHitRate = totalRequests > 0 ? (cacheHits / totalRequests) * 100 : 0;

    return {
      cacheSize: this.productCache.size,
      pendingRequests: this.pendingRequests.size,
      cacheHitRate: Math.round(cacheHitRate * 100) / 100,
      recentDuplicatePrevention: duplicatePreventions
    };
  }

  /**
   * Clear all caches (for maintenance)
   */
  static clearAllCaches(): void {
    this.productCache.clear();
    this.pendingRequests.clear();
    
    ProductionLogger.logEvent('cache_manual_clear', {
      action: 'all_caches_cleared'
    });
  }
}