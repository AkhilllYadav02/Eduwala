const axios = require('axios');

const API_URL = 'http://localhost:4000';
const ADMIN_EMAIL = 'admin@eduwala.com';
const ADMIN_PASSWORD = 'AdminPassword123';

async function verifyApiDelete() {
  console.log('--- Starting API Deletion Verification ---');
  
  try {
    // 1. Login as Admin
    console.log('Logging in as admin...');
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD
    });
    const token = loginRes.data.accessToken;
    const config = { headers: { Authorization: `Bearer ${token}` } };
    console.log('Login successful.');

    // 2. Create a test user via Admin API
    console.log('Creating test user via Admin API...');
    const createRes = await axios.post(`${API_URL}/admin/users`, {
      email: `api_test_delete_${Date.now()}@example.com`,
      password: 'TestPassword123',
      name: 'API Test Delete User',
      role: 'STUDENT'
    }, config);
    const userId = createRes.data.id;
    console.log(`Test user created: ${userId}`);

    // Optional: Add some activity (enrollment etc.) if we want to be thorough
    // For now, even just deleting a user with "manage:users" permission is good to check.

    // 3. Delete the user
    console.log(`Deleting user ${userId}...`);
    const deleteRes = await axios.delete(`${API_URL}/admin/users/${userId}`, config);
    console.log('Delete API Response Status:', deleteRes.status);
    
    if (deleteRes.status === 200 || deleteRes.status === 204) {
      console.log('✅ API Verification PASSED: User deleted successfully via Admin API.');
    } else {
      console.log('❌ API Verification FAILED: Unexpected response status.');
    }

  } catch (error) {
    console.error('❌ API Verification FAILED with error:', error.response?.data || error.message);
  }
}

verifyApiDelete();
