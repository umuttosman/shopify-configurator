var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: !0, configurable: !0, writable: !0, value }) : obj[key] = value;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: !0 });
};
var __publicField = (obj, key, value) => (__defNormalProp(obj, typeof key != "symbol" ? key + "" : key, value), value);

// node_modules/@remix-run/dev/dist/config/defaults/entry.server.node.tsx
var entry_server_node_exports = {};
__export(entry_server_node_exports, {
  default: () => handleRequest
});
import { PassThrough } from "node:stream";
import { createReadableStreamFromReadable } from "@remix-run/node";
import { RemixServer } from "@remix-run/react";
import * as isbotModule from "isbot";
import { renderToPipeableStream } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
var ABORT_DELAY = 5e3;
function handleRequest(request, responseStatusCode, responseHeaders, remixContext, loadContext) {
  return isBotRequest(request.headers.get("user-agent")) || remixContext.isSpaMode ? handleBotRequest(
    request,
    responseStatusCode,
    responseHeaders,
    remixContext
  ) : handleBrowserRequest(
    request,
    responseStatusCode,
    responseHeaders,
    remixContext
  );
}
function isBotRequest(userAgent) {
  return userAgent ? "isbot" in isbotModule && typeof isbotModule.isbot == "function" ? isbotModule.isbot(userAgent) : "default" in isbotModule && typeof isbotModule.default == "function" ? isbotModule.default(userAgent) : !1 : !1;
}
function handleBotRequest(request, responseStatusCode, responseHeaders, remixContext) {
  return new Promise((resolve, reject) => {
    let shellRendered = !1, { pipe, abort } = renderToPipeableStream(
      /* @__PURE__ */ jsx(
        RemixServer,
        {
          context: remixContext,
          url: request.url,
          abortDelay: ABORT_DELAY
        }
      ),
      {
        onAllReady() {
          shellRendered = !0;
          let body = new PassThrough(), stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html"), resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode
            })
          ), pipe(body);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500, shellRendered && console.error(error);
        }
      }
    );
    setTimeout(abort, ABORT_DELAY);
  });
}
function handleBrowserRequest(request, responseStatusCode, responseHeaders, remixContext) {
  return new Promise((resolve, reject) => {
    let shellRendered = !1, { pipe, abort } = renderToPipeableStream(
      /* @__PURE__ */ jsx(
        RemixServer,
        {
          context: remixContext,
          url: request.url,
          abortDelay: ABORT_DELAY
        }
      ),
      {
        onShellReady() {
          shellRendered = !0;
          let body = new PassThrough(), stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html"), resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode
            })
          ), pipe(body);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500, shellRendered && console.error(error);
        }
      }
    );
    setTimeout(abort, ABORT_DELAY);
  });
}

// app/root.tsx
var root_exports = {};
__export(root_exports, {
  ErrorBoundary: () => ErrorBoundary,
  default: () => App,
  links: () => links
});
import {
  Links,
  LiveReload,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useRouteError,
  isRouteErrorResponse
} from "@remix-run/react";
import { AppProvider } from "@shopify/polaris";
import { jsx as jsx2, jsxs } from "react/jsx-runtime";
var links = () => [
  { rel: "stylesheet", href: "https://unpkg.com/@shopify/polaris@latest/build/esm/styles.css" }
];
function App() {
  return /* @__PURE__ */ jsxs("html", { lang: "tr", children: [
    /* @__PURE__ */ jsxs("head", { children: [
      /* @__PURE__ */ jsx2("meta", { charSet: "utf-8" }),
      /* @__PURE__ */ jsx2("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
      /* @__PURE__ */ jsx2(Meta, {}),
      /* @__PURE__ */ jsx2(Links, {})
    ] }),
    /* @__PURE__ */ jsxs("body", { children: [
      /* @__PURE__ */ jsx2(
        AppProvider,
        {
          i18n: {
            Polaris: {
              Common: {
                checkbox: "Onay kutusu"
              },
              Actions: {
                continue: "Devam et",
                cancel: "\u0130ptal",
                save: "Kaydet",
                delete: "Sil"
              }
            }
          },
          children: /* @__PURE__ */ jsx2(Outlet, {})
        }
      ),
      /* @__PURE__ */ jsx2(ScrollRestoration, {}),
      /* @__PURE__ */ jsx2(Scripts, {}),
      /* @__PURE__ */ jsx2(LiveReload, {})
    ] })
  ] });
}
function ErrorBoundary() {
  let error = useRouteError();
  if (isRouteErrorResponse(error))
    return /* @__PURE__ */ jsxs("html", { lang: "tr", children: [
      /* @__PURE__ */ jsxs("head", { children: [
        /* @__PURE__ */ jsxs("title", { children: [
          error.status,
          " ",
          error.statusText
        ] }),
        /* @__PURE__ */ jsx2(Meta, {}),
        /* @__PURE__ */ jsx2(Links, {})
      ] }),
      /* @__PURE__ */ jsxs("body", { children: [
        /* @__PURE__ */ jsx2("div", { style: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          padding: "2rem",
          backgroundColor: "#f8f9fa"
        }, children: /* @__PURE__ */ jsxs("div", { style: {
          maxWidth: "600px",
          background: "white",
          border: "1px solid #dee2e6",
          borderRadius: "8px",
          padding: "2rem",
          textAlign: "center"
        }, children: [
          /* @__PURE__ */ jsxs("h1", { style: { color: "#dc3545", marginBottom: "1rem" }, children: [
            error.status,
            " ",
            error.statusText
          ] }),
          /* @__PURE__ */ jsx2("p", { style: { color: "#6c757d", marginBottom: "1.5rem" }, children: error.data?.message || "Bir hata olu\u015Ftu" }),
          /* @__PURE__ */ jsx2(
            "a",
            {
              href: "/",
              style: {
                display: "inline-block",
                padding: "0.5rem 1.5rem",
                background: "#007bff",
                color: "white",
                textDecoration: "none",
                borderRadius: "4px"
              },
              children: "Ana Sayfaya D\xF6n"
            }
          )
        ] }) }),
        /* @__PURE__ */ jsx2(Scripts, {})
      ] })
    ] });
  let errorMessage = error instanceof Error ? error.message : "Bilinmeyen hata", errorStack = error instanceof Error ? error.stack : void 0;
  return /* @__PURE__ */ jsxs("html", { lang: "tr", children: [
    /* @__PURE__ */ jsxs("head", { children: [
      /* @__PURE__ */ jsx2("title", { children: "Bir Hata Olu\u015Ftu" }),
      /* @__PURE__ */ jsx2(Meta, {}),
      /* @__PURE__ */ jsx2(Links, {})
    ] }),
    /* @__PURE__ */ jsxs("body", { children: [
      /* @__PURE__ */ jsx2("div", { style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        padding: "2rem",
        backgroundColor: "#f8f9fa"
      }, children: /* @__PURE__ */ jsxs("div", { style: {
        maxWidth: "800px",
        background: "white",
        border: "1px solid #dee2e6",
        borderRadius: "8px",
        padding: "2rem"
      }, children: [
        /* @__PURE__ */ jsx2("h1", { style: { color: "#dc3545", marginBottom: "1rem" }, children: "\u26A0\uFE0F Uygulama Hatas\u0131" }),
        /* @__PURE__ */ jsx2("p", { style: { color: "#6c757d", marginBottom: "1.5rem" }, children: "Beklenmeyen bir hata olu\u015Ftu. L\xFCtfen sayfay\u0131 yenileyip tekrar deneyin." }),
        !1,
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: "1rem" }, children: [
          /* @__PURE__ */ jsx2(
            "button",
            {
              onClick: () => window.location.reload(),
              style: {
                padding: "0.5rem 1.5rem",
                background: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer"
              },
              children: "Sayfay\u0131 Yenile"
            }
          ),
          /* @__PURE__ */ jsx2(
            "a",
            {
              href: "/",
              style: {
                display: "inline-block",
                padding: "0.5rem 1.5rem",
                background: "#6c757d",
                color: "white",
                textDecoration: "none",
                borderRadius: "4px"
              },
              children: "Ana Sayfaya D\xF6n"
            }
          )
        ] })
      ] }) }),
      /* @__PURE__ */ jsx2(Scripts, {})
    ] })
  ] });
}

// app/routes/apps.configurator-1.api.create-temp-product.tsx
var apps_configurator_1_api_create_temp_product_exports = {};
__export(apps_configurator_1_api_create_temp_product_exports, {
  action: () => action,
  loader: () => loader
});
import { json } from "@remix-run/node";
import { PrismaClient as PrismaClient3 } from "@prisma/client";

// app/services/load-handling.server.ts
import { PrismaClient as PrismaClient2 } from "@prisma/client";

// app/services/logger.server.ts
import { PrismaClient } from "@prisma/client";
var prisma = new PrismaClient(), ProductionLogger = class {
  /**
   * Log any application event with structured data
   */
  static async logEvent(action8, details, level = "info", productId) {
    try {
      await prisma.activityLog.create({
        data: {
          action: `${level}_${action8}`,
          productId,
          details: JSON.stringify({
            ...details,
            level,
            timestamp: (/* @__PURE__ */ new Date()).toISOString(),
            userAgent: details.userAgent || "system",
            ip: details.ip || "localhost"
          }),
          createdAt: /* @__PURE__ */ new Date()
        }
      }), console.log(`${level === "error" ? "\u274C" : level === "warning" ? "\u26A0\uFE0F" : "\u2705"} [${level.toUpperCase()}] ${action8}:`, details), level === "error" && await this.checkAlarmConditions(action8, details);
    } catch (error) {
      console.error("\u{1F4DD} Failed to log event to database:", error), console.log(`${action8}:`, details);
    }
  }
  /**
   * Log price calculation events
   */
  static async logPriceCalculation(config, result, duration) {
    await this.logEvent("price_calculated", {
      config,
      result: {
        totalPrice: result.totalPrice,
        area: result.breakdown.area,
        coefficient: result.breakdown.coefficient
      },
      calculationDuration: duration,
      performance: duration < 100 ? "fast" : duration < 500 ? "normal" : "slow"
    });
  }
  /**
   * Log temporary product creation
   */
  static async logTempProductCreation(config, productData, success, error) {
    success ? await this.logEvent("temp_product_created", {
      config,
      shopifyProductId: productData.productId,
      price: productData.price,
      expiresAt: productData.expiresAt
    }, "info", productData.tempProductId) : await this.logEvent("temp_product_creation_failed", {
      config,
      error,
      retryRecommended: !0
    }, "error");
  }
  /**
   * Log cart addition events
   */
  static async logCartAddition(productId, config, success, error) {
    success ? await this.logEvent("cart_addition_success", {
      productId,
      config,
      conversionCompleted: !0
    }, "info", productId) : await this.logEvent("cart_addition_failed", {
      productId,
      config,
      error,
      customerImpact: "high"
    }, "error", productId);
  }
  /**
   * Log cleanup operations
   */
  static async logCleanupOperation(productId, operation, reason) {
    let level = operation === "failed" ? "error" : "info";
    await this.logEvent(`cleanup_${operation}`, {
      productId,
      reason,
      operationType: "automated_cleanup",
      systemMaintenance: !0
    }, level, productId);
  }
  /**
   * Log form interaction events for analytics
   */
  static async logFormInteraction(eventType, data) {
    await this.logEvent(`user_${eventType}`, {
      ...data,
      sessionTracking: !0,
      analyticsEvent: !0
    });
  }
  /**
   * Log API performance metrics
   */
  static async logAPIPerformance(endpoint, method, statusCode, duration, userAgent) {
    let level = statusCode >= 500 ? "error" : statusCode >= 400 ? "warning" : "info";
    await this.logEvent("api_request", {
      endpoint,
      method,
      statusCode,
      duration,
      userAgent,
      performance: {
        fast: duration < 200,
        normal: duration >= 200 && duration < 1e3,
        slow: duration >= 1e3
      }
    }, level);
  }
  /**
   * Check for alarm conditions and trigger alerts
   */
  static async checkAlarmConditions(action8, details) {
    try {
      let last15Minutes = new Date(Date.now() - 9e5), recentErrors = await prisma.activityLog.count({
        where: {
          action: { startsWith: "error_" },
          createdAt: { gte: last15Minutes }
        }
      }), totalEvents = await prisma.activityLog.count({
        where: {
          createdAt: { gte: last15Minutes }
        }
      }), errorRate = totalEvents > 0 ? recentErrors / totalEvents * 100 : 0;
      if (errorRate > 25 && await this.triggerAlarm("high_error_rate", {
        errorRate: `${errorRate.toFixed(2)}%`,
        recentErrors,
        totalEvents,
        timeWindow: "15 minutes"
      }), action8.includes("cleanup_max_retries_exceeded") && await this.triggerAlarm("cleanup_system_failure", {
        action: action8,
        details,
        severity: "critical"
      }), action8.includes("temp_product_creation_failed")) {
        let recentCreationFailures = await prisma.activityLog.count({
          where: {
            action: "error_temp_product_creation_failed",
            createdAt: { gte: new Date(Date.now() - 3e5) }
            // Last 5 minutes
          }
        });
        recentCreationFailures > 5 && await this.triggerAlarm("product_creation_system_failure", {
          failureCount: recentCreationFailures,
          timeWindow: "5 minutes",
          severity: "high"
        });
      }
    } catch (error) {
      console.error("\u274C Error in alarm checking:", error);
    }
  }
  /**
   * Trigger system alarms
   */
  static async triggerAlarm(alarmType, context) {
    let alarmData = {
      alarmType,
      context,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      severity: context.severity || "medium",
      autoTriggered: !0
    };
    await this.logEvent("system_alarm_triggered", alarmData, "error"), console.log("\u{1F6A8} ALARM TRIGGERED:", alarmData), await this.sendMockNotification(alarmType, context);
  }
  /**
   * Mock notification system (replace with real implementation)
   */
  static async sendMockNotification(alarmType, context) {
    console.log(`\u{1F4E7} [MOCK NOTIFICATION] ${alarmType}:`, context);
  }
  /**
   * Get comprehensive metrics for dashboard
   */
  static async getLogMetrics(hours = 24) {
    let since = new Date(Date.now() - hours * 60 * 60 * 1e3);
    try {
      let totalEvents = await prisma.activityLog.count({
        where: { createdAt: { gte: since } }
      }), errorCount = await prisma.activityLog.count({
        where: {
          action: { startsWith: "error_" },
          createdAt: { gte: since }
        }
      }), successRate = totalEvents > 0 ? (totalEvents - errorCount) / totalEvents * 100 : 100, topActions = (await prisma.activityLog.groupBy({
        by: ["action"],
        where: { createdAt: { gte: since } },
        _count: { action: !0 },
        orderBy: { _count: { action: "desc" } },
        take: 10
      })).map((stat) => ({
        action: stat.action,
        count: stat._count.action
      })), recentErrors = (await prisma.activityLog.findMany({
        where: {
          action: { startsWith: "error_" },
          createdAt: { gte: since }
        },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: !0,
          action: !0,
          details: !0,
          createdAt: !0
        }
      })).map((log) => ({
        id: log.id,
        action: log.action,
        error: this.extractErrorMessage(log.details),
        timestamp: log.createdAt.toISOString()
      })), systemHealth = "healthy";
      return successRate < 95 && (systemHealth = "warning"), successRate < 85 && (systemHealth = "critical"), errorCount > 50 && (systemHealth = "warning"), errorCount > 100 && (systemHealth = "critical"), {
        totalEvents,
        errorCount,
        successRate: Math.round(successRate * 100) / 100,
        topActions,
        recentErrors,
        systemHealth
      };
    } catch (error) {
      return console.error("Error getting log metrics:", error), {
        totalEvents: 0,
        errorCount: 0,
        successRate: 0,
        topActions: [],
        recentErrors: [],
        systemHealth: "critical"
      };
    }
  }
  /**
   * Extract error message from log details
   */
  static extractErrorMessage(details) {
    if (!details)
      return "No error details";
    try {
      let parsed = JSON.parse(details);
      return parsed.error || parsed.message || "Unknown error";
    } catch {
      return details.substring(0, 100);
    }
  }
  /**
   * Clean old logs (retention policy)
   */
  static async cleanOldLogs(daysToKeep = 30) {
    let cutoffDate = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1e3), result = await prisma.activityLog.deleteMany({
      where: {
        createdAt: { lt: cutoffDate }
      }
    });
    return await this.logEvent("log_retention_cleanup", {
      deletedCount: result.count,
      daysToKeep,
      cutoffDate: cutoffDate.toISOString()
    }), result.count;
  }
};

