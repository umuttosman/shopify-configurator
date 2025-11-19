/**
 * Application Initialization
 * Starts background services and cleanup jobs
 */

import { cleanupManager } from "./services/cleanup.server";
import { startCacheCleanup } from "./services/cache.server";

let isInitialized = false;

export function initializeApp() {
  if (isInitialized) {
    console.log("⚠️ Application already initialized");
    return;
  }

  console.log("🚀 Initializing application services...");

  // Start cleanup manager
  try {
    cleanupManager.start();
    console.log("✅ Cleanup manager started");
  } catch (error) {
    console.error("❌ Failed to start cleanup manager:", error);
  }

  // Start cache cleanup
  try {
    const cleanupInterval = Number(process.env.CLEANUP_INTERVAL_MINUTES) || 5;
    startCacheCleanup(cleanupInterval);
    console.log(`✅ Cache cleanup started (every ${cleanupInterval} minutes)`);
  } catch (error) {
    console.error("❌ Failed to start cache cleanup:", error);
  }

  // Log application info
  console.log("📊 Application Info:");
  console.log(`   Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`   Node Version: ${process.version}`);
  console.log(`   App URL: ${process.env.SHOPIFY_APP_URL || "not set"}`);

  isInitialized = true;
  console.log("✅ Application initialized successfully");
}

export function shutdownApp() {
  if (!isInitialized) {
    return;
  }

  console.log("🛑 Shutting down application services...");

  // Stop cleanup manager
  try {
    cleanupManager.stop();
    console.log("✅ Cleanup manager stopped");
  } catch (error) {
    console.error("❌ Failed to stop cleanup manager:", error);
  }

  isInitialized = false;
  console.log("✅ Application shutdown complete");
}

// Handle graceful shutdown
process.on("SIGTERM", () => {
  console.log("📢 SIGTERM signal received");
  shutdownApp();
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("📢 SIGINT signal received");
  shutdownApp();
  process.exit(0);
});
