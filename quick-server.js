#!/usr/bin/env node
/**
 * Quick Express server for testing App Proxy
 */

import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3000;

// CORS for all origins
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-Shopify-Shop-Domain']
}));

app.use(express.json());

// App Proxy endpoint
app.post('/apps/configurator-1/api/create-temp-product', async (req, res) => {
  console.log('🛒 Temp product creation request:', req.body);
  
  const { config, price } = req.body;
  
  // Mock product creation
  const mockProduct = {
    productId: `gid://shopify/Product/${Date.now()}`,
    variantId: `gid://shopify/ProductVariant/${Date.now() + 1}`,
    title: `Çerçeve ${config.boy}×${config.en} - ${config.materyal}`,
    price: price.totalPrice,
    expiresAt: new Date(Date.now() + 7200000).toISOString(), // 2 hours
    tempProductId: `temp_${Date.now()}`
  };
  
  console.log('✅ Mock product created:', mockProduct);
  
  res.json({
    success: true,
    data: mockProduct
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 Quick server running on port ${PORT}`);
  console.log(`📍 ngrok URL: https://ethel-unhuntable-masako.ngrok-free.dev`);
  console.log(`✅ Ready for Shopify App Proxy requests!`);
});
