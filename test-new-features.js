#!/usr/bin/env node

/**
 * Comprehensive Test Suite for New Features
 */

const API_URL = 'http://localhost:3001';

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function runTest(name, testFn) {
  try {
    log(`\n🧪 Testing: ${name}`, 'blue');
    const result = await testFn();
    if (result.success) {
      log(`✅ PASS: ${name}`, 'green');
      return true;
    } else {
      log(`❌ FAIL: ${name} - ${result.error}`, 'red');
      return false;
    }
  } catch (error) {
    log(`❌ ERROR: ${name} - ${error.message}`, 'red');
    return false;
  }
}

// Test 1: Health Check
async function testHealthCheck() {
  const response = await fetch(`${API_URL}/api/health`);
  const data = await response.json();
  
  console.log('  Status:', data.status);
  console.log('  Uptime:', data.uptime, 'seconds');
  console.log('  Checks:', Object.keys(data.checks).length);
  
  return {
    success: data.status === 'healthy' && response.ok,
    data
  };
}

// Test 2: Input Validation - XSS Protection
async function testXSSProtection() {
  const response = await fetch(`${API_URL}/api/test-validation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      testType: 'xss',
      data: { input: '<script>alert("XSS")</script>' }
    })
  });
  
  const data = await response.json();
  console.log('  Original:', data.result.original);
  console.log('  Sanitized:', data.result.sanitized);
  console.log('  Safe:', data.result.safe);
  
  return {
    success: data.result.safe && data.result.sanitized !== data.result.original,
    data
  };
}

// Test 3: Input Validation - Dimensions
async function testDimensionValidation() {
  const testCases = [
    { boy: 500, en: 400, shouldPass: true },
    { boy: -100, en: 300, shouldPass: false },
    { boy: 4000, en: 500, shouldPass: false },
    { boy: 500, en: 0, shouldPass: false }
  ];
  
  let allPassed = true;
  
  for (const testCase of testCases) {
    const response = await fetch(`${API_URL}/api/test-validation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        testType: 'dimensions',
        data: testCase
      })
    });
    
    const data = await response.json();
    const passed = data.result.valid === testCase.shouldPass;
    
    console.log(`  ${passed ? '✓' : '✗'} Boy:${testCase.boy}, En:${testCase.en} - Expected ${testCase.shouldPass ? 'PASS' : 'FAIL'}`);
    
    if (!passed) allPassed = false;
  }
  
  return { success: allPassed };
}

// Test 4: Cache Functionality
async function testCache() {
  // Test cache stats
  const statsResponse = await fetch(`${API_URL}/api/test-cache`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'stats' })
  });
  
  const stats = await statsResponse.json();
  console.log('  Cache size:', stats.result.stats.size);
  console.log('  Hit rate:', (stats.result.stats.hitRate * 100).toFixed(0) + '%');
  console.log('  Memory:', stats.result.stats.memoryUsage, 'bytes');
  
  // Test cache hit
  const hitResponse = await fetch(`${API_URL}/api/test-cache`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'hit' })
  });
  
  const hit = await hitResponse.json();
  console.log('  Cache hit test:', hit.result.cached ? 'CACHED' : 'MISS');
  
  return {
    success: stats.success && hit.success && hit.result.cached,
    data: { stats, hit }
  };
}

// Test 5: Price Calculation with Cache
async function testPriceCalculationWithCache() {
  const config = { boy: 800, en: 600, materyal: 'metal' };
  
  // First call (cache miss)
  const start1 = Date.now();
  const response1 = await fetch(`${API_URL}/api/calculate-price`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config)
  });
  const data1 = await response1.json();
  const time1 = Date.now() - start1;
  
  console.log('  First call (miss):', time1 + 'ms', '- Price:', data1.data.totalPrice);
  
  // Second call (cache hit expected in real implementation)
  const start2 = Date.now();
  const response2 = await fetch(`${API_URL}/api/calculate-price`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config)
  });
  const data2 = await response2.json();
  const time2 = Date.now() - start2;
  
  console.log('  Second call:', time2 + 'ms', '- Price:', data2.data.totalPrice);
  console.log('  Performance gain:', ((time1 - time2) / time1 * 100).toFixed(0) + '%');
  
  return {
    success: data1.success && data2.success && data1.data.totalPrice === data2.data.totalPrice,
    data: { time1, time2, price: data1.data.totalPrice }
  };
}

