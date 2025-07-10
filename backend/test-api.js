const axios = require('axios');

const BASE_URL = 'http://localhost:8000';

async function testAPI() {
  try {
    console.log('Testing API endpoints...\n');

    // Test basic API endpoint
    console.log('1. Testing basic API endpoint...');
    const basicResponse = await axios.get(`${BASE_URL}/api`);
    console.log('✅ Basic API response:', basicResponse.data);

    // Test auth endpoint
    console.log('\n2. Testing auth endpoint...');
    try {
      const authResponse = await axios.get(`${BASE_URL}/api/auth/me`);
      console.log('❌ Auth endpoint should require token');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Auth endpoint correctly requires authentication');
      } else {
        console.log('❌ Unexpected auth error:', error.response?.data);
      }
    }

    // Test families endpoint
    console.log('\n3. Testing families endpoint...');
    try {
      const familiesResponse = await axios.get(`${BASE_URL}/api/families/user`);
      console.log('❌ Families endpoint should require token');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Families endpoint correctly requires authentication');
      } else {
        console.log('❌ Unexpected families error:', error.response?.data);
      }
    }

    console.log('\n✅ All tests completed!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('Make sure the backend server is running on port 8000');
    }
  }
}

testAPI(); 