/// <reference types="@remix-run/dev" />
/// <reference types="@remix-run/node" />

// Shopify App types
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      SHOPIFY_API_KEY: string;
      SHOPIFY_API_SECRET: string;
      SCOPES: string;
      HOST: string;
      DATABASE_URL: string;
    }
  }
}