// Test 6: Material Validation
async function testMaterialValidation() {
  const validMaterials = ['ahşap', 'metal', 'plastik', 'cam'];
  const invalidMaterial = 'invalid_material';
  
  let allPassed = true;
  
  // Test valid materials
  for (const material of validMaterials) {
    const response = await fetch(`${API_URL}/api/test-validation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        testType: 'material',
        data: { materyal: material }
      })
    });
    
    const data = await response.json();
    const passed = data.result.valid;
    console.log(`  ${passed ? '✓' : '✗'} ${material} - ${passed ? 'VALID' : 'INVALID'}`);
    if (!passed) allPassed = false;
  }
  
  // Test invalid material
  const response = await fetch(`${API_URL}/api/test-validation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      testType: 'material',
      data: { materyal: invalidMaterial }
    })
  });
  
  const data = await response.json();
  const passed = !data.result.valid;
  console.log(`  ${passed ? '✓' : '✗'} ${invalidMaterial} - Should be INVALID`);
  if (!passed) allPassed = false;
  
  return { success: allPassed };
}

// Test 7: Error Handling
async function testErrorHandling() {
  // Test missing fields
  const response1 = await fetch(`${API_URL}/api/calculate-price`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
  
  const hasError1 = response1.status === 400;
  console.log('  Missing fields:', hasError1 ? 'ERROR CAUGHT ✓' : 'FAILED ✗');
  
  // Test negative dimensions
  const response2 = await fetch(`${API_URL}/api/calculate-price`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ boy: -100, en: 300, materyal: 'ahşap' })
  });
  
  const hasError2 = response2.status === 400;
  console.log('  Negative dimensions:', hasError2 ? 'ERROR CAUGHT ✓' : 'FAILED ✗');
  
  // Test unknown material
  const response3 = await fetch(`${API_URL}/api/calculate-price`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ boy: 500, en: 400, materyal: 'unknown' })
  });
  
  const hasError3 = response3.status === 400;
  console.log('  Unknown material:', hasError3 ? 'ERROR CAUGHT ✓' : 'FAILED ✗');
  
  return { success: hasError1 && hasError2 && hasError3 };
}

// Main test runner
async function runAllTests() {
  log('\n╔════════════════════════════════════════════════════════╗', 'blue');
  log('║  🧪 COMPREHENSIVE TEST SUITE - NEW FEATURES           ║', 'blue');
  log('╚════════════════════════════════════════════════════════╝', 'blue');
  
  log('\n📋 Test Server: ' + API_URL, 'yellow');
  log('Make sure test-server.js is running on port 3001\n', 'yellow');
  
  const tests = [
    ['Health Check Endpoint', testHealthCheck],
    ['XSS Protection', testXSSProtection],
    ['Dimension Validation', testDimensionValidation],
    ['Cache Functionality', testCache],
    ['Price Calculation with Cache', testPriceCalculationWithCache],
    ['Material Validation', testMaterialValidation],
    ['Error Handling', testErrorHandling]
  ];
  
  let passed = 0;
  let failed = 0;
  
  for (const [name, testFn] of tests) {
    const success = await runTest(name, testFn);
    if (success) passed++;
    else failed++;
    await new Promise(resolve => setTimeout(resolve, 100)); // Small delay between tests
  }
  
  // Summary
  log('\n╔════════════════════════════════════════════════════════╗', 'blue');
  log('║  📊 TEST SUMMARY                                      ║', 'blue');
  log('╚════════════════════════════════════════════════════════╝', 'blue');
  log(`\n  Total Tests: ${passed + failed}`, 'blue');
  log(`  ✅ Passed: ${passed}`, 'green');
  log(`  ❌ Failed: ${failed}`, failed > 0 ? 'red' : 'green');
  log(`  Success Rate: ${((passed / (passed + failed)) * 100).toFixed(0)}%`, failed > 0 ? 'yellow' : 'green');
  
  if (failed === 0) {
    log('\n🎉 ALL TESTS PASSED! 🎉\n', 'green');
  } else {
    log('\n⚠️  SOME TESTS FAILED - CHECK OUTPUT ABOVE\n', 'red');
  }
  
  process.exit(failed > 0 ? 1 : 0);
}

// Check if server is running
async function checkServer() {
  try {
    const response = await fetch(`${API_URL}/api/health`);
    if (response.ok) {
      return true;
    }
  } catch (error) {
    log('\n❌ ERROR: Test server is not running on port 3001', 'red');
    log('Please start it first: npm run test:mock\n', 'yellow');
    process.exit(1);
  }
}

// Run tests
checkServer().then(() => {
  runAllTests();
});
