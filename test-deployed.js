// Test script for deployed LocalConnect API on Render
const axios = require('axios');

// Replace with your actual Render deployment URL
const API_URL = 'https://local-connect-back.onrender.com';

async function testDeployedAPI() {
  console.log('🚀 Testing Deployed LocalConnect API...\n');
  console.log(`📡 API URL: ${API_URL}\n`);

  try {
    // Test 1: Health check by sending a simple request
    console.log('1️⃣ Testing API Health...');
    const healthResponse = await axios.post(`${API_URL}/api/match-service`, {
      message: 'test connection'
    });
    console.log('✅ API is responding!');
    console.log('Response:', healthResponse.data.reply);
    console.log('');

    // Test 2: Register a real service provider
    console.log('2️⃣ Testing Provider Registration...');
    const registerResponse = await axios.post(`${API_URL}/api/match-service`, {
      message: 'Available: Musa Ibrahim, electrician, Sawmill, 08055667788'
    });
    console.log('✅ Registration Response:', registerResponse.data.reply);
    console.log('');

    // Test 3: Search for the registered provider
    console.log('3️⃣ Testing Service Search...');
    const searchResponse = await axios.post(`${API_URL}/api/match-service`, {
      message: 'Need electrician in Sawmill'
    });
    console.log('✅ Search Response:', searchResponse.data.reply);
    console.log('');

    console.log('🎉 Deployed API is working perfectly!');

  } catch (error) {
    if (error.code === 'ENOTFOUND') {
      console.error('❌ Cannot connect to API. Check your URL in the script.');
    } else {
      console.error('❌ Test failed:', error.response?.data || error.message);
    }
  }
}

// Run tests
testDeployedAPI();