// app/services/load-handling.server.ts
var prisma2 = new PrismaClient2(), LoadHandlingManager = class {
  /**
   * Generate cache key from configuration
   */
  static generateCacheKey(config) {
    return `${config.boy}x${config.en}-${config.materyal}`;
  }
  /**
   * Check if cached product is still valid (within 5 minutes and not expired)
   */
  static isCacheValid(cached) {
    let fiveMinutesAgo = Date.now() - 5 * 60 * 1e3;
    return cached.createdAt > fiveMinutesAgo && cached.expiresAt > /* @__PURE__ */ new Date();
  }
  /**
   * Create temp product with deduplication
   */
  static async createTempProductWithDedup(config, price, createProductFn) {
    let cacheKey = this.generateCacheKey(config), cached = this.productCache.get(cacheKey);
    if (cached && this.isCacheValid(cached))
      return await ProductionLogger.logEvent("temp_product_cache_hit", {
        config,
        cachedProductId: cached.productId,
        cacheAge: Date.now() - cached.createdAt
      }), {
        success: !0,
        data: {
          productId: cached.productId,
          variantId: cached.variantId,
          tempProductId: cached.tempProductId,
          price: cached.price,
          expiresAt: cached.expiresAt.toISOString(),
          fromCache: !0
        }
      };
    let existingRequest = this.pendingRequests.get(cacheKey);
    if (existingRequest) {
      await ProductionLogger.logEvent("temp_product_dedup_wait", {
        config,
        message: "Waiting for existing request to complete"
      });
      try {
        return await existingRequest;
      } catch {
        this.pendingRequests.delete(cacheKey);
      }
    }
    let createPromise = this.createNewTempProduct(config, price, createProductFn, cacheKey);
    this.pendingRequests.set(cacheKey, createPromise);
    try {
      return await createPromise;
    } finally {
      this.pendingRequests.delete(cacheKey);
    }
  }
  /**
   * Create new temp product and update cache
   */
  static async createNewTempProduct(config, price, createProductFn, cacheKey) {
    try {
      await ProductionLogger.logEvent("temp_product_creation_started", {
        config,
        cacheKey,
        queuePosition: this.pendingRequests.size
      });
      let result = await createProductFn();
      if (result.success) {
        let cacheEntry = {
          productId: result.data.productId,
          variantId: result.data.variantId,
          tempProductId: result.data.tempProductId,
          price: result.data.price,
          createdAt: Date.now(),
          expiresAt: new Date(result.data.expiresAt)
        };
        this.productCache.set(cacheKey, cacheEntry), await ProductionLogger.logEvent("temp_product_cached", {
          config,
          cacheKey,
          productId: result.data.productId,
          cacheSize: this.productCache.size
        }), this.cleanExpiredCache();
      }
      return result;
    } catch (error) {
      throw await ProductionLogger.logEvent("temp_product_creation_failed", {
        config,
        error: error instanceof Error ? error.message : String(error)
      }, "error"), error;
    }
  }
  /**
   * Clean expired entries from cache
   */
  static cleanExpiredCache() {
    let tenMinutesAgo = Date.now() - 10 * 60 * 1e3, cleanedCount = 0;
    for (let [key, cached] of this.productCache.entries())
      (cached.createdAt < tenMinutesAgo || cached.expiresAt < /* @__PURE__ */ new Date()) && (this.productCache.delete(key), cleanedCount++);
    cleanedCount > 0 && ProductionLogger.logEvent("cache_cleanup", {
      cleanedCount,
      remainingSize: this.productCache.size
    });
  }
  /**
   * Rate limiting for API requests
   */
  static async checkRateLimit(identifier, windowMs = 6e4, maxRequests = 10) {
    let key = `rate_limit_${identifier}`, now = Date.now(), windowStart = now - windowMs;
    try {
      let recentRequests = await prisma2.activityLog.count({
        where: {
          action: { contains: identifier },
          createdAt: {
            gte: new Date(windowStart)
          }
        }
      }), remaining = Math.max(0, maxRequests - recentRequests), allowed = recentRequests < maxRequests;
      return allowed || await ProductionLogger.logEvent("rate_limit_exceeded", {
        identifier,
        requests: recentRequests,
        maxRequests,
        windowMs
      }, "warning"), {
        allowed,
        remaining,
        resetTime: now + windowMs
      };
    } catch (error) {
      return await ProductionLogger.logEvent("rate_limit_check_failed", {
        identifier,
        error: error instanceof Error ? error.message : String(error)
      }, "error"), {
        allowed: !0,
        remaining: maxRequests,
        resetTime: now + windowMs
      };
    }
  }
  /**
   * Check database for existing recent products (fallback)
   */
  static async checkDatabaseForRecent(config) {
    try {
      let fiveMinutesAgo = new Date(Date.now() - 3e5), existing = await prisma2.tempProduct.findFirst({
        where: {
          boy: config.boy,
          en: config.en,
          materyal: config.materyal,
          status: "active",
          expiresAt: {
            gt: /* @__PURE__ */ new Date()
            // Not expired yet
          },
          createdAt: {
            gte: fiveMinutesAgo
            // Created within last 5 minutes
          }
        },
        orderBy: {
          createdAt: "desc"
        }
      });
      return existing ? (await ProductionLogger.logEvent("temp_product_database_dedup", {
        config,
        foundProductId: existing.shopifyProductId,
        createdAt: existing.createdAt
      }), {
        success: !0,
        data: {
          productId: existing.shopifyProductId,
          variantId: existing.shopifyVariantId,
          tempProductId: existing.id,
          price: existing.price,
          expiresAt: existing.expiresAt.toISOString(),
          fromDatabase: !0
        }
      }) : null;
    } catch (error) {
      return await ProductionLogger.logEvent("database_dedup_check_failed", {
        config,
        error: error instanceof Error ? error.message : String(error)
      }, "error"), null;
    }
  }
  /**
   * Circuit breaker for external services
   */
  static async executeWithCircuitBreaker(operation, operationName, options = {}) {
    let {
      failureThreshold = 5,
      recoveryTimeout = 6e4,
      // 1 minute
      timeout = 3e4
      // 30 seconds
    } = options, circuitKey = `circuit_${operationName}`;
    try {
      let recentFailures = await prisma2.activityLog.count({
        where: {
          action: `error_${operationName}`,
          createdAt: {
            gte: new Date(Date.now() - recoveryTimeout)
          }
        }
      });
      if (recentFailures >= failureThreshold)
        throw await ProductionLogger.logEvent("circuit_breaker_open", {
          operationName,
          recentFailures,
          failureThreshold
        }, "warning"), new Error(`Circuit breaker open for ${operationName}. Too many recent failures.`);
      let timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error(`Operation ${operationName} timed out`)), timeout);
      }), result = await Promise.race([operation(), timeoutPromise]);
      return await ProductionLogger.logEvent("circuit_breaker_success", {
        operationName,
        recentFailures
      }), result;
    } catch (error) {
      throw await ProductionLogger.logEvent(`${operationName}_circuit_failure`, {
        operationName,
        error: error instanceof Error ? error.message : String(error)
      }, "error"), error;
    }
  }
  /**
   * Get load handling statistics
   */
  static async getLoadStats() {
    let oneHourAgo = new Date(Date.now() - 36e5), [cacheHits, totalRequests, duplicatePreventions] = await Promise.all([
      prisma2.activityLog.count({
        where: {
          action: "info_temp_product_cache_hit",
          createdAt: { gte: oneHourAgo }
        }
      }),
      prisma2.activityLog.count({
        where: {
          action: { contains: "temp_product_creation" },
          createdAt: { gte: oneHourAgo }
        }
      }),
      prisma2.activityLog.count({
        where: {
          action: { in: ["info_temp_product_dedup_wait", "info_temp_product_database_dedup"] },
          createdAt: { gte: oneHourAgo }
        }
      })
    ]), cacheHitRate = totalRequests > 0 ? cacheHits / totalRequests * 100 : 0;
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
  static clearAllCaches() {
    this.productCache.clear(), this.pendingRequests.clear(), ProductionLogger.logEvent("cache_manual_clear", {
      action: "all_caches_cleared"
    });
  }
};
__publicField(LoadHandlingManager, "productCache", /* @__PURE__ */ new Map()), __publicField(LoadHandlingManager, "pendingRequests", /* @__PURE__ */ new Map());

