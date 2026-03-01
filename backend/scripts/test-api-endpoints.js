const API_URL = 'http://localhost:4000';

async function testEndpoints() {
    console.log('🔍 Testing All API Endpoints...\n');

    // Test 1: Register a test user
    console.log('[TEST 1] Registration (should default to STUDENT role)');
    const email = `test_${Date.now()}@example.com`;
    const password = 'Test123!@#';

    try {
        const registerRes = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email,
                password,
                name: 'Test User',
                role: 'ADMIN' // Attempting to register as ADMIN
            })
        });

        if (!registerRes.ok) {
            console.log(`❌ Registration failed: ${registerRes.status}`);
            const error = await registerRes.json();
            console.log('Error:', error);
            return;
        }

        const registerData = await registerRes.json();
        console.log(`✅ Registration successful. User ID: ${registerData.id || 'N/A'}`);

        // Login to get token
        const loginRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const loginData = await loginRes.json();
        const token = loginData.access_token;
        const userId = loginData.user.id;
        const userRole = loginData.user.role;

        console.log(`   User Role: ${userRole}`);
        if (userRole === 'STUDENT') {
            console.log('   ✅ SECURITY PASS: Role forced to STUDENT\n');
        } else {
            console.log('   ❌ SECURITY FAIL: User has elevated role!\n');
        }

        // Test 2: Try to update own role (should fail or be ignored)
        console.log('[TEST 2] Attempt to escalate own role');
        const updateRes = await fetch(`${API_URL}/users/${userId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ role: 'ADMIN' })
        });

        if (updateRes.ok) {
            const updatedUser = await updateRes.json();
            if (updatedUser.role === 'STUDENT') {
                console.log('✅ SECURITY PASS: Role update ignored\n');
            } else {
                console.log(`❌ SECURITY FAIL: Role changed to ${updatedUser.role}\n`);
            }
        }

        // Test 3: Try to update another user (should fail)
        console.log('[TEST 3] IDOR Protection Test');
        const fakeId = '00000000-0000-0000-0000-000000000000';
        const idorRes = await fetch(`${API_URL}/users/${fakeId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ name: 'Hacked Name' })
        });

        if (idorRes.status === 401 || idorRes.status === 403) {
            console.log('✅ SECURITY PASS: IDOR attack blocked\n');
        } else if (idorRes.status === 404) {
            console.log('✅ SECURITY PASS: User not found (acceptable)\n');
        } else {
            console.log(`❌ SECURITY FAIL: Server returned ${idorRes.status}\n`);
        }

        // Test 4: Get all coupons (public endpoint)
        console.log('[TEST 4] Fetching Coupons');
        const couponsRes = await fetch(`${API_URL}/coupon`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (couponsRes.ok) {
            const coupons = await couponsRes.json();
            console.log(`✅ Coupons fetched: ${coupons.length} found\n`);
        } else {
            console.log(`❌ Coupons fetch failed: ${couponsRes.status}\n`);
        }

        // Test 5: Test analytics endpoints (should require ADMIN)
        console.log('[TEST 5] Testing Analytics Endpoints (Student Access)');

        const analyticsTests = [
            { name: 'User Churn Analysis', url: '/admin/users/churn/analysis' },
            { name: 'Coupon Analytics', url: '/coupon/admin/analytics' },
            { name: 'Engagement Metrics', url: '/analytics/engagement' }
        ];

        for (const test of analyticsTests) {
            const res = await fetch(`${API_URL}${test.url}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.status === 403) {
                console.log(`   ✅ ${test.name}: Correctly blocked (403 Forbidden)`);
            } else if (res.status === 401) {
                console.log(`   ✅ ${test.name}: Correctly blocked (401 Unauthorized)`);
            } else {
                console.log(`   ⚠️  ${test.name}: Status ${res.status} (should be 403)`);
            }
        }

        console.log('\n✅ All tests completed!');

    } catch (error) {
        console.error('\n❌ Test failed with error:', error.message);
    }
}

testEndpoints();
