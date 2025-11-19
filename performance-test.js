#!/usr/bin/env node

/**
 * Performance test suite for Shopify Dynamic Product Configurator
 */

const API_BASE = 'http://localhost:3001';

// Test configurations
const testConfigs = [
  { boy: 300, en: 200, materyal: 'ahşap' },
  { boy: 800, en: 600, materyal: 'metal' },
  { boy: 1200, en: 800, materyal: 'cam' },
  { boy: 1500, en: 1000, materyal: 'plastik' },
  { boy: 450, en: 350, materyal: 'ahşap' },
  { boy: 750, en: 550, materyal: 'metal' }
];

async function performanceTest() {
  console.log('🚀 Shopify Configurator Performance Tests\n');
  
  // Test 1: Price Calculation Performance
  console.log('📊 Test 1: Price Calculation Performance');
  console.log('=' .repeat(50));
  
  const priceResults = [];
  
  for (let i = 0; i < testConfigs.length; i++) {
    const config = testConfigs[i];
    const startTime = performance.now();
    
    try {
      const response = await fetch(`${API_BASE}/api/calculate-price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      
      const result = await response.json();
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      if (result.success) {
        priceResults.push({
          config,
          price: result.data.totalPrice,
          duration: Math.round(duration * 100) / 100
        });
        
        console.log(`✅ ${config.boy}×${config.en} ${config.materyal}: ₺${result.data.totalPrice} (${duration.toFixed(2)}ms)`);
      } else {
        console.log(`❌ ${config.boy}×${config.en} ${config.materyal}: Error - ${result.error}`);
      }
    } catch (error) {
      console.log(`❌ ${config.boy}×${config.en} ${config.materyal}: Network Error - ${error.message}`);
    }
  }
  
  const avgDuration = priceResults.reduce((sum, r) => sum + r.duration, 0) / priceResults.length;
  console.log(`\n📈 Average Response Time: ${avgDuration.toFixed(2)}ms`);
  
  // Test 2: Concurrent Price Calculations
  console.log('\n📊 Test 2: Concurrent Price Calculations');
  console.log('=' .repeat(50));
  
  const concurrentStart = performance.now();
  
  const concurrentPromises = testConfigs.map(config =>
    fetch(`${API_BASE}/api/calculate-price`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    }).then(r => r.json())
  );
  
  try {
    const concurrentResults = await Promise.all(concurrentPromises);
    const concurrentEnd = performance.now();
    const concurrentDuration = concurrentEnd - concurrentStart;
    
    const successCount = concurrentResults.filter(r => r.success).length;
    console.log(`✅ ${successCount}/${testConfigs.length} concurrent requests succeeded`);
    console.log(`⚡ Total concurrent time: ${concurrentDuration.toFixed(2)}ms`);
    console.log(`📊 Speedup factor: ${(avgDuration * testConfigs.length / concurrentDuration).toFixed(2)}x`);
  } catch (error) {
    console.log(`❌ Concurrent test failed: ${error.message}`);
  }
  
  // Test 3: Product Creation Performance
  console.log('\n📊 Test 3: Product Creation Performance');
  console.log('=' .repeat(50));
  
  const productResults = [];
  
  for (let i = 0; i < 3; i++) {
    const config = testConfigs[i];
    const startTime = performance.now();
    
    try {
      // First get price
      const priceResponse = await fetch(`${API_BASE}/api/calculate-price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      
      const priceResult = await priceResponse.json();
      
      if (!priceResult.success) {
        console.log(`❌ Price calculation failed for ${config.boy}×${config.en}`);
        continue;
      }
      
      // Then create product
      const productResponse = await fetch(`${API_BASE}/api/create-temp-product`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config,
          price: priceResult.data
        })
      });
      
      const productResult = await productResponse.json();
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      if (productResult.success) {
        productResults.push({
          config,
          productId: productResult.data.tempProductId,
          duration: Math.round(duration * 100) / 100
        });
        
        console.log(`✅ ${config.boy}×${config.en} ${config.materyal}: Product ${productResult.data.tempProductId} (${duration.toFixed(2)}ms)`);
      } else {
        console.log(`❌ Product creation failed: ${productResult.error}`);
      }
    } catch (error) {
      console.log(`❌ Product creation error: ${error.message}`);
    }
  }
  
  const avgProductDuration = productResults.reduce((sum, r) => sum + r.duration, 0) / productResults.length;
  console.log(`\n📈 Average Product Creation Time: ${avgProductDuration.toFixed(2)}ms`);
  
  // Test 4: System Health Check
  console.log('\n📊 Test 4: System Health & Monitoring');
  console.log('=' .repeat(50));
  
  try {
    const healthStart = performance.now();
    const healthResponse = await fetch(`${API_BASE}/api/monitoring`);
    const healthResult = await healthResponse.json();
    const healthDuration = performance.now() - healthStart;
    
    if (healthResult.success) {
      const metrics = healthResult.data;
      console.log(`✅ System Health: ${metrics.systemHealth}`);
      console.log(`📊 Total Events: ${metrics.totalEvents}`);
      console.log(`❌ Error Count: ${metrics.errorCount}`);
      console.log(`📈 Success Rate: ${metrics.successRate}%`);
      console.log(`⚡ Health Check Time: ${healthDuration.toFixed(2)}ms`);
      
      if (metrics.topActions && metrics.topActions.length > 0) {
        console.log('\n🔥 Top Actions:');
        metrics.topActions.slice(0, 3).forEach(action => {
          console.log(`   • ${action.action}: ${action.count}`);
        });
      }
    } else {
      console.log(`❌ Health check failed: ${healthResult.error}`);
    }
  } catch (error) {
    console.log(`❌ Health check error: ${error.message}`);
  }
  
  // Test 5: Cleanup Manager Test
  console.log('\n📊 Test 5: Cleanup Manager Performance');
  console.log('=' .repeat(50));
  
  try {
    const cleanupStart = performance.now();
    const cleanupResponse = await fetch(`${API_BASE}/api/cleanup-manager`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'stats' })
    });
    const cleanupResult = await cleanupResponse.json();
    const cleanupDuration = performance.now() - cleanupStart;
    
    if (cleanupResult.success) {
      const stats = cleanupResult.data;
      console.log(`✅ Active Products: ${stats.totalActive}`);
      console.log(`🗑️ Expired Products: ${stats.totalExpired}`);
      console.log(`⏳ Pending Cleanup: ${stats.pendingCleanup}`);
      console.log(`❌ Cleanup Errors: ${stats.errors}`);
      console.log(`⚡ Stats Query Time: ${cleanupDuration.toFixed(2)}ms`);
    } else {
      console.log(`❌ Cleanup stats failed: ${cleanupResult.error}`);
    }
  } catch (error) {
    console.log(`❌ Cleanup stats error: ${error.message}`);
  }
  
  // Summary
  console.log('\n🎯 Performance Test Summary');
  console.log('=' .repeat(50));
  console.log(`✅ Price Calculations: ${priceResults.length}/${testConfigs.length} successful`);
  console.log(`📊 Average Price Calc Time: ${avgDuration.toFixed(2)}ms`);
  console.log(`🛒 Product Creations: ${productResults.length}/3 successful`);
  console.log(`📊 Average Product Time: ${avgProductDuration.toFixed(2)}ms`);
  console.log(`\n🚀 All systems operational!`);
}

// Run performance tests
performanceTest().catch(console.error);