// Test script for LocalConnect API
const axios = require('axios');

// Change this to your deployed URL or keep for local testing
const API_URL = 'http://localhost:3000';

async function testAPI() {
  console.log('🧪 Testing LocalConnect API...\n');

  try {
    // Test 1: Register a service provider
    console.log('1️⃣ Testing Provider Registration...');
    const registerResponse = await axios.post(`${API_URL}/api/match-service`, {
      message: 'Available: Ahmed, plumber, Tanke, 08012345678'
    });
    console.log('✅ Registration Response:', registerResponse.data.reply);
    console.log('');

    // Test 2: Register another provider
    console.log('2️⃣ Registering another provider...');
    const registerResponse2 = await axios.post(`${API_URL}/api/match-service`, {
      message: 'Available: Fatima, tailor, GRA, 08098765432'
    });
    console.log('✅ Registration Response:', registerResponse2.data.reply);
    console.log('');

    // Test 3: Search for plumber in specific location
    console.log('3️⃣ Testing Service Search (Plumber in Tanke)...');
    const searchResponse1 = await axios.post(`${API_URL}/api/match-service`, {
      message: 'Need plumber in Tanke'
    });
    console.log('✅ Search Response:', searchResponse1.data.reply);
    console.log('');

    // Test 4: Search for tailor in specific location
    console.log('4️⃣ Testing Service Search (Tailor in GRA)...');
    const searchResponse2 = await axios.post(`${API_URL}/api/match-service`, {
      message: 'Need tailor in GRA'
    });
    console.log('✅ Search Response:', searchResponse2.data.reply);
    console.log('');

    // Test 5: Search for service not available
    console.log('5️⃣ Testing Search for unavailable service...');
    const searchResponse3 = await axios.post(`${API_URL}/api/match-service`, {
      message: 'Need driver in Challenge'
    });
    console.log('✅ Search Response:', searchResponse3.data.reply);
    console.log('');

    // Test 6: Invalid message
    console.log('6️⃣ Testing invalid message...');
    const invalidResponse = await axios.post(`${API_URL}/api/match-service`, {
      message: 'Hello there'
    });
    console.log('✅ Invalid Message Response:', invalidResponse.data.reply);
    console.log('');

    console.log('🎉 All tests completed successfully!');

  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.error('❌ Test failed: Cannot connect to API server');
      console.log('💡 Solution: Start the server first with "npm start" in another terminal');
      console.log('   Then run "npm test" again');
    } else {
      console.error('❌ Test failed:', error.response?.data || error.message);
    }
  }
}

// Run tests
testAPI();