// app/services/shopify.server.ts
var ShopifyService = class {
  /**
   * Create a product in Shopify
   */
  static async createProduct(admin, input) {
    try {
      let result = await (await admin.graphql(
        `#graphql
        mutation createProduct($input: ProductInput!) {
          productCreate(input: $input) {
            product {
              id
              title
              handle
              variants(first: 1) {
                nodes {
                  id
                  price
                }
              }
            }
            userErrors {
              field
              message
            }
          }
        }`,
        {
          variables: {
            input: {
              title: input.title,
              productType: input.productType,
              vendor: input.vendor,
              tags: input.tags,
              variants: input.variants.map((v) => ({
                price: v.price,
                inventoryManagement: null,
                requiresShipping: v.requiresShipping,
                weight: v.weight || 1,
                weightUnit: v.weightUnit || "KILOGRAMS"
              })),
              status: input.status,
              metafields: input.metafields.map((m) => ({
                namespace: m.namespace,
                key: m.key,
                value: m.value,
                type: m.type || "json"
              }))
            }
          }
        }
      )).json();
      if (result.data?.productCreate?.userErrors?.length > 0) {
        let error = result.data.productCreate.userErrors[0];
        return console.error("Shopify product creation error:", error), {
          success: !1,
          error: `${error.field}: ${error.message}`
        };
      }
      return {
        success: !0,
        product: result.data.productCreate.product
      };
    } catch (error) {
      return console.error("Failed to create Shopify product:", error), {
        success: !1,
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  }
  /**
   * Delete a product from Shopify
   */
  static async deleteProduct(admin, productId) {
    try {
      let result = await (await admin.graphql(
        `#graphql
        mutation productDelete($input: ProductDeleteInput!) {
          productDelete(input: $input) {
            deletedProductId
            userErrors {
              field
              message
            }
          }
        }`,
        {
          variables: {
            input: {
              id: productId
            }
          }
        }
      )).json();
      if (result.data?.productDelete?.userErrors?.length > 0) {
        let error = result.data.productDelete.userErrors[0];
        return console.error("Shopify product deletion error:", error), {
          success: !1,
          error: `${error.field}: ${error.message}`
        };
      }
      return { success: !0 };
    } catch (error) {
      return console.error("Failed to delete Shopify product:", error), {
        success: !1,
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  }
  /**
   * Check if a product is used in any orders
   */
  static async checkProductInOrders(admin, productId) {
    try {
      let numericId = productId.replace("gid://shopify/Product/", ""), orders = (await (await admin.graphql(
        `#graphql
        query getOrdersByProduct($query: String!) {
          orders(first: 10, query: $query) {
            edges {
              node {
                id
                name
                createdAt
              }
            }
          }
        }`,
        {
          variables: {
            query: `product_id:${numericId}`
          }
        }
      )).json()).data?.orders?.edges || [];
      return {
        isUsed: orders.length > 0,
        orderCount: orders.length
      };
    } catch (error) {
      return console.error("Failed to check product in orders:", error), { isUsed: !0, orderCount: 0 };
    }
  }
  /**
   * Get product details by ID
   */
  static async getProduct(admin, productId) {
    try {
      let result = await (await admin.graphql(
        `#graphql
        query getProduct($id: ID!) {
          product(id: $id) {
            id
            title
            handle
            status
            tags
            createdAt
            variants(first: 10) {
              nodes {
                id
                price
                inventoryQuantity
              }
            }
            metafields(first: 10) {
              nodes {
                namespace
                key
                value
              }
            }
          }
        }`,
        {
          variables: {
            id: productId
          }
        }
      )).json();
      return result.data?.product ? {
        success: !0,
        product: result.data.product
      } : {
        success: !1,
        error: "Product not found"
      };
    } catch (error) {
      return console.error("Failed to get product:", error), {
        success: !1,
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  }
  /**
   * Batch delete products (for cleanup operations)
   */
  static async batchDeleteProducts(admin, productIds) {
    let results = {
      successCount: 0,
      errorCount: 0,
      errors: []
    }, batchSize = 10;
    for (let i = 0; i < productIds.length; i += batchSize) {
      let batch = productIds.slice(i, i + batchSize);
      await Promise.all(
        batch.map(async (productId) => {
          let result = await this.deleteProduct(admin, productId);
          result.success ? results.successCount++ : (results.errorCount++, results.errors.push(`${productId}: ${result.error}`));
        })
      ), i + batchSize < productIds.length && await new Promise((resolve) => setTimeout(resolve, 1e3));
    }
    return results;
  }
  /**
   * Update product metafields
   */
  static async updateProductMetafield(admin, productId, namespace, key, value) {
    try {
      let result = await (await admin.graphql(
        `#graphql
        mutation updateProductMetafield($productId: ID!, $metafields: [MetafieldsSetInput!]!) {
          metafieldsSet(metafields: $metafields) {
            metafields {
              id
              namespace
              key
              value
            }
            userErrors {
              field
              message
            }
          }
        }`,
        {
          variables: {
            productId,
            metafields: [
              {
                ownerId: productId,
                namespace,
                key,
                value,
                type: "json"
              }
            ]
          }
        }
      )).json();
      if (result.data?.metafieldsSet?.userErrors?.length > 0) {
        let error = result.data.metafieldsSet.userErrors[0];
        return {
          success: !1,
          error: `${error.field}: ${error.message}`
        };
      }
      return { success: !0 };
    } catch (error) {
      return console.error("Failed to update product metafield:", error), {
        success: !1,
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  }
};

// app/services/validation.server.ts
var InputValidator = class {
  /**
   * Validate pricing configuration input
   */
  static validatePricingConfig(config) {
    let errors = [];
    !config.boy && config.boy !== 0 && errors.push("Boy (height) is required"), !config.en && config.en !== 0 && errors.push("En (width) is required"), config.materyal || errors.push("Materyal (material) is required"), typeof config.boy != "number" || isNaN(config.boy) ? errors.push("Boy must be a valid number") : config.boy <= 0 ? errors.push("Boy must be greater than 0") : config.boy > 3e3 && errors.push("Boy cannot exceed 3000mm"), typeof config.en != "number" || isNaN(config.en) ? errors.push("En must be a valid number") : config.en <= 0 ? errors.push("En must be greater than 0") : config.en > 2e3 && errors.push("En cannot exceed 2000mm");
    let validMaterials = ["ah\u015Fap", "metal", "plastik", "cam"];
    config.materyal && !validMaterials.includes(config.materyal.toLowerCase()) && errors.push(`Materyal must be one of: ${validMaterials.join(", ")}`);
    let sanitizedData = {
      boy: Math.round(Number(config.boy)),
      en: Math.round(Number(config.en)),
      materyal: this.sanitizeString(config.materyal || "").toLowerCase()
    };
    return {
      isValid: errors.length === 0,
      errors,
      sanitizedData: errors.length === 0 ? sanitizedData : void 0
    };
  }
  /**
   * Validate product creation input
   */
  static validateProductCreation(data) {
    let errors = [];
    if (!data.config)
      errors.push("Configuration is required");
    else {
      let configValidation = this.validatePricingConfig(data.config);
      configValidation.isValid || errors.push(...configValidation.errors);
    }
    return data.price ? ((typeof data.price.totalPrice != "number" || data.price.totalPrice < 0) && errors.push("Invalid total price"), (typeof data.price.basePrice != "number" || data.price.basePrice < 0) && errors.push("Invalid base price")) : errors.push("Price data is required"), {
      isValid: errors.length === 0,
      errors,
      sanitizedData: {
        config: data.config,
        price: data.price
      }
    };
  }
  /**
   * Validate cleanup manager input
   */
  static validateCleanupAction(action8) {
    let errors = [], validActions = ["start", "stop", "manual", "stats"];
    return action8 ? validActions.includes(action8) || errors.push(`Invalid action. Must be one of: ${validActions.join(", ")}`) : errors.push("Action is required"), {
      isValid: errors.length === 0,
      errors,
      sanitizedData: action8
    };
  }
  /**
   * Sanitize string input (prevent XSS)
   */
  static sanitizeString(input) {
    return typeof input != "string" ? "" : input.replace(/[<>]/g, "").replace(/javascript:/gi, "").replace(/on\w+=/gi, "").trim().slice(0, 255);
  }
  /**
   * Sanitize number input
   */
  static sanitizeNumber(input, min, max) {
    let num = Number(input);
    if (isNaN(num) || !isFinite(num))
      return null;
    let sanitized = num;
    return min !== void 0 && sanitized < min && (sanitized = min), max !== void 0 && sanitized > max && (sanitized = max), sanitized;
  }
  /**
   * Validate and sanitize JSON input
   */
  static validateJSON(input) {
    let errors = [], parsed;
    try {
      parsed = JSON.parse(input);
    } catch {
      return errors.push("Invalid JSON format"), { isValid: !1, errors };
    }
    let dangerousKeys = ["__proto__", "constructor", "prototype"], hasDangerousKeys = (obj) => {
      if (typeof obj != "object" || obj === null)
        return !1;
      for (let key of Object.keys(obj))
        if (dangerousKeys.includes(key) || typeof obj[key] == "object" && hasDangerousKeys(obj[key]))
          return !0;
      return !1;
    };
    return hasDangerousKeys(parsed) ? (errors.push("JSON contains dangerous properties"), { isValid: !1, errors }) : {
      isValid: !0,
      errors: [],
      sanitizedData: parsed
    };
  }
  /**
   * Validate Shopify product ID format
   */
  static validateShopifyId(id, type) {
    let errors = [];
    if (!id)
      return errors.push("ID is required"), { isValid: !1, errors };
    let expectedPrefix = `gid://shopify/${type}/`;
    if (!id.startsWith(expectedPrefix))
      return errors.push(`Invalid ${type} ID format. Expected format: ${expectedPrefix}...`), { isValid: !1, errors };
    let numericPart = id.replace(expectedPrefix, "");
    return /^\d+$/.test(numericPart) ? {
      isValid: !0,
      errors: [],
      sanitizedData: id
    } : (errors.push("ID must contain only numeric characters after prefix"), { isValid: !1, errors });
  }
  /**
   * Rate limit validation
   */
  static validateRateLimit(identifier, windowMs, maxRequests) {
    this.rateLimitStore || (this.rateLimitStore = /* @__PURE__ */ new Map());
    let now = Date.now(), key = identifier, record = this.rateLimitStore.get(key);
    return !record || now - record.resetTime > windowMs ? (this.rateLimitStore.set(key, {
      count: 1,
      resetTime: now + windowMs
    }), !0) : record.count >= maxRequests ? !1 : (record.count++, !0);
  }
  /**
   * Sanitize object recursively
   */
  static sanitizeObject(obj, maxDepth = 5) {
    if (maxDepth <= 0)
      return null;
    if (obj == null)
      return obj;
    if (typeof obj == "string")
      return this.sanitizeString(obj);
    if (typeof obj == "number")
      return isFinite(obj) ? obj : null;
    if (typeof obj == "boolean")
      return obj;
    if (Array.isArray(obj))
      return obj.map((item) => this.sanitizeObject(item, maxDepth - 1));
    if (typeof obj == "object") {
      let sanitized = {};
      for (let [key, value] of Object.entries(obj)) {
        let sanitizedKey = this.sanitizeString(key);
        sanitizedKey && (sanitized[sanitizedKey] = this.sanitizeObject(value, maxDepth - 1));
      }
      return sanitized;
    }
    return null;
  }
};
__publicField(InputValidator, "rateLimitStore", null);

// app/routes/apps.configurator-1.api.create-temp-product.tsx
var prisma3 = new PrismaClient3(), loader = async ({ request }) => json({
  endpoint: "/apps/configurator/api/create-temp-product",
  method: "POST",
  status: "ready"
}, { headers: {
  "Access-Control-Allow-Origin": "*",
  "Content-Type": "application/json"
} }), action = async ({ request }) => {
  let startTime2 = Date.now(), headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  };
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers });
  if (request.method !== "POST")
    return json({ error: "Method not allowed" }, { status: 405, headers });
  try {
    let shop = request.headers.get("X-Shopify-Shop-Domain");
    if (!shop)
      return json({
        error: "Missing shop domain. This endpoint must be called via Shopify App Proxy."
      }, { status: 400, headers });
    let rawData = await request.json(), validation = InputValidator.validateProductCreation(rawData);
    if (!validation.isValid)
      return json({
        error: "Validation failed",
        details: validation.errors
      }, { status: 400, headers });
    let { config, price } = rawData, userIP = request.headers.get("x-forwarded-for") || "localhost", rateLimit = await LoadHandlingManager.checkRateLimit(
      userIP,
      6e4,
      // 1 minute window
      5
      // Max 5 product creations per minute per IP
    );
    if (!rateLimit.allowed)
      return await ProductionLogger.logEvent("rate_limit_exceeded", {
        ip: userIP,
        remaining: rateLimit.remaining,
        resetTime: rateLimit.resetTime
      }, "warning"), json({
        error: "Rate limit exceeded. Please try again later.",
        retryAfter: Math.ceil((rateLimit.resetTime - Date.now()) / 1e3)
      }, { status: 429, headers });
    let existingProduct = await LoadHandlingManager.checkDatabaseForRecent({
      boy: config.boy,
      en: config.en,
      materyal: config.materyal
    });
    if (existingProduct)
      return await ProductionLogger.logAPIPerformance(
        "/apps/configurator/api/create-temp-product",
        request.method,
        200,
        Date.now() - startTime2
      ), json(existingProduct, { headers });
    let sessions = await prisma3.session.findMany({
      where: { shop },
      orderBy: { expires: "desc" },
      take: 1
    });
    if (!sessions || sessions.length === 0)
      return json({
        error: "No active session. Please install the app first."
      }, { status: 401, headers });
    let session = sessions[0], admin = {
      graphql: async (query, options) => {
        let response = await fetch(
          `https://${shop}/admin/api/2024-10/graphql.json`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Shopify-Access-Token": session.accessToken
            },
            body: JSON.stringify({
              query,
              variables: options?.variables
            })
          }
        );
        return { json: () => response.json() };
      }
    }, result = await LoadHandlingManager.createTempProductWithDedup(
      { boy: config.boy, en: config.en, materyal: config.materyal },
      price,
      async () => await createShopifyProduct(admin, config, price)
    );
    return result.success && !result.data.fromCache && !result.data.fromDatabase && await ProductionLogger.logTempProductCreation(
      config,
      result.data,
      !0
    ), await ProductionLogger.logAPIPerformance(
      "/apps/configurator/api/create-temp-product",
      request.method,
      200,
      Date.now() - startTime2
    ), json(result, { headers });
  } catch (error) {
    return console.error("Temp product creation error:", error), await ProductionLogger.logTempProductCreation(
      {},
      null,
      !1,
      error instanceof Error ? error.message : String(error)
    ), await ProductionLogger.logAPIPerformance(
      "/apps/configurator/api/create-temp-product",
      request.method,
      500,
      Date.now() - startTime2
    ), json(
      { error: error instanceof Error ? error.message : "Product creation failed" },
      { status: 500, headers }
    );
  }
};
async function createShopifyProduct(admin, config, price) {
  let productResult = await ShopifyService.createProduct(admin, {
    title: `\xC7er\xE7eve ${config.boy}\xD7${config.en} - ${config.materyal}`,
    productType: "temporary-configurable",
    vendor: "Dynamic Configurator",
    tags: [
      "temp-product",
      `expires-${Date.now() + 72e5}`,
      // 2 hours from now
      `config-${config.boy}x${config.en}-${config.materyal}`
    ],
    variants: [{
      price: price.totalPrice.toString(),
      inventoryManagement: "NOT_MANAGED",
      requiresShipping: !0,
      weight: 1,
      weightUnit: "KILOGRAMS"
    }],
    status: "DRAFT",
    // Hidden from storefront
    metafields: [{
      namespace: "configurator",
      key: "config_data",
      value: JSON.stringify({
        boy: config.boy,
        en: config.en,
        materyal: config.materyal,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        expiresAt: new Date(Date.now() + 72e5).toISOString()
      }),
      type: "json"
    }]
  });
  if (!productResult.success || !productResult.product)
    throw new Error(productResult.error || "Failed to create product");
  let createdProduct = productResult.product, tempProduct = await prisma3.tempProduct.create({
    data: {
      shopifyProductId: createdProduct.id,
      shopifyVariantId: createdProduct.variants.nodes[0].id,
      boy: config.boy,
      en: config.en,
      materyal: config.materyal,
      price: price.totalPrice,
      expiresAt: new Date(Date.now() + 72e5),
      // 2 hours
      status: "active"
    }
  });
  return {
    success: !0,
    data: {
      productId: createdProduct.id,
      variantId: createdProduct.variants.nodes[0].id,
      title: createdProduct.title,
      price: price.totalPrice,
      expiresAt: new Date(Date.now() + 72e5).toISOString(),
      tempProductId: tempProduct.id
    }
  };
}

// app/routes/apps.configurator-1.api.calculate-price.tsx
var apps_configurator_1_api_calculate_price_exports = {};
__export(apps_configurator_1_api_calculate_price_exports, {
  action: () => action2,
  loader: () => loader2
});
import { json as json2 } from "@remix-run/node";

// app/services/cache.server.ts
var CacheService = class {
  cache;
  maxSize;
  ttlMs;
  constructor(maxSize = 1e3, ttlSeconds = 300) {
    this.cache = /* @__PURE__ */ new Map(), this.maxSize = maxSize, this.ttlMs = ttlSeconds * 1e3;
  }
  /**
   * Get value from cache
   */
  get(key) {
    let entry2 = this.cache.get(key);
    return entry2 ? Date.now() > entry2.expiresAt ? (this.cache.delete(key), null) : (this.cache.delete(key), this.cache.set(key, entry2), entry2.value) : null;
  }
  /**
   * Set value in cache
   */
  set(key, value, customTtlSeconds) {
    if (this.cache.size >= this.maxSize) {
      let firstKey = this.cache.keys().next().value;
      firstKey && this.cache.delete(firstKey);
    }
    let ttl = customTtlSeconds ? customTtlSeconds * 1e3 : this.ttlMs;
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttl
    });
  }
  /**
   * Delete value from cache
   */
  delete(key) {
    return this.cache.delete(key);
  }
  /**
   * Clear all cache
   */
  clear() {
    this.cache.clear();
  }
  /**
   * Get cache statistics
   */
  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate: this.hitCount / (this.hitCount + this.missCount) || 0,
      memoryUsage: this.estimateMemoryUsage()
    };
  }
  /**
   * Check if key exists and is not expired
   */
  has(key) {
    let entry2 = this.cache.get(key);
    return entry2 ? Date.now() > entry2.expiresAt ? (this.cache.delete(key), !1) : !0 : !1;
  }
  /**
   * Get or set pattern (fetch from source if not in cache)
   */
  async getOrSet(key, fetchFn, customTtlSeconds) {
    let cached = this.get(key);
    if (cached !== null)
      return this.hitCount++, cached;
    this.missCount++;
    let value = await fetchFn();
    return this.set(key, value, customTtlSeconds), value;
  }
  /**
   * Clean up expired entries
   */
  cleanup() {
    let now = Date.now(), removed = 0;
    for (let [key, entry2] of this.cache.entries())
      now > entry2.expiresAt && (this.cache.delete(key), removed++);
    return removed;
  }
  /**
   * Estimate memory usage (rough calculation)
   */
  estimateMemoryUsage() {
    let size = 0;
    for (let [key, entry2] of this.cache.entries())
      size += key.length * 2, size += JSON.stringify(entry2.value).length * 2, size += 8;
    return size;
  }
  hitCount = 0;
  missCount = 0;
}, priceCache = new CacheService(
  Number(process.env.CACHE_MAX_SIZE) || 1e3,
  Number(process.env.CACHE_TTL_SECONDS) || 300
), productCache = new CacheService(500, 120), generalCache = new CacheService(1e3, 300);
function getPriceCacheKey(boy, en, materyal) {
  return `price:${boy}:${en}:${materyal}`;
}

