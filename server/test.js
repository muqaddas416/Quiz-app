const axios = require('axios');

async function testServer() {
  try {
    console.log('Testing server connection...');
    
    // Test root endpoint
    const rootResponse = await axios.get('http://localhost:5000');
    console.log('Root endpoint response:', rootResponse.data);
    
    // Test API health endpoint
    const healthResponse = await axios.get('http://localhost:5000/api');
    console.log('Health endpoint response:', healthResponse.data);
    
    // Test login endpoint
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'student1@test.com',
      password: 'student123'
    });
    console.log('Login endpoint response:', loginResponse.data);
    
  } catch (error) {
    console.error('Error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      headers: error.response?.headers
    });
  }
}

testServer();
