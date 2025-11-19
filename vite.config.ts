import { vitePlugin as remix } from "@remix-run/dev";
import { installGlobals } from "@remix-run/node";
import { defineConfig } from "vite";

installGlobals();

export default defineConfig({
  plugins: [
    remix({
      ignoredRouteFiles: ["**/.*"],
    }),
  ],
  server: {
    port: 3000,
    host: true, // Allow external connections
  },
  define: {
    // Mock Shopify authentication for standalone testing
    'process.env.SHOPIFY_API_KEY': JSON.stringify('mock_development_key'),
    'process.env.SHOPIFY_API_SECRET': JSON.stringify('mock_development_secret'),
  }
});