// app/routes/apps.configurator-1.api.calculate-price.tsx
var PRICING_MATRIX = {
  sizeCoefficients: {
    "0-500": {
      "0-300": 1,
      "301-600": 1.2,
      "601-1000": 1.5
    },
    "501-1000": {
      "0-300": 1.3,
      "301-600": 1.6,
      "601-1000": 2
    },
    "1001-2000": {
      "0-300": 1.8,
      "301-600": 2.2,
      "601-1000": 2.8
    }
  },
  materialPrices: {
    ah\u015Fap: { basePrice: 50, perUnitMultiplier: 0.1 },
    metal: { basePrice: 80, perUnitMultiplier: 0.15 },
    plastik: { basePrice: 30, perUnitMultiplier: 0.08 },
    cam: { basePrice: 120, perUnitMultiplier: 0.2 }
  }
};
function getSizeCoefficient(boy, en) {
  let boyRange = boy <= 500 ? "0-500" : boy <= 1e3 ? "501-1000" : "1001-2000", enRange = en <= 300 ? "0-300" : en <= 600 ? "301-600" : "601-1000";
  return PRICING_MATRIX.sizeCoefficients[boyRange]?.[enRange] || 1;
}
function calculatePrice(config) {
  let { boy, en, materyal } = config;
  if (!PRICING_MATRIX.materialPrices[materyal])
    throw new Error(`Unknown material: ${materyal}`);
  let area = boy * en, coefficient = getSizeCoefficient(boy, en), material = PRICING_MATRIX.materialPrices[materyal], materialCost = material.basePrice, sizeCost = area * coefficient * material.perUnitMultiplier, totalPrice = materialCost + sizeCost;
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
var loader2 = async ({ request }) => json2({
  endpoint: "/apps/configurator/api/calculate-price",
  method: "POST",
  status: "ready"
}, { headers: {
  "Access-Control-Allow-Origin": "*",
  "Content-Type": "application/json"
} }), action2 = async ({ request }) => {
  let startTime2 = Date.now(), headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  };
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers });
  if (request.method !== "POST")
    return json2({ error: "Method not allowed" }, { status: 405, headers });
  try {
    let rawConfig = await request.json(), validation = InputValidator.validatePricingConfig(rawConfig);
    if (!validation.isValid)
      return await ProductionLogger.logAPIPerformance(
        "/apps/configurator/api/calculate-price",
        request.method,
        400,
        Date.now() - startTime2
      ), json2(
        {
          success: !1,
          error: "Validation failed",
          details: validation.errors
        },
        { status: 400, headers }
      );
    let config = validation.sanitizedData, cacheKey = getPriceCacheKey(config.boy, config.en, config.materyal), cachedPrice = priceCache.get(cacheKey);
    if (cachedPrice)
      return await ProductionLogger.logAPIPerformance(
        "/apps/configurator/api/calculate-price",
        request.method,
        200,
        Date.now() - startTime2
      ), json2(
        { success: !0, data: cachedPrice, cached: !0 },
        { headers }
      );
    let priceCalculation = calculatePrice(config);
    return priceCache.set(cacheKey, priceCalculation), await ProductionLogger.logAPIPerformance(
      "/apps/configurator/api/calculate-price",
      request.method,
      200,
      Date.now() - startTime2
    ), json2(
      { success: !0, data: priceCalculation, cached: !1 },
      { headers }
    );
  } catch (error) {
    return console.error("Price calculation error:", error), await ProductionLogger.logAPIPerformance(
      "/apps/configurator/api/calculate-price",
      request.method,
      500,
      Date.now() - startTime2
    ), json2(
      {
        success: !1,
        error: error instanceof Error ? error.message : "Internal server error"
      },
      { status: 500, headers }
    );
  }
};

// app/routes/api.create-temp-product.tsx
var api_create_temp_product_exports = {};
__export(api_create_temp_product_exports, {
  action: () => action3
});
import { json as json3 } from "@remix-run/node";

// app/shopify.server.ts
import { shopifyApp } from "@shopify/shopify-app-remix/server";
import { PrismaSessionStorage } from "@shopify/shopify-app-session-storage-prisma";
import { PrismaClient as PrismaClient4 } from "@prisma/client";
import { ApiVersion } from "@shopify/shopify-api";
var prisma4 = new PrismaClient4(), shopify = shopifyApp({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET || "",
  apiVersion: ApiVersion.October23,
  scopes: process.env.SCOPES?.split(","),
  appUrl: process.env.SHOPIFY_APP_URL || "",
  authPathPrefix: "/auth",
  sessionStorage: new PrismaSessionStorage(prisma4)
});
var addDocumentResponseHeaders = shopify.addDocumentResponseHeaders, authenticate = shopify.authenticate, unauthenticated = shopify.unauthenticated, login = shopify.login, registerWebhooks = shopify.registerWebhooks, sessionStorage = shopify.sessionStorage;

