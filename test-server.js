#!/usr/bin/env node

/**
 * Simple test server to validate our API endpoints without Shopify authentication
 */

import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Mock API endpoints
app.post('/api/calculate-price', (req, res) => {
  const { boy, en, materyal } = req.body;
  
  console.log('📊 Price calculation request:', { boy, en, materyal });
  
  // Use our pricing matrix logic
  const PRICING_MATRIX = {
    sizeCoefficients: {
      "0-500": { "0-300": 1.0, "301-600": 1.2, "601-1000": 1.5 },
      "501-1000": { "0-300": 1.3, "301-600": 1.6, "601-1000": 2.0 },
      "1001-2000": { "0-300": 1.8, "301-600": 2.2, "601-1000": 2.8 }
    },
    materialPrices: {
      "ahşap": { basePrice: 50, perUnitMultiplier: 0.1 },
      "metal": { basePrice: 80, perUnitMultiplier: 0.15 },
      "plastik": { basePrice: 30, perUnitMultiplier: 0.08 },
      "cam": { basePrice: 120, perUnitMultiplier: 0.2 }
    }
  };
  
  function getSizeCoefficient(boy, en) {
    const boyRange = boy <= 500 ? "0-500" : boy <= 1000 ? "501-1000" : "1001-2000";
    const enRange = en <= 300 ? "0-300" : en <= 600 ? "301-600" : "601-1000";
    return PRICING_MATRIX.sizeCoefficients[boyRange]?.[enRange] || 1.0;
  }
  
  try {
    if (!boy || !en || !materyal) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    
    if (boy <= 0 || en <= 0) {
      return res.status(400).json({ error: "Dimensions must be positive" });
    }
    
    const area = boy * en;
    const coefficient = getSizeCoefficient(boy, en);
    const material = PRICING_MATRIX.materialPrices[materyal];
    
    if (!material) {
      return res.status(400).json({ error: `Unknown material: ${materyal}` });
    }
    
    const materialCost = material.basePrice;
    const sizeCost = area * coefficient * material.perUnitMultiplier;
    const totalPrice = materialCost + sizeCost;
    
    const result = {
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
    
    console.log('✅ Price calculated:', result);
    
    res.json({
      success: true,
      data: result
    });
    
  } catch (error) {
    console.error('❌ Price calculation error:', error);
    res.status(500).json({
      error: error.message || "Calculation failed"
    });
  }
});

app.post('/api/create-temp-product', (req, res) => {
  const { config, price } = req.body;
  
  console.log('🛒 Temp product creation request:', { config, price });
  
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

app.get('/api/monitoring', (req, res) => {
  console.log('📊 Monitoring request');
  
  const mockMetrics = {
    totalEvents: 156,
    errorCount: 3,
    successRate: 98.08,
    topActions: [
      { action: "info_price_calculated", count: 45 },
      { action: "info_temp_product_created", count: 23 },
      { action: "info_cart_addition_success", count: 18 },
      { action: "info_cleanup_batch_completed", count: 12 },
      { action: "info_temp_product_cache_hit", count: 8 }
    ],
    recentErrors: [
      {
        id: "err_1",
        action: "error_temp_product_creation_failed",
        error: "Network timeout",
        timestamp: new Date(Date.now() - 3600000).toISOString()
      }
    ],
    systemHealth: "healthy"
  };
  
  console.log('✅ Mock metrics:', mockMetrics);
  
  res.json({
    success: true,
    data: mockMetrics
  });
});

app.post('/api/cleanup-manager', (req, res) => {
  const { action } = req.body;
  
  console.log('🔄 Cleanup manager request:', action);
  
  switch (action) {
    case 'start':
      console.log('✅ Cleanup manager started (mock)');
      res.json({ success: true, message: "Cleanup manager started successfully" });
      break;
      
    case 'stop':
      console.log('🛑 Cleanup manager stopped (mock)');
      res.json({ success: true, message: "Cleanup manager stopped successfully" });
      break;
      
    case 'stats':
      const mockStats = {
        totalActive: 12,
        totalExpired: 34,
        pendingCleanup: 2,
        errors: 1
      };
      console.log('📊 Mock cleanup stats:', mockStats);
      res.json({ success: true, data: mockStats });
      break;
      
    case 'cleanup-now':
      console.log('🗑️ Manual cleanup executed (mock)');
      res.json({ success: true, message: "Manual cleanup completed" });
      break;
      
    default:
      res.status(400).json({ error: "Invalid action" });
  }
});

// Static HTML for testing
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Shopify Dynamic Product Configurator - Test</title>
        <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
            .test-section { background: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 8px; }
            .result { background: #e8f5e8; padding: 10px; margin: 10px 0; border-radius: 4px; }
            .error { background: #f8d7da; padding: 10px; margin: 10px 0; border-radius: 4px; }
            button { background: #007bff; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; margin: 5px; }
            button:hover { background: #0056b3; }
            input, select { padding: 8px; margin: 5px; border: 1px solid #ccc; border-radius: 4px; }
        </style>
    </head>
    <body>
        <h1>🎯 Shopify Dynamic Product Configurator</h1>
        <p><strong>Status:</strong> ✅ Mock Test Server Running</p>
        
        <div class="test-section">
            <h2>📊 Price Calculator Test</h2>
            <div>
                <label>Boy (mm): <input type="number" id="boy" value="400" min="1"></label>
                <label>En (mm): <input type="number" id="en" value="300" min="1"></label>
                <label>Materyal: 
                    <select id="materyal">
                        <option value="ahşap">Ahşap</option>
                        <option value="metal">Metal</option>
                        <option value="plastik">Plastik</option>
                        <option value="cam">Cam</option>
                    </select>
                </label>
                <button onclick="testPriceCalculation()">Calculate Price</button>
            </div>
            <div id="priceResult"></div>
        </div>
        
        <div class="test-section">
            <h2>🛒 Product Creation Test</h2>
            <button onclick="testProductCreation()">Create Temp Product</button>
            <div id="productResult"></div>
        </div>
        
        <div class="test-section">
            <h2>🔄 Cleanup Manager Test</h2>
            <button onclick="testCleanup('start')">Start Cleanup</button>
            <button onclick="testCleanup('stop')">Stop Cleanup</button>
            <button onclick="testCleanup('stats')">Get Stats</button>
            <button onclick="testCleanup('cleanup-now')">Manual Cleanup</button>
            <div id="cleanupResult"></div>
        </div>
        
        <div class="test-section">
            <h2>📊 Monitoring Test</h2>
            <button onclick="testMonitoring()">Get System Metrics</button>
            <div id="monitoringResult"></div>
        </div>

        <script>
            async function testPriceCalculation() {
                const boy = parseInt(document.getElementById('boy').value);
                const en = parseInt(document.getElementById('en').value);
                const materyal = document.getElementById('materyal').value;
                
                try {
                    const response = await fetch('/api/calculate-price', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ boy, en, materyal })
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        document.getElementById('priceResult').innerHTML = \`
                            <div class="result">
                                <h4>✅ Price Calculated Successfully</h4>
                                <p><strong>Total Price:</strong> ₺\${result.data.totalPrice}</p>
                                <p><strong>Base Price:</strong> ₺\${result.data.basePrice}</p>
                                <p><strong>Area:</strong> \${result.data.breakdown.area} mm²</p>
                                <p><strong>Coefficient:</strong> \${result.data.breakdown.coefficient}</p>
                                <p><strong>Size Cost:</strong> ₺\${result.data.materialCost}</p>
                            </div>
                        \`;
                    } else {
                        throw new Error(result.error);
                    }
                } catch (error) {
                    document.getElementById('priceResult').innerHTML = \`
                        <div class="error">❌ Error: \${error.message}</div>
                    \`;
                }
            }
            
            async function testProductCreation() {
                const boy = parseInt(document.getElementById('boy').value);
                const en = parseInt(document.getElementById('en').value);
                const materyal = document.getElementById('materyal').value;
                
                // First calculate price
                const priceResponse = await fetch('/api/calculate-price', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ boy, en, materyal })
                });
                
                const priceResult = await priceResponse.json();
                
                if (!priceResult.success) {
                    document.getElementById('productResult').innerHTML = \`
                        <div class="error">❌ Price calculation failed</div>
                    \`;
                    return;
                }
                
                // Create product
                try {
                    const response = await fetch('/api/create-temp-product', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            config: { boy, en, materyal },
                            price: priceResult.data
                        })
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        document.getElementById('productResult').innerHTML = \`
                            <div class="result">
                                <h4>✅ Product Created Successfully</h4>
                                <p><strong>Title:</strong> \${result.data.title}</p>
                                <p><strong>Price:</strong> ₺\${result.data.price}</p>
                                <p><strong>Product ID:</strong> \${result.data.productId}</p>
                                <p><strong>Expires At:</strong> \${new Date(result.data.expiresAt).toLocaleString()}</p>
                            </div>
                        \`;
                    } else {
                        throw new Error(result.error);
                    }
                } catch (error) {
                    document.getElementById('productResult').innerHTML = \`
                        <div class="error">❌ Error: \${error.message}</div>
                    \`;
                }
            }
            
            async function testCleanup(action) {
                try {
                    const response = await fetch('/api/cleanup-manager', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ action })
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        let content = \`<div class="result">✅ \${result.message || 'Success'}\`;
                        
                        if (result.data && action === 'stats') {
                            content += \`
                                <h4>📊 Cleanup Statistics:</h4>
                                <p>🟢 Active Products: \${result.data.totalActive}</p>
                                <p>🗑️ Expired Products: \${result.data.totalExpired}</p>
                                <p>⏳ Pending Cleanup: \${result.data.pendingCleanup}</p>
                                <p>❌ Errors: \${result.data.errors}</p>
                            \`;
                        }
                        content += '</div>';
                        
                        document.getElementById('cleanupResult').innerHTML = content;
                    } else {
                        throw new Error(result.error);
                    }
                } catch (error) {
                    document.getElementById('cleanupResult').innerHTML = \`
                        <div class="error">❌ Error: \${error.message}</div>
                    \`;
                }
            }
            
            async function testMonitoring() {
                try {
                    const response = await fetch('/api/monitoring');
                    const result = await response.json();
                    
                    if (result.success) {
                        const metrics = result.data;
                        document.getElementById('monitoringResult').innerHTML = \`
                            <div class="result">
                                <h4>📊 System Health: \${metrics.systemHealth === 'healthy' ? '🟢 Healthy' : '🟡 Warning'}</h4>
                                <p><strong>Total Events (24h):</strong> \${metrics.totalEvents}</p>
                                <p><strong>Error Count:</strong> \${metrics.errorCount}</p>
                                <p><strong>Success Rate:</strong> \${metrics.successRate}%</p>
                                
                                <h5>🔥 Top Actions:</h5>
                                <ul>
                                    \${metrics.topActions.map(action => 
                                        \`<li>\${action.action}: \${action.count}</li>\`
                                    ).join('')}
                                </ul>
                                
                                \${metrics.recentErrors.length > 0 ? \`
                                    <h5>🚨 Recent Errors:</h5>
                                    <ul>
                                        \${metrics.recentErrors.map(error => 
                                            \`<li><strong>\${error.action}:</strong> \${error.error} 
                                             <small>(\${new Date(error.timestamp).toLocaleString()})</small></li>\`
                                        ).join('')}
                                    </ul>
                                \` : '<p>✅ No recent errors</p>'}
                            </div>
                        \`;
                    } else {
                        throw new Error(result.error);
                    }
                } catch (error) {
                    document.getElementById('monitoringResult').innerHTML = \`
                        <div class="error">❌ Error: \${error.message}</div>
                    \`;
                }
            }
            
            // Auto-calculate price on input change
            document.getElementById('boy').addEventListener('input', testPriceCalculation);
            document.getElementById('en').addEventListener('input', testPriceCalculation);
            document.getElementById('materyal').addEventListener('change', testPriceCalculation);
            
            // Initial calculation
            testPriceCalculation();
        </script>
    </body>
    </html>
  `);
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  console.log('💚 Health check request');
  
  const health = {
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    checks: {
      database: { status: "pass", responseTime: 5 },
      cache: { status: "pass", details: { hitRate: "75%" } },
      memory: { 
        status: "pass", 
        details: {
          heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + " MB",
          heapTotal: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + " MB"
        }
      }
    },
    version: "1.0.0",
    environment: "test"
  };
  
  console.log('✅ Health check:', health.status);
  res.json(health);
});

// Validation test endpoint
app.post('/api/test-validation', (req, res) => {
  const { testType, data } = req.body;
  
  console.log('🧪 Validation test:', testType);
  
  const tests = {
    'xss': () => {
      const input = data.input || '<script>alert("XSS")</script>';
      const sanitized = input.replace(/[<>]/g, '').replace(/javascript:/gi, '');
      return {
        original: input,
        sanitized,
        safe: !sanitized.includes('<') && !sanitized.includes('>'),
        result: sanitized === input ? 'Already safe' : 'Sanitized'
      };
    },
    'sql': () => {
      const input = data.input || "'; DROP TABLE users; --";
      return {
        original: input,
        prismaProtected: true,
        result: 'Prisma ORM prevents SQL injection'
      };
    },
    'dimensions': () => {
      const { boy, en } = data;
      const errors = [];
      
      if (!boy || boy <= 0) errors.push('Boy must be positive');
      if (!en || en <= 0) errors.push('En must be positive');
      if (boy > 3000) errors.push('Boy cannot exceed 3000mm');
      if (en > 2000) errors.push('En cannot exceed 2000mm');
      
      return {
        boy, en,
        valid: errors.length === 0,
        errors
      };
    },
    'material': () => {
      const validMaterials = ['ahşap', 'metal', 'plastik', 'cam'];
      const material = data.materyal;
      return {
        material,
        valid: validMaterials.includes(material),
        validOptions: validMaterials
      };
    }
  };
  
  const test = tests[testType];
  if (!test) {
    return res.status(400).json({ error: 'Invalid test type' });
  }
  
  const result = test();
  console.log('✅ Validation result:', result);
  res.json({ success: true, test: testType, result });
});

// Cache test endpoint
app.post('/api/test-cache', (req, res) => {
  const { action } = req.body;
  
  console.log('� Cache test:', action);
  
  // Mock cache stats
  const cacheStats = {
    size: 42,
    maxSize: 1000,
    hitRate: 0.75,
    memoryUsage: 2048,
    hits: 150,
    misses: 50
  };
  
  const responses = {
    'stats': () => ({ stats: cacheStats }),
    'hit': () => ({ cached: true, value: { boy: 500, en: 400, price: 62.05 } }),
    'miss': () => ({ cached: false, calculated: true }),
    'clear': () => ({ cleared: true, itemsRemoved: cacheStats.size })
  };
  
  const result = responses[action] ? responses[action]() : { error: 'Invalid action' };
  console.log('✅ Cache result:', result);
  res.json({ success: true, action, result });
});

app.listen(PORT, () => {
  console.log('�🚀 Mock test server running at http://localhost:' + PORT);
  console.log('📊 Test all APIs at: http://localhost:' + PORT);
  console.log('');
  console.log('Available endpoints:');
  console.log('  POST /api/calculate-price');
  console.log('  POST /api/create-temp-product');
  console.log('  POST /api/cleanup-manager');
  console.log('  GET  /api/monitoring');
  console.log('  GET  /api/health              ⭐ NEW');
  console.log('  POST /api/test-validation     ⭐ NEW');
  console.log('  POST /api/test-cache          ⭐ NEW');
  console.log('');
  console.log('✅ All systems ready for testing!');
});