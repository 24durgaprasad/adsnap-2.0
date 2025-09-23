// test-generate-api.js
const fetch = require('node-fetch');

// Configuration
const API_URL = 'http://localhost:3000/api/generate';
const TEST_PROMPTS = [
  "A peaceful mountain landscape at sunset",
  "A futuristic city with flying cars",
  "A cozy reading nook by the window"
];

async function testGenerateEndpoint(prompt) {
  try {
    console.log(`\nTesting with prompt: "${prompt}"`);
    
    const startTime = Date.now();
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        idea: prompt,
        // Uncomment to test with reference images
        // referenceImages: ["image1.jpg", "image2.jpg"]
      }),
    });
    
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    const data = await response.json();
    
    console.log(`Status: ${response.status}`);
    console.log(`Response Time: ${responseTime}ms`);
    
    if (response.ok) {
      console.log('Refined Prompt:');
      console.log(data.refinedPrompt);
    } else {
      console.log('Error:', data.error || 'Unknown error');
    }
    
    return { success: response.ok, responseTime };
  } catch (error) {
    console.error('Test failed:', error.message);
    return { success: false, error: error.message };
  }
}

async function runTests() {
  console.log('Starting API tests...\n');
  
  let totalTests = 0;
  let passedTests = 0;
  let totalResponseTime = 0;
  
  // Test with each prompt
  for (const prompt of TEST_PROMPTS) {
    totalTests++;
    const result = await testGenerateEndpoint(prompt);
    
    if (result.success) {
      passedTests++;
      totalResponseTime += result.responseTime;
    }
    
    // Add a small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  // Test with empty prompt (should fail with 400)
  totalTests++;
  console.log('\nTesting with empty prompt (should fail with 400)');
  const emptyResult = await testGenerateEndpoint('');
  if (!emptyResult.success && emptyResult.response && emptyResult.response.status === 400) {
    console.log('✓ Test passed: Correctly handled empty prompt');
    passedTests++;
  } else {
    console.log('✗ Test failed: Did not handle empty prompt correctly');
  }
  
  // Summary
  console.log('\n--- Test Summary ---');
  console.log(`Total Tests: ${totalTests}`);
  console.log(`Passed: ${passedTests}`);
  console.log(`Failed: ${totalTests - passedTests}`);
  
  if (passedTests > 0) {
    const avgResponseTime = Math.round(totalResponseTime / passedTests);
    console.log(`Average Response Time: ${avgResponseTime}ms`);
  }
}

// Run the tests
runTests().catch(console.error);