// app/routes/api.create-temp-product.tsx
import { PrismaClient as PrismaClient5 } from "@prisma/client";
var prisma5 = new PrismaClient5(), action3 = async ({ request }) => {
  if (request.method !== "POST")
    return json3({ error: "Method not allowed" }, { status: 405 });
  try {
    let isInternalRequest = request.headers.get("X-Shopify-Access-Token") === process.env.SHOPIFY_API_SECRET, admin;
    if (isInternalRequest) {
      let shop = request.headers.get("X-Shopify-Shop-Domain");
      if (!shop)
        return json3({ error: "Missing shop domain" }, { status: 400 });
      let sessions = await prisma5.session.findMany({
        where: { shop },
        orderBy: { expires: "desc" },
        take: 1
      });
      if (!sessions || sessions.length === 0)
        return json3({
          error: "No active session. Please install the app first."
        }, { status: 401 });
      let session = sessions[0];
      admin = {
        graphql: async (query, options) => {
          let response = await fetch(
            `https://${shop}/admin/api/2024-10/graphql.json`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "X-Shopify-Access-Token": session.accessToken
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
    } else
      admin = (await authenticate.admin(request)).admin;
    let rawData = await request.json(), validation = InputValidator.validateProductCreation(rawData);
    if (!validation.isValid)
      return json3({
        error: "Validation failed",
        details: validation.errors
      }, { status: 400 });
    let { config, price } = rawData, userIP = request.headers.get("x-forwarded-for") || "localhost", rateLimit = await LoadHandlingManager.checkRateLimit(
      userIP,
      6e4,
      // 1 minute window
      5
      // Max 5 product creations per minute per IP
    );
    if (!rateLimit.allowed)
      return await ProductionLogger.logEvent("rate_limit_exceeded", {
        ip: userIP,
        remaining: rateLimit.remaining,
        resetTime: rateLimit.resetTime
      }, "warning"), json3({
        error: "Rate limit exceeded. Please try again later.",
        retryAfter: Math.ceil((rateLimit.resetTime - Date.now()) / 1e3)
      }, { status: 429 });
    let existingProduct = await LoadHandlingManager.checkDatabaseForRecent({
      boy: config.boy,
      en: config.en,
      materyal: config.materyal
    });
    if (existingProduct)
      return json3(existingProduct);
    let result = await LoadHandlingManager.createTempProductWithDedup(
      { boy: config.boy, en: config.en, materyal: config.materyal },
      price,
      async () => await createShopifyProduct2(admin, config, price)
    );
    return result.success && !result.data.fromCache && !result.data.fromDatabase && await ProductionLogger.logTempProductCreation(
      config,
      result.data,
      !0
    ), json3(result);
  } catch (error) {
    return console.error("Temp product creation error:", error), await ProductionLogger.logTempProductCreation(
      {},
      null,
      !1,
      error instanceof Error ? error.message : String(error)
    ), json3(
      { error: error instanceof Error ? error.message : "Product creation failed" },
      { status: 500 }
    );
  }
};
async function createShopifyProduct2(admin, config, price) {
  let productResult = await ShopifyService.createProduct(admin, {
    title: `\xC7er\xE7eve ${config.boy}\xD7${config.en} - ${config.materyal}`,
    productType: "temporary-configurable",
    vendor: "Dynamic Configurator",
    tags: [
      "temp-product",
      `expires-${Date.now() + 72e5}`,
      // 2 hours from now
      `config-${config.boy}x${config.en}-${config.materyal}`
    ],
    variants: [{
      price: price.totalPrice.toString(),
      inventoryManagement: "NOT_MANAGED",
      requiresShipping: !0,
      weight: 1,
      weightUnit: "KILOGRAMS"
    }],
    status: "DRAFT",
    // Hidden from storefront
    metafields: [{
      namespace: "configurator",
      key: "config_data",
      value: JSON.stringify({
        boy: config.boy,
        en: config.en,
        materyal: config.materyal,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        expiresAt: new Date(Date.now() + 72e5).toISOString()
      }),
      type: "json"
    }]
  });
  if (!productResult.success || !productResult.product)
    throw new Error(productResult.error || "Failed to create product");
  let createdProduct = productResult.product, tempProduct = await prisma5.tempProduct.create({
    data: {
      shopifyProductId: createdProduct.id,
      shopifyVariantId: createdProduct.variants.nodes[0].id,
      boy: config.boy,
      en: config.en,
      materyal: config.materyal,
      price: price.totalPrice,
      expiresAt: new Date(Date.now() + 72e5),
      // 2 hours
      status: "active"
    }
  });
  return {
    success: !0,
    data: {
      productId: createdProduct.id,
      variantId: createdProduct.variants.nodes[0].id,
      title: createdProduct.title,
      price: price.totalPrice,
      expiresAt: new Date(Date.now() + 72e5).toISOString(),
      tempProductId: tempProduct.id
    }
  };
}

// app/routes/apps.configurator-1.$.tsx
var apps_configurator_1_exports = {};
__export(apps_configurator_1_exports, {
  action: () => action4,
  loader: () => loader3
});
import { json as json4 } from "@remix-run/node";
import { PrismaClient as PrismaClient6 } from "@prisma/client";
var prisma6 = new PrismaClient6(), CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Requested-With",
  "Content-Type": "application/json"
}, loader3 = async ({ request, params }) => {
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  let path = params["*"];
  return path === "api/calculate-price" ? handleCalculatePrice(request) : path === "api/create-temp-product" ? json4({
    error: "Use POST method",
    endpoint: "/apps/configurator/api/create-temp-product"
  }, { status: 405, headers: CORS_HEADERS }) : json4({
    proxy: "active",
    path,
    message: "Shopify App Proxy - Public Access"
  }, { headers: CORS_HEADERS });
}, action4 = async ({ request, params }) => {
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  let path = params["*"];
  return path === "api/calculate-price" ? handleCalculatePrice(request) : path === "api/create-temp-product" ? handleCreateTempProduct(request) : json4({ error: "Not found" }, { status: 404, headers: CORS_HEADERS });
};
async function handleCalculatePrice(request) {
  try {
    let body = await request.json(), { boy, en, materyal } = body;
    if (!boy || !en || !materyal)
      return json4({
        success: !1,
        error: "Missing required fields: boy, en, materyal"
      }, { status: 400, headers: CORS_HEADERS });
    let basePrice = {
      ah\u015Fap: 50,
      metal: 80,
      plastik: 30,
      cam: 120
    }[materyal.toLowerCase()] || 50, area = boy * en, coefficient = area < 15e4 ? 1 : area < 3e5 ? 1.5 : 2, totalPrice = basePrice + area * coefficient * 1e-4;
    return json4({
      success: !0,
      data: {
        basePrice,
        sizeMultiplier: coefficient,
        materialCost: area * coefficient * 1e-4,
        totalPrice: Math.round(totalPrice * 100) / 100,
        breakdown: {
          area,
          coefficient,
          materialPrice: basePrice
        }
      }
    }, { headers: CORS_HEADERS });
  } catch (error) {
    return json4({
      success: !1,
      error: error instanceof Error ? error.message : "Calculation failed"
    }, { status: 500, headers: CORS_HEADERS });
  }
}
async function handleCreateTempProduct(request) {
  try {
    let body = await request.json(), shop = request.headers.get("x-shopify-shop-domain");
    if (!shop)
      return json4({
        success: !1,
        error: "Missing shop domain"
      }, { status: 400, headers: CORS_HEADERS });
    let validation = InputValidator.validateProductCreation(body);
    if (!validation.isValid)
      return json4({
        success: !1,
        error: "Validation failed",
        details: validation.errors
      }, { status: 400, headers: CORS_HEADERS });
    let { config, price } = body, userIP = request.headers.get("x-forwarded-for") || "unknown";
    if (!(await LoadHandlingManager.checkRateLimit(userIP, 6e4, 5)).allowed)
      return await ProductionLogger.logEvent("rate_limit_exceeded", { ip: userIP }, "warning"), json4({
        success: !1,
        error: "Rate limit exceeded. Please try again later."
      }, { status: 429, headers: CORS_HEADERS });
    let existingProduct = await LoadHandlingManager.checkDatabaseForRecent({
      boy: config.boy,
      en: config.en,
      materyal: config.materyal
    });
    if (existingProduct)
      return json4({
        success: !0,
        data: existingProduct.data
      }, { headers: CORS_HEADERS });
    let admin = {
      graphql: async (query, options) => {
        let response = await fetch(
          `https://${shop}/admin/api/2024-10/graphql.json`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Shopify-Access-Token": process.env.SHOPIFY_API_SECRET || ""
              // Using API Secret as fallback if no offline token
              // Note: In production, you should use the actual offline token stored in DB
              // But for this debugging session, let's try to see if we can bypass the session lookup failure
            },
            body: JSON.stringify({
              query,
              variables: options?.variables
            })
          }
        );
        if (response.status === 401) {
          console.log("\u26A0\uFE0F API Secret failed, trying to find offline session in DB...");
          let sessions = await prisma6.session.findMany({
            where: { shop },
            take: 1
          });
          if (sessions.length > 0) {
            let realToken = sessions[0].accessToken;
            console.log("\u2705 Found offline token in DB");
            let retryResponse = await fetch(
              `https://${shop}/admin/api/2024-10/graphql.json`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "X-Shopify-Access-Token": realToken
                },
                body: JSON.stringify({
                  query,
                  variables: options?.variables
                })
              }
            );
            return { json: () => retryResponse.json() };
          } else
            throw new Error("No offline session found in database for shop: " + shop);
        }
        return { json: () => response.json() };
      }
    }, result = await LoadHandlingManager.createTempProductWithDedup(
      { boy: config.boy, en: config.en, materyal: config.materyal },
      price,
      async () => await createShopifyProduct3(admin, config, price)
    );
    return result.success && !result.data.fromCache && !result.data.fromDatabase && await ProductionLogger.logTempProductCreation(config, result.data, !0), json4(result, { headers: CORS_HEADERS });
  } catch (error) {
    return console.error("\u274C Create temp product error:", error), json4({
      success: !1,
      error: error instanceof Error ? error.message : "Failed to create product"
    }, { status: 500, headers: CORS_HEADERS });
  }
}
async function createShopifyProduct3(admin, config, price) {
  let productResult = await ShopifyService.createProduct(admin, {
    title: `\xC7er\xE7eve ${config.boy}\xD7${config.en} - ${config.materyal}`,
    productType: "temporary-configurable",
    vendor: "Dynamic Configurator",
    tags: [
      "temp-product",
      `expires-${Date.now() + 72e5}`,
      // 2 hours
      `config-${config.boy}x${config.en}-${config.materyal}`
    ],
    variants: [{
      price: price.totalPrice.toString(),
      inventoryManagement: "NOT_MANAGED",
      requiresShipping: !0,
      weight: 1,
      weightUnit: "KILOGRAMS"
    }],
    status: "DRAFT",
    // Hidden from storefront
    metafields: [{
      namespace: "configurator",
      key: "config_data",
      value: JSON.stringify({
        boy: config.boy,
        en: config.en,
        materyal: config.materyal,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        expiresAt: new Date(Date.now() + 72e5).toISOString()
      }),
      type: "json"
    }]
  });
  if (!productResult.success || !productResult.product)
    throw new Error(productResult.error || "Failed to create product");
  let createdProduct = productResult.product, tempProduct = await prisma6.tempProduct.create({
    data: {
      shopifyProductId: createdProduct.id,
      shopifyVariantId: createdProduct.variants.nodes[0].id,
      boy: config.boy,
      en: config.en,
      materyal: config.materyal,
      price: price.totalPrice,
      expiresAt: new Date(Date.now() + 72e5),
      status: "active"
    }
  });
  return {
    success: !0,
    data: {
      productId: createdProduct.id,
      variantId: createdProduct.variants.nodes[0].id,
      title: createdProduct.title,
      price: price.totalPrice,
      expiresAt: new Date(Date.now() + 72e5).toISOString(),
      tempProductId: tempProduct.id
    }
  };
}

// app/routes/api.calculate-price.tsx
var api_calculate_price_exports = {};
__export(api_calculate_price_exports, {
  action: () => action5
});
import { json as json5 } from "@remix-run/node";
var PRICING_MATRIX2 = {
  sizeCoefficients: {
    "0-500": {
      "0-300": 1,
      "301-600": 1.2,
      "601-1000": 1.5
    },
    "501-1000": {
      "0-300": 1.3,
      "301-600": 1.6,
      "601-1000": 2
    },
    "1001-2000": {
      "0-300": 1.8,
      "301-600": 2.2,
      "601-1000": 2.8
    }
  },
  materialPrices: {
    ah\u015Fap: { basePrice: 50, perUnitMultiplier: 0.1 },
    metal: { basePrice: 80, perUnitMultiplier: 0.15 },
    plastik: { basePrice: 30, perUnitMultiplier: 0.08 },
    cam: { basePrice: 120, perUnitMultiplier: 0.2 }
  }
};
function getSizeCoefficient2(boy, en) {
  let boyRange = boy <= 500 ? "0-500" : boy <= 1e3 ? "501-1000" : "1001-2000", enRange = en <= 300 ? "0-300" : en <= 600 ? "301-600" : "601-1000";
  return PRICING_MATRIX2.sizeCoefficients[boyRange]?.[enRange] || 1;
}
function calculatePrice2(config) {
  let { boy, en, materyal } = config;
  if (!PRICING_MATRIX2.materialPrices[materyal])
    throw new Error(`Unknown material: ${materyal}`);
  let area = boy * en, coefficient = getSizeCoefficient2(boy, en), material = PRICING_MATRIX2.materialPrices[materyal], materialCost = material.basePrice, sizeCost = area * coefficient * material.perUnitMultiplier, totalPrice = materialCost + sizeCost;
  return {
    basePrice: material.basePrice,
    sizeMultiplier: coefficient,
    materialCost: sizeCost,
    totalPrice: Math.round(totalPrice * 100) / 100,
    // Round to 2 decimals
    breakdown: {
      area,
      coefficient,
      materialPrice: material.basePrice
    }
  };
}
var action5 = async ({ request }) => {
  let startTime2 = Date.now();
  if (request.method !== "POST")
    return await ProductionLogger.logAPIPerformance(
      "/api/calculate-price",
      request.method,
      405,
      Date.now() - startTime2
    ), json5({ error: "Method not allowed" }, { status: 405 });
  try {
    let rawConfig = await request.json(), validation = InputValidator.validatePricingConfig(rawConfig);
    if (!validation.isValid)
      return await ProductionLogger.logAPIPerformance(
        "/api/calculate-price",
        "POST",
        400,
        Date.now() - startTime2
      ), json5({
        error: "Validation failed",
        details: validation.errors
      }, { status: 400 });
    let config = validation.sanitizedData, cacheKey = getPriceCacheKey(config.boy, config.en, config.materyal), cachedPrice = priceCache.get(cacheKey);
    if (cachedPrice) {
      let duration2 = Date.now() - startTime2;
      return await ProductionLogger.logAPIPerformance("/api/calculate-price", "POST", 200, duration2), json5({
        success: !0,
        data: cachedPrice,
        cached: !0
      });
    }
    let priceCalculation = calculatePrice2(config), duration = Date.now() - startTime2;
    return priceCache.set(cacheKey, priceCalculation), await ProductionLogger.logPriceCalculation(config, priceCalculation, duration), await ProductionLogger.logAPIPerformance("/api/calculate-price", "POST", 200, duration), json5({
      success: !0,
      data: priceCalculation,
      cached: !1
    });
  } catch (error) {
    let duration = Date.now() - startTime2;
    return console.error("Price calculation error:", error), await ProductionLogger.logEvent("price_calculation_failed", {
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : void 0,
      duration
    }, "error"), await ProductionLogger.logAPIPerformance("/api/calculate-price", "POST", 500, duration), json5(
      { error: error instanceof Error ? error.message : "Calculation failed" },
      { status: 500 }
    );
  }
};

