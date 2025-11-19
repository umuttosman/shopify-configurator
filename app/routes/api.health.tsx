/**
 * Health Check Endpoint
 * Monitors system health, database connectivity, and API status
 */

import { json, LoaderFunctionArgs } from "@remix-run/node";
import { PrismaClient } from "@prisma/client";
import { priceCache, productCache } from "../services/cache.server";

const prisma = new PrismaClient();

interface HealthStatus {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: string;
  uptime: number;
  checks: {
    database: HealthCheck;
    cache: HealthCheck;
    memory: HealthCheck;
    diskSpace?: HealthCheck;
  };
  version: string;
  environment: string;
}

interface HealthCheck {
  status: "pass" | "warn" | "fail";
  responseTime?: number;
  details?: any;
  error?: string;
}

const startTime = Date.now();

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const detailed = url.searchParams.get("detailed") === "true";

  try {
    const health = await checkSystemHealth(detailed);

    const statusCode = health.status === "healthy" ? 200 : health.status === "degraded" ? 207 : 503;

    return json(health, { status: statusCode });
  } catch (error) {
    console.error("Health check failed:", error);

    return json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 }
    );
  }
}

async function checkSystemHealth(detailed: boolean): Promise<HealthStatus> {
  const checks = {
    database: await checkDatabase(),
    cache: checkCache(),
    memory: checkMemory(),
  };

  // Determine overall status
  let overallStatus: "healthy" | "degraded" | "unhealthy" = "healthy";

  for (const check of Object.values(checks)) {
    if (check.status === "fail") {
      overallStatus = "unhealthy";
      break;
    } else if (check.status === "warn" && overallStatus === "healthy") {
      overallStatus = "degraded";
    }
  }

  const health: HealthStatus = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    uptime: Math.floor((Date.now() - startTime) / 1000),
    checks,
    version: process.env.npm_package_version || "1.0.0",
    environment: process.env.NODE_ENV || "development",
  };

  // Add detailed info if requested
  if (detailed) {
    health.checks.diskSpace = await checkDiskSpace();
  }

  return health;
}

/**
 * Check database connectivity
 */
async function checkDatabase(): Promise<HealthCheck> {
  const start = Date.now();

  try {
    // Simple query to check connection
    await prisma.$queryRaw`SELECT 1`;

    const responseTime = Date.now() - start;

    // Get some basic stats
    const [activeProducts, totalLogs] = await Promise.all([
      prisma.tempProduct.count({ where: { status: "active" } }),
      prisma.activityLog.count(),
    ]);

    return {
      status: responseTime < 1000 ? "pass" : "warn",
      responseTime,
      details: {
        activeProducts,
        totalLogs,
        connected: true,
      },
    };
  } catch (error) {
    return {
      status: "fail",
      responseTime: Date.now() - start,
      error: error instanceof Error ? error.message : "Database connection failed",
      details: {
        connected: false,
      },
    };
  }
}

/**
 * Check cache health
 */
function checkCache(): HealthCheck {
  try {
    const priceStats = priceCache.getStats();
    const productStats = productCache.getStats();

    const totalMemory = priceStats.memoryUsage + productStats.memoryUsage;
    const maxMemory = 100 * 1024 * 1024; // 100MB threshold

    return {
      status: totalMemory < maxMemory ? "pass" : "warn",
      details: {
        priceCache: {
          size: priceStats.size,
          hitRate: Math.round(priceStats.hitRate * 100) + "%",
          memoryUsage: Math.round(priceStats.memoryUsage / 1024) + " KB",
        },
        productCache: {
          size: productStats.size,
          hitRate: Math.round(productStats.hitRate * 100) + "%",
          memoryUsage: Math.round(productStats.memoryUsage / 1024) + " KB",
        },
        totalMemoryUsage: Math.round(totalMemory / 1024) + " KB",
      },
    };
  } catch (error) {
    return {
      status: "fail",
      error: error instanceof Error ? error.message : "Cache check failed",
    };
  }
}

/**
 * Check memory usage
 */
function checkMemory(): HealthCheck {
  try {
    const usage = process.memoryUsage();

    const heapUsedMB = Math.round(usage.heapUsed / 1024 / 1024);
    const heapTotalMB = Math.round(usage.heapTotal / 1024 / 1024);
    const rssMB = Math.round(usage.rss / 1024 / 1024);

    const heapUsagePercent = (usage.heapUsed / usage.heapTotal) * 100;

    return {
      status: heapUsagePercent < 90 ? "pass" : "warn",
      details: {
        heapUsed: heapUsedMB + " MB",
        heapTotal: heapTotalMB + " MB",
        rss: rssMB + " MB",
        external: Math.round(usage.external / 1024 / 1024) + " MB",
        heapUsagePercent: Math.round(heapUsagePercent) + "%",
      },
    };
  } catch (error) {
    return {
      status: "fail",
      error: error instanceof Error ? error.message : "Memory check failed",
    };
  }
}

/**
 * Check disk space (optional, detailed check)
 */
async function checkDiskSpace(): Promise<HealthCheck> {
  try {
    // This is a simplified check
    // In production, you might use a library like 'check-disk-space'

    return {
      status: "pass",
      details: {
        message: "Disk space check not implemented",
      },
    };
  } catch (error) {
    return {
      status: "warn",
      error: "Unable to check disk space",
    };
  }
}

/**
 * Liveness probe (simple check that service is running)
 */
export async function liveness() {
  return json({ alive: true, timestamp: new Date().toISOString() });
}

/**
 * Readiness probe (check if service is ready to accept traffic)
 */
export async function readiness() {
  try {
    // Quick database check
    await prisma.$queryRaw`SELECT 1`;

    return json(
      {
        ready: true,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    return json(
      {
        ready: false,
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Not ready",
      },
      { status: 503 }
    );
  }
}