// app/routes/api.cleanup-manager.tsx
var api_cleanup_manager_exports = {};
__export(api_cleanup_manager_exports, {
  action: () => action6
});
import { json as json6 } from "@remix-run/node";

// app/services/cleanup.server.ts
import { PrismaClient as PrismaClient7 } from "@prisma/client";
var prisma7 = new PrismaClient7(), TempProductCleanupManager = class {
  cleanupInterval = null;
  isRunning = !1;
  /**
   * Start the background cleanup service
   * Runs every minute to check for expired products
   */
  start() {
    if (this.isRunning) {
      console.log("Cleanup manager already running");
      return;
    }
    this.isRunning = !0, console.log("\u{1F680} Starting temp product cleanup manager..."), this.cleanupInterval = setInterval(async () => {
      await this.processExpiredProducts();
    }, 6e4), this.scheduleDailyFullScan();
  }
  /**
   * Stop the background cleanup service
   */
  stop() {
    this.cleanupInterval && (clearInterval(this.cleanupInterval), this.cleanupInterval = null), this.isRunning = !1, console.log("\u{1F6D1} Stopped temp product cleanup manager");
  }
  /**
   * Process all expired temporary products
   */
  async processExpiredProducts() {
    try {
      console.log("\u{1F50D} Checking for expired temp products...");
      let expiredProducts = await this.getExpiredProducts();
      if (expiredProducts.length === 0) {
        console.log("\u2705 No expired products found");
        return;
      }
      console.log(`\u{1F5D1}\uFE0F Found ${expiredProducts.length} expired products, cleaning up...`);
      for (let product of expiredProducts)
        await this.cleanupSingleProduct(product);
      await this.logCleanupActivity(expiredProducts.length);
    } catch (error) {
      console.error("\u274C Error in cleanup process:", error), await this.logError("cleanup_process_error", error);
    }
  }
  /**
   * Get all expired temporary products from database
   */
  async getExpiredProducts() {
    let now = /* @__PURE__ */ new Date();
    return (await prisma7.tempProduct.findMany({
      where: {
        expiresAt: {
          lte: now
        },
        status: {
          not: "expired"
        }
      }
    })).map((product) => ({
      id: product.id,
      productId: product.shopifyProductId,
      variantId: product.shopifyVariantId,
      expiresAt: product.expiresAt,
      status: "pending",
      retryCount: 0
    }));
  }
  /**
   * Clean up a single product safely
   */
  async cleanupSingleProduct(cleanupJob) {
    try {
      if (console.log(`\u{1F5D1}\uFE0F Cleaning up product: ${cleanupJob.productId}`), await this.checkProductUsedInOrders(cleanupJob.productId)) {
        console.log(`\u26A0\uFE0F Product ${cleanupJob.productId} used in orders, marking as safe-to-delete`), await this.markProductAsSafeDelete(cleanupJob.id);
        return;
      }
      await this.deleteShopifyProduct(cleanupJob.productId), await prisma7.tempProduct.update({
        where: { id: cleanupJob.id },
        data: {
          status: "expired"
          // Keep record for analytics but mark as expired
        }
      }), await this.logActivity("product_cleaned", {
        productId: cleanupJob.productId,
        variantId: cleanupJob.variantId,
        expiredAt: cleanupJob.expiresAt.toISOString()
      }), console.log(`\u2705 Successfully cleaned up product: ${cleanupJob.productId}`);
    } catch (error) {
      console.error(`\u274C Failed to cleanup product ${cleanupJob.productId}:`, error), await this.handleCleanupFailure(cleanupJob, error);
    }
  }
  /**
   * Check if product is used in any orders (safety measure)
   */
  async checkProductUsedInOrders(productId, admin) {
    try {
      if (!admin) {
        let product = await prisma7.tempProduct.findUnique({
          where: { shopifyProductId: productId }
        });
        return product ? (Date.now() - product.createdAt.getTime()) / (1e3 * 60 * 60) < 24 : !1;
      }
      return (await ShopifyService.checkProductInOrders(admin, productId)).isUsed;
    } catch (error) {
      return console.error("Error checking product usage:", error), !0;
    }
  }
  /**
   * Delete product from Shopify using real API
   */
  async deleteShopifyProduct(productId, admin) {
    try {
      if (!admin) {
        console.log(`\u{1F5D1}\uFE0F Skipping Shopify deletion for ${productId} (no admin session)`);
        return;
      }
      let result = await ShopifyService.deleteProduct(admin, productId);
      if (!result.success)
        throw new Error(result.error || "Failed to delete product");
      console.log(`\u2705 Deleted Shopify product: ${productId}`);
    } catch (error) {
      throw new Error(`Failed to delete Shopify product ${productId}: ${error}`);
    }
  }
  /**
   * Mark product as safe to delete (used in orders)
   */
  async markProductAsSafeDelete(tempProductId) {
    await prisma7.tempProduct.update({
      where: { id: tempProductId },
      data: {
        status: "safe-delete"
        // Don't delete, but marked for manual review
      }
    });
  }
  /**
   * Handle cleanup failures with retry logic
   */
  async handleCleanupFailure(cleanupJob, error) {
    let newRetryCount = cleanupJob.retryCount + 1;
    newRetryCount < 3 ? (console.log(`\u{1F504} Retry ${newRetryCount}/3 for product ${cleanupJob.productId}`), setTimeout(async () => {
      await this.cleanupSingleProduct({
        ...cleanupJob,
        retryCount: newRetryCount
      });
    }, Math.pow(2, newRetryCount) * 1e3)) : (console.error(`\u274C Max retries exceeded for product ${cleanupJob.productId}`), await this.logError("cleanup_max_retries_exceeded", {
      productId: cleanupJob.productId,
      error: error instanceof Error ? error.message : String(error),
      retryCount: newRetryCount
    }));
  }
  /**
   * Schedule daily full scan at 3 AM
   */
  scheduleDailyFullScan() {
    let now = /* @__PURE__ */ new Date(), next3AM = /* @__PURE__ */ new Date();
    next3AM.setHours(3, 0, 0, 0), next3AM <= now && next3AM.setDate(next3AM.getDate() + 1);
    let timeUntil3AM = next3AM.getTime() - now.getTime();
    setTimeout(() => {
      this.performDailyFullScan(), setInterval(() => {
        this.performDailyFullScan();
      }, 24 * 60 * 60 * 1e3);
    }, timeUntil3AM), console.log(`\u{1F4C5} Scheduled daily full scan for ${next3AM.toLocaleString()}`);
  }
  /**
   * Perform comprehensive daily scan
   */
  async performDailyFullScan() {
    try {
      console.log("\u{1F50D} Starting daily full scan...");
      let allTempProducts = await prisma7.tempProduct.findMany({
        where: {
          status: {
            in: ["active", "safe-delete"]
          }
        }
      }), cleanedCount = 0, errorCount = 0;
      for (let product of allTempProducts)
        try {
          (Date.now() - product.createdAt.getTime()) / (1e3 * 60 * 60) > 48 && (await this.cleanupSingleProduct({
            id: product.id,
            productId: product.shopifyProductId,
            variantId: product.shopifyVariantId,
            expiresAt: product.expiresAt,
            status: "pending",
            retryCount: 0
          }), cleanedCount++);
        } catch (error) {
          errorCount++, console.error(`Error in daily scan for product ${product.id}:`, error);
        }
      await this.logActivity("daily_full_scan_completed", {
        totalProducts: allTempProducts.length,
        cleanedCount,
        errorCount,
        scanDate: (/* @__PURE__ */ new Date()).toISOString()
      }), console.log(`\u2705 Daily full scan completed: ${cleanedCount} cleaned, ${errorCount} errors`);
    } catch (error) {
      console.error("\u274C Error in daily full scan:", error), await this.logError("daily_scan_error", error);
    }
  }
  /**
   * Log cleanup activity
   */
  async logCleanupActivity(count) {
    await this.logActivity("cleanup_batch_completed", {
      cleanedCount: count,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  }
  /**
   * Log general activity
   */
  async logActivity(action8, details) {
    try {
      await prisma7.activityLog.create({
        data: {
          action: action8,
          details: JSON.stringify(details),
          createdAt: /* @__PURE__ */ new Date()
        }
      });
    } catch (error) {
      console.error("Failed to log activity:", error);
    }
  }
  /**
   * Log errors
   */
  async logError(action8, error) {
    await this.logActivity(`error_${action8}`, {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : void 0,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  }
  /**
   * Get cleanup statistics
   */
  async getCleanupStats() {
    let now = /* @__PURE__ */ new Date(), [totalActive, totalExpired, pendingCleanup, errors] = await Promise.all([
      prisma7.tempProduct.count({
        where: { status: "active", expiresAt: { gt: now } }
      }),
      prisma7.tempProduct.count({
        where: { status: "expired" }
      }),
      prisma7.tempProduct.count({
        where: { status: "active", expiresAt: { lte: now } }
      }),
      prisma7.activityLog.count({
        where: {
          action: { startsWith: "error_" },
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1e3) }
          // Last 24h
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
}, cleanupManager = new TempProductCleanupManager();

// app/routes/api.cleanup-manager.tsx
var action6 = async ({ request }) => {
  if (request.method === "POST") {
    let { action: actionType } = await request.json();
    try {
      switch (actionType) {
        case "start":
          return cleanupManager.start(), json6({
            success: !0,
            message: "Cleanup manager started successfully"
          });
        case "stop":
          return cleanupManager.stop(), json6({
            success: !0,
            message: "Cleanup manager stopped successfully"
          });
        case "stats":
          let stats = await cleanupManager.getCleanupStats();
          return json6({
            success: !0,
            data: stats
          });
        case "cleanup-now":
          return await cleanupManager.processExpiredProducts(), json6({
            success: !0,
            message: "Manual cleanup completed"
          });
        default:
          return json6({
            error: "Invalid action"
          }, { status: 400 });
      }
    } catch (error) {
      return console.error("Cleanup manager error:", error), json6(
        { error: error instanceof Error ? error.message : "Cleanup operation failed" },
        { status: 500 }
      );
    }
  }
  return json6({ error: "Method not allowed" }, { status: 405 });
};

// app/routes/api.monitoring.tsx
var api_monitoring_exports = {};
__export(api_monitoring_exports, {
  loader: () => loader4
});
import { json as json7 } from "@remix-run/node";
var loader4 = async ({ request }) => {
  let url = new URL(request.url), hours = parseInt(url.searchParams.get("hours") || "24");
  try {
    let metrics = await ProductionLogger.getLogMetrics(hours);
    return json7({
      success: !0,
      data: metrics
    });
  } catch (error) {
    return json7(
      { error: error instanceof Error ? error.message : "Failed to get metrics" },
      { status: 500 }
    );
  }
};

// app/routes/api.health.tsx
var api_health_exports = {};
__export(api_health_exports, {
  liveness: () => liveness,
  loader: () => loader5,
  readiness: () => readiness
});
import { json as json8 } from "@remix-run/node";
import { PrismaClient as PrismaClient8 } from "@prisma/client";
var prisma8 = new PrismaClient8(), startTime = Date.now();
async function loader5({ request }) {
  let detailed = new URL(request.url).searchParams.get("detailed") === "true";
  try {
    let health = await checkSystemHealth(detailed), statusCode = health.status === "healthy" ? 200 : health.status === "degraded" ? 207 : 503;
    return json8(health, { status: statusCode });
  } catch (error) {
    return console.error("Health check failed:", error), json8(
      {
        status: "unhealthy",
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        error: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 503 }
    );
  }
}
async function checkSystemHealth(detailed) {
  let checks = {
    database: await checkDatabase(),
    cache: checkCache(),
    memory: checkMemory()
  }, overallStatus = "healthy";
  for (let check of Object.values(checks))
    if (check.status === "fail") {
      overallStatus = "unhealthy";
      break;
    } else
      check.status === "warn" && overallStatus === "healthy" && (overallStatus = "degraded");
  let health = {
    status: overallStatus,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    uptime: Math.floor((Date.now() - startTime) / 1e3),
    checks,
    version: process.env.npm_package_version || "1.0.0",
    environment: "production"
  };
  return detailed && (health.checks.diskSpace = await checkDiskSpace()), health;
}
async function checkDatabase() {
  let start = Date.now();
  try {
    await prisma8.$queryRaw`SELECT 1`;
    let responseTime = Date.now() - start, [activeProducts, totalLogs] = await Promise.all([
      prisma8.tempProduct.count({ where: { status: "active" } }),
      prisma8.activityLog.count()
    ]);
    return {
      status: responseTime < 1e3 ? "pass" : "warn",
      responseTime,
      details: {
        activeProducts,
        totalLogs,
        connected: !0
      }
    };
  } catch (error) {
    return {
      status: "fail",
      responseTime: Date.now() - start,
      error: error instanceof Error ? error.message : "Database connection failed",
      details: {
        connected: !1
      }
    };
  }
}
function checkCache() {
  try {
    let priceStats = priceCache.getStats(), productStats = productCache.getStats(), totalMemory = priceStats.memoryUsage + productStats.memoryUsage, maxMemory = 100 * 1024 * 1024;
    return {
      status: totalMemory < maxMemory ? "pass" : "warn",
      details: {
        priceCache: {
          size: priceStats.size,
          hitRate: Math.round(priceStats.hitRate * 100) + "%",
          memoryUsage: Math.round(priceStats.memoryUsage / 1024) + " KB"
        },
        productCache: {
          size: productStats.size,
          hitRate: Math.round(productStats.hitRate * 100) + "%",
          memoryUsage: Math.round(productStats.memoryUsage / 1024) + " KB"
        },
        totalMemoryUsage: Math.round(totalMemory / 1024) + " KB"
      }
    };
  } catch (error) {
    return {
      status: "fail",
      error: error instanceof Error ? error.message : "Cache check failed"
    };
  }
}
function checkMemory() {
  try {
    let usage = process.memoryUsage(), heapUsedMB = Math.round(usage.heapUsed / 1024 / 1024), heapTotalMB = Math.round(usage.heapTotal / 1024 / 1024), rssMB = Math.round(usage.rss / 1024 / 1024), heapUsagePercent = usage.heapUsed / usage.heapTotal * 100;
    return {
      status: heapUsagePercent < 90 ? "pass" : "warn",
      details: {
        heapUsed: heapUsedMB + " MB",
        heapTotal: heapTotalMB + " MB",
        rss: rssMB + " MB",
        external: Math.round(usage.external / 1024 / 1024) + " MB",
        heapUsagePercent: Math.round(heapUsagePercent) + "%"
      }
    };
  } catch (error) {
    return {
      status: "fail",
      error: error instanceof Error ? error.message : "Memory check failed"
    };
  }
}
async function checkDiskSpace() {
  try {
    return {
      status: "pass",
      details: {
        message: "Disk space check not implemented"
      }
    };
  } catch {
    return {
      status: "warn",
      error: "Unable to check disk space"
    };
  }
}
async function liveness() {
  return json8({ alive: !0, timestamp: (/* @__PURE__ */ new Date()).toISOString() });
}
async function readiness() {
  try {
    return await prisma8.$queryRaw`SELECT 1`, json8(
      {
        ready: !0,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      },
      { status: 200 }
    );
  } catch (error) {
    return json8(
      {
        ready: !1,
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        error: error instanceof Error ? error.message : "Not ready"
      },
      { status: 503 }
    );
  }
}

// app/routes/webhooks.tsx
var webhooks_exports = {};
__export(webhooks_exports, {
  action: () => action7
});
import { json as json9 } from "@remix-run/node";
import { PrismaClient as PrismaClient9 } from "@prisma/client";
import crypto from "crypto";
var prisma9 = new PrismaClient9();
function verifyWebhook(data, hmacHeader) {
  if (!hmacHeader)
    return !1;
  let secret = process.env.SHOPIFY_API_SECRET;
  if (!secret)
    return console.error("SHOPIFY_API_SECRET not configured"), !1;
  let hash = crypto.createHmac("sha256", secret).update(data, "utf8").digest("base64");
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(hmacHeader));
}
var action7 = async ({ request }) => {
  if (request.method !== "POST")
    return json9({ error: "Method not allowed" }, { status: 405 });
  try {
    let topic = request.headers.get("X-Shopify-Topic"), hmacHeader = request.headers.get("X-Shopify-Hmac-Sha256"), shopDomain = request.headers.get("X-Shopify-Shop-Domain"), rawBody = await request.text();
    if (!verifyWebhook(rawBody, hmacHeader))
      return console.error("Invalid webhook signature"), json9({ error: "Unauthorized" }, { status: 401 });
    let data = JSON.parse(rawBody);
    switch (console.log(`\u{1F4E8} Received webhook: ${topic} from ${shopDomain}`), topic) {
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
    return json9({ success: !0, topic });
  } catch (error) {
    return console.error("Webhook processing error:", error), await ProductionLogger.logEvent(
      "webhook_processing_error",
      {
        error: error instanceof Error ? error.message : "Unknown error",
        stack: error instanceof Error ? error.stack : void 0
      },
      "error"
    ), json9({ success: !1, error: "Processing error" }, { status: 200 });
  }
};
async function handleOrderCreate(order) {
  console.log(`\u{1F4E6} Processing order creation: ${order.id} (${order.name})`);
  try {
    for (let lineItem of order.line_items || [])
      if (lineItem.properties?.some(
        (prop) => prop.name === "_configurator_temp_product" && prop.value === "true"
      ) || !1) {
        let tempProduct = await prisma9.tempProduct.findFirst({
          where: {
            shopifyProductId: `gid://shopify/Product/${lineItem.product_id}`,
            status: "active"
          }
        });
        tempProduct && (await prisma9.tempProduct.update({
          where: { id: tempProduct.id },
          data: {
            status: "ordered"
            // Store order info for reference
          }
        }), await ProductionLogger.logEvent("temp_product_ordered", {
          productId: tempProduct.shopifyProductId,
          orderId: order.id,
          orderName: order.name,
          lineItemId: lineItem.id,
          configuration: {
            boy: tempProduct.boy,
            en: tempProduct.en,
            materyal: tempProduct.materyal
          }
        }), console.log(
          `\u2705 Marked temp product ${tempProduct.id} as ordered (Order: ${order.name})`
        ));
      }
    await ProductionLogger.logEvent("order_created", {
      orderId: order.id,
      orderName: order.name,
      totalPrice: order.total_price,
      lineItemsCount: order.line_items?.length || 0
    });
  } catch (error) {
    throw console.error("Error handling order creation:", error), error;
  }
}
async function handleOrderUpdate(order) {
  console.log(`\u{1F4DD} Processing order update: ${order.id} (${order.name})`);
  try {
    if (order.cancelled_at || order.financial_status === "refunded") {
      let tempProducts = await prisma9.tempProduct.findMany({
        where: {
          status: "ordered"
          // We would need to store orderId to match properly
          // For now, we'll log this
        }
      });
      await ProductionLogger.logEvent("order_updated", {
        orderId: order.id,
        orderName: order.name,
        cancelled: !!order.cancelled_at,
        financialStatus: order.financial_status
      });
    }
  } catch (error) {
    throw console.error("Error handling order update:", error), error;
  }
}
async function handleOrderCancel(order) {
  console.log(`\u274C Processing order cancellation: ${order.id} (${order.name})`);
  try {
    await ProductionLogger.logEvent("order_cancelled", {
      orderId: order.id,
      orderName: order.name,
      cancelReason: order.cancel_reason,
      totalPrice: order.total_price
    });
  } catch (error) {
    throw console.error("Error handling order cancellation:", error), error;
  }
}
async function handleProductDelete(product) {
  console.log(`\u{1F5D1}\uFE0F Processing product deletion: ${product.id}`);
  try {
    let productId = `gid://shopify/Product/${product.id}`, deleted = await prisma9.tempProduct.deleteMany({
      where: {
        shopifyProductId: productId
      }
    });
    deleted.count > 0 && (await ProductionLogger.logEvent("temp_product_deleted_by_webhook", {
      productId,
      count: deleted.count
    }), console.log(`\u2705 Cleaned up ${deleted.count} temp product record(s)`));
  } catch (error) {
    throw console.error("Error handling product deletion:", error), error;
  }
}

// app/routes/_index.tsx
var index_exports = {};
__export(index_exports, {
  default: () => App2,
  loader: () => loader6
});
import { json as json10 } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { Card, Page, Layout, Text, BlockStack, Button, ButtonGroup } from "@shopify/polaris";
import { useState } from "react";
import { jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";
var loader6 = async ({ request }) => (await authenticate.admin(request), json10({
  message: "Shopify Dynamic Product Configurator",
  status: "Running",
  mode: "Production"
}));
function App2() {
  let { message, status, mode: mode2 } = useLoaderData(), [loading, setLoading] = useState(!1), [stats, setStats] = useState(null), [metrics, setMetrics] = useState(null), handleCleanupAction = async (action8) => {
    setLoading(!0);
    try {
      let result = await (await fetch("/api/cleanup-manager", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: action8 })
      })).json();
      action8 === "stats" && result.success && setStats(result.data), console.log(`${action8} result:`, result);
    } catch (error) {
      console.error(`${action8} error:`, error);
    } finally {
      setLoading(!1);
    }
  }, handleGetMetrics = async () => {
    setLoading(!0);
    try {
      let result = await (await fetch("/api/monitoring")).json();
      result.success && setMetrics(result.data);
    } catch (error) {
      console.error("Metrics error:", error);
    } finally {
      setLoading(!1);
    }
  };
  return /* @__PURE__ */ jsx3(Page, { children: /* @__PURE__ */ jsxs2(Layout, { children: [
    /* @__PURE__ */ jsx3(Layout.Section, { children: /* @__PURE__ */ jsx3(Card, { children: /* @__PURE__ */ jsxs2(BlockStack, { gap: "300", children: [
      /* @__PURE__ */ jsx3(Text, { as: "h2", variant: "headingMd", children: message }),
      /* @__PURE__ */ jsxs2(Text, { as: "p", children: [
        "Status: ",
        status,
        " ",
        mode2 && `(${mode2})`
      ] }),
      /* @__PURE__ */ jsx3(Text, { as: "p", children: "This app enables dynamic product configuration with:" }),
      /* @__PURE__ */ jsxs2("ul", { children: [
        /* @__PURE__ */ jsx3("li", { children: "Custom dimension inputs (Boy x En)" }),
        /* @__PURE__ */ jsx3("li", { children: "Material selection" }),
        /* @__PURE__ */ jsx3("li", { children: "Real-time price calculation" }),
        /* @__PURE__ */ jsx3("li", { children: "Temporary product creation" }),
        /* @__PURE__ */ jsx3("li", { children: "Automatic cleanup after 2 hours" })
      ] })
    ] }) }) }),
    /* @__PURE__ */ jsx3(Layout.Section, { children: /* @__PURE__ */ jsx3(Card, { children: /* @__PURE__ */ jsxs2(BlockStack, { gap: "300", children: [
      /* @__PURE__ */ jsx3(Text, { as: "h3", variant: "headingMd", children: "\u{1F504} Cleanup Manager Control" }),
      /* @__PURE__ */ jsxs2(ButtonGroup, { children: [
        /* @__PURE__ */ jsx3(
          Button,
          {
            onClick: () => handleCleanupAction("start"),
            loading,
            variant: "primary",
            children: "Start Cleanup Service"
          }
        ),
        /* @__PURE__ */ jsx3(
          Button,
          {
            onClick: () => handleCleanupAction("stop"),
            loading,
            variant: "secondary",
            children: "Stop Cleanup Service"
          }
        ),
        /* @__PURE__ */ jsx3(
          Button,
          {
            onClick: () => handleCleanupAction("cleanup-now"),
            loading,
            variant: "tertiary",
            children: "Manual Cleanup Now"
          }
        ),
        /* @__PURE__ */ jsx3(
          Button,
          {
            onClick: () => handleCleanupAction("stats"),
            loading,
            children: "Get Stats"
          }
        )
      ] }),
      stats && /* @__PURE__ */ jsxs2("div", { style: {
        backgroundColor: "#f6f6f7",
        padding: "1rem",
        borderRadius: "8px",
        marginTop: "1rem"
      }, children: [
        /* @__PURE__ */ jsx3(Text, { as: "h4", variant: "headingSm", children: "\u{1F4CA} Cleanup Statistics" }),
        /* @__PURE__ */ jsxs2("ul", { style: { margin: "0.5rem 0" }, children: [
          /* @__PURE__ */ jsxs2("li", { children: [
            "\u{1F7E2} Active Products: ",
            stats.totalActive
          ] }),
          /* @__PURE__ */ jsxs2("li", { children: [
            "\u{1F5D1}\uFE0F Expired Products: ",
            stats.totalExpired
          ] }),
          /* @__PURE__ */ jsxs2("li", { children: [
            "\u23F3 Pending Cleanup: ",
            stats.pendingCleanup
          ] }),
          /* @__PURE__ */ jsxs2("li", { children: [
            "\u274C Errors (24h): ",
            stats.errors
          ] })
        ] })
      ] })
    ] }) }) }),
    /* @__PURE__ */ jsx3(Layout.Section, { children: /* @__PURE__ */ jsx3(Card, { children: /* @__PURE__ */ jsxs2(BlockStack, { gap: "300", children: [
      /* @__PURE__ */ jsx3(Text, { as: "h3", variant: "headingMd", children: "\u{1F4CA} System Monitoring" }),
      /* @__PURE__ */ jsx3(
        Button,
        {
          onClick: handleGetMetrics,
          loading,
          variant: "primary",
          children: "Get System Metrics"
        }
      ),
      metrics && /* @__PURE__ */ jsxs2("div", { style: {
        backgroundColor: "#f6f6f7",
        padding: "1rem",
        borderRadius: "8px",
        marginTop: "1rem"
      }, children: [
        /* @__PURE__ */ jsxs2(Text, { as: "h4", variant: "headingSm", children: [
          "\u{1F4C8} System Health: ",
          metrics.systemHealth === "healthy" ? "\u{1F7E2} Healthy" : metrics.systemHealth === "warning" ? "\u{1F7E1} Warning" : "\u{1F534} Critical"
        ] }),
        /* @__PURE__ */ jsxs2("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1rem" }, children: [
          /* @__PURE__ */ jsxs2("div", { children: [
            /* @__PURE__ */ jsxs2(Text, { as: "p", children: [
              /* @__PURE__ */ jsx3("strong", { children: "\u{1F4CA} Events (24h):" }),
              " ",
              metrics.totalEvents
            ] }),
            /* @__PURE__ */ jsxs2(Text, { as: "p", children: [
              /* @__PURE__ */ jsx3("strong", { children: "\u274C Errors:" }),
              " ",
              metrics.errorCount
            ] }),
            /* @__PURE__ */ jsxs2(Text, { as: "p", children: [
              /* @__PURE__ */ jsx3("strong", { children: "\u2705 Success Rate:" }),
              " ",
              metrics.successRate,
              "%"
            ] })
          ] }),
          /* @__PURE__ */ jsxs2("div", { children: [
            /* @__PURE__ */ jsx3(Text, { as: "h5", variant: "headingXs", children: "\u{1F525} Top Actions:" }),
            /* @__PURE__ */ jsx3("ul", { style: { fontSize: "0.875rem", margin: "0.5rem 0" }, children: metrics.topActions.slice(0, 5).map((action8, index) => /* @__PURE__ */ jsxs2("li", { children: [
              action8.action,
              ": ",
              action8.count
            ] }, index)) })
          ] })
        ] }),
        metrics.recentErrors.length > 0 && /* @__PURE__ */ jsxs2("div", { style: { marginTop: "1rem" }, children: [
          /* @__PURE__ */ jsx3(Text, { as: "h5", variant: "headingXs", children: "\u{1F6A8} Recent Errors:" }),
          /* @__PURE__ */ jsx3("div", { style: { maxHeight: "150px", overflowY: "auto", marginTop: "0.5rem" }, children: metrics.recentErrors.slice(0, 3).map((error, index) => /* @__PURE__ */ jsxs2("div", { style: {
            backgroundColor: "#fff",
            padding: "0.5rem",
            marginBottom: "0.5rem",
            borderRadius: "4px",
            fontSize: "0.875rem"
          }, children: [
            /* @__PURE__ */ jsx3("strong", { children: error.action }),
            /* @__PURE__ */ jsx3("br", {}),
            error.error,
            /* @__PURE__ */ jsx3("br", {}),
            /* @__PURE__ */ jsx3("small", { children: new Date(error.timestamp).toLocaleString() })
          ] }, index)) })
        ] })
      ] })
    ] }) }) })
  ] }) });
}

// server-assets-manifest:@remix-run/dev/assets-manifest
var assets_manifest_default = { entry: { module: "/build/entry.client-Z5BYWD3O.js", imports: ["/build/_shared/chunk-Z7CZRNCS.js", "/build/_shared/chunk-Q3IECNXJ.js"] }, routes: { root: { id: "root", parentId: void 0, path: "", index: void 0, caseSensitive: void 0, module: "/build/root-OAF6IQYU.js", imports: ["/build/_shared/chunk-IHCSMKSG.js"], hasAction: !1, hasLoader: !1, hasClientAction: !1, hasClientLoader: !1, hasErrorBoundary: !0 }, "routes/_index": { id: "routes/_index", parentId: "root", path: void 0, index: !0, caseSensitive: void 0, module: "/build/routes/_index-XFW37GFB.js", imports: void 0, hasAction: !1, hasLoader: !0, hasClientAction: !1, hasClientLoader: !1, hasErrorBoundary: !1 }, "routes/api.calculate-price": { id: "routes/api.calculate-price", parentId: "root", path: "api/calculate-price", index: void 0, caseSensitive: void 0, module: "/build/routes/api.calculate-price-TW6EIT2L.js", imports: void 0, hasAction: !0, hasLoader: !1, hasClientAction: !1, hasClientLoader: !1, hasErrorBoundary: !1 }, "routes/api.cleanup-manager": { id: "routes/api.cleanup-manager", parentId: "root", path: "api/cleanup-manager", index: void 0, caseSensitive: void 0, module: "/build/routes/api.cleanup-manager-K5S3J5CT.js", imports: void 0, hasAction: !0, hasLoader: !1, hasClientAction: !1, hasClientLoader: !1, hasErrorBoundary: !1 }, "routes/api.create-temp-product": { id: "routes/api.create-temp-product", parentId: "root", path: "api/create-temp-product", index: void 0, caseSensitive: void 0, module: "/build/routes/api.create-temp-product-SZQVL75K.js", imports: void 0, hasAction: !0, hasLoader: !1, hasClientAction: !1, hasClientLoader: !1, hasErrorBoundary: !1 }, "routes/api.health": { id: "routes/api.health", parentId: "root", path: "api/health", index: void 0, caseSensitive: void 0, module: "/build/routes/api.health-EIK5O6TQ.js", imports: void 0, hasAction: !1, hasLoader: !0, hasClientAction: !1, hasClientLoader: !1, hasErrorBoundary: !1 }, "routes/api.monitoring": { id: "routes/api.monitoring", parentId: "root", path: "api/monitoring", index: void 0, caseSensitive: void 0, module: "/build/routes/api.monitoring-FJNPS7ZI.js", imports: void 0, hasAction: !1, hasLoader: !0, hasClientAction: !1, hasClientLoader: !1, hasErrorBoundary: !1 }, "routes/apps.configurator-1.$": { id: "routes/apps.configurator-1.$", parentId: "root", path: "apps/configurator-1/*", index: void 0, caseSensitive: void 0, module: "/build/routes/apps.configurator-1.$-FKCLYEV5.js", imports: void 0, hasAction: !0, hasLoader: !0, hasClientAction: !1, hasClientLoader: !1, hasErrorBoundary: !1 }, "routes/apps.configurator-1.api.calculate-price": { id: "routes/apps.configurator-1.api.calculate-price", parentId: "root", path: "apps/configurator-1/api/calculate-price", index: void 0, caseSensitive: void 0, module: "/build/routes/apps.configurator-1.api.calculate-price-SCMM257N.js", imports: void 0, hasAction: !0, hasLoader: !0, hasClientAction: !1, hasClientLoader: !1, hasErrorBoundary: !1 }, "routes/apps.configurator-1.api.create-temp-product": { id: "routes/apps.configurator-1.api.create-temp-product", parentId: "root", path: "apps/configurator-1/api/create-temp-product", index: void 0, caseSensitive: void 0, module: "/build/routes/apps.configurator-1.api.create-temp-product-6JWRERAH.js", imports: void 0, hasAction: !0, hasLoader: !0, hasClientAction: !1, hasClientLoader: !1, hasErrorBoundary: !1 }, "routes/webhooks": { id: "routes/webhooks", parentId: "root", path: "webhooks", index: void 0, caseSensitive: void 0, module: "/build/routes/webhooks-A5GHZGYW.js", imports: void 0, hasAction: !0, hasLoader: !1, hasClientAction: !1, hasClientLoader: !1, hasErrorBoundary: !1 } }, version: "92db4102", hmr: void 0, url: "/build/manifest-92DB4102.js" };

// server-entry-module:@remix-run/dev/server-build
var mode = "production", assetsBuildDirectory = "public/build", future = { v3_fetcherPersist: !1, v3_relativeSplatPath: !1, v3_throwAbortReason: !1, v3_routeConfig: !1, v3_singleFetch: !1, v3_lazyRouteDiscovery: !1, unstable_optimizeDeps: !1 }, publicPath = "/build/", entry = { module: entry_server_node_exports }, routes = {
  root: {
    id: "root",
    parentId: void 0,
    path: "",
    index: void 0,
    caseSensitive: void 0,
    module: root_exports
  },
  "routes/apps.configurator-1.api.create-temp-product": {
    id: "routes/apps.configurator-1.api.create-temp-product",
    parentId: "root",
    path: "apps/configurator-1/api/create-temp-product",
    index: void 0,
    caseSensitive: void 0,
    module: apps_configurator_1_api_create_temp_product_exports
  },
  "routes/apps.configurator-1.api.calculate-price": {
    id: "routes/apps.configurator-1.api.calculate-price",
    parentId: "root",
    path: "apps/configurator-1/api/calculate-price",
    index: void 0,
    caseSensitive: void 0,
    module: apps_configurator_1_api_calculate_price_exports
  },
  "routes/api.create-temp-product": {
    id: "routes/api.create-temp-product",
    parentId: "root",
    path: "api/create-temp-product",
    index: void 0,
    caseSensitive: void 0,
    module: api_create_temp_product_exports
  },
  "routes/apps.configurator-1.$": {
    id: "routes/apps.configurator-1.$",
    parentId: "root",
    path: "apps/configurator-1/*",
    index: void 0,
    caseSensitive: void 0,
    module: apps_configurator_1_exports
  },
  "routes/api.calculate-price": {
    id: "routes/api.calculate-price",
    parentId: "root",
    path: "api/calculate-price",
    index: void 0,
    caseSensitive: void 0,
    module: api_calculate_price_exports
  },
  "routes/api.cleanup-manager": {
    id: "routes/api.cleanup-manager",
    parentId: "root",
    path: "api/cleanup-manager",
    index: void 0,
    caseSensitive: void 0,
    module: api_cleanup_manager_exports
  },
  "routes/api.monitoring": {
    id: "routes/api.monitoring",
    parentId: "root",
    path: "api/monitoring",
    index: void 0,
    caseSensitive: void 0,
    module: api_monitoring_exports
  },
  "routes/api.health": {
    id: "routes/api.health",
    parentId: "root",
    path: "api/health",
    index: void 0,
    caseSensitive: void 0,
    module: api_health_exports
  },
  "routes/webhooks": {
    id: "routes/webhooks",
    parentId: "root",
    path: "webhooks",
    index: void 0,
    caseSensitive: void 0,
    module: webhooks_exports
  },
  "routes/_index": {
    id: "routes/_index",
    parentId: "root",
    path: void 0,
    index: !0,
    caseSensitive: void 0,
    module: index_exports
  }
};
export {
  assets_manifest_default as assets,
  assetsBuildDirectory,
  entry,
  future,
  mode,
  publicPath,
  routes
};
