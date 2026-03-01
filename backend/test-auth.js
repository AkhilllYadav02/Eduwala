const http = require('http');

// Helper to make HTTP requests
function makeRequest(method, path, data = null, token = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 4000,
            path,
            method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                resolve({
                    status: res.statusCode,
                    headers: res.headers,
                    body: body ? JSON.parse(body) : null
                });
            });
        });

        req.on('error', reject);

        if (data) {
            req.write(JSON.stringify(data));
        }

        req.end();
    });
}

async function runTests() {
    console.log('🧪 Testing EduWala Authentication System\n');
    console.log('='.repeat(60));

    // Test 1: Public endpoint (should work without auth)
    console.log('\n📌 Test 1: Public Course Endpoint (GET /course)');
    try {
        const result = await makeRequest('GET', '/course?publishedOnly=true');
        if (result.status === 200) {
            console.log('✅ PASS - Status:', result.status, '(Expected: 200)');
            console.log('   Returned', Array.isArray(result.body) ? result.body.length : 'N/A', 'courses');
        } else {
            console.log('❌ FAIL - Status:', result.status, '(Expected: 200)');
        }
    } catch (error) {
        console.log('❌ ERROR:', error.message);
    }

    // Test 2: Protected endpoint without auth (should fail with 401)
    console.log('\n📌 Test 2: Protected Analytics Endpoint (no auth)');
    try {
        const result = await makeRequest('GET', '/analytics/stats');
        if (result.status === 401) {
            console.log('✅ PASS - Status:', result.status, '(Expected: 401 Unauthorized)');
        } else {
            console.log('❌ FAIL - Status:', result.status, '(Expected: 401)');
        }
    } catch (error) {
        console.log('❌ ERROR:', error.message);
    }

    // Test 3: Public auth login endpoint
    console.log('\n📌 Test 3: Login Endpoint (POST /auth/login)');
    let token = null;
    try {
        const result = await makeRequest('POST', '/auth/login', {
            email: 'admin@eduwala.com',
            password: 'admin123'
        });

        if (result.status === 200 && result.body && result.body.access_token) {
            console.log('✅ PASS - Status:', result.status, '(Expected: 200)');
            console.log('   Received JWT token');
            console.log('   User:', result.body.user?.email, '- Role:', result.body.user?.role);
            token = result.body.access_token;
        } else {
            console.log('❌ FAIL - Status:', result.status, '(Expected: 200 with token)');
            if (result.body) console.log('   Response:', result.body);
        }
    } catch (error) {
        console.log('❌ ERROR:', error.message);
    }

    // Test 4: Protected endpoint with valid auth token
    if (token) {
        console.log('\n📌 Test 4: Protected Analytics Endpoint (with auth)');
        try {
            const result = await makeRequest('GET', '/analytics/stats', null, token);
            if (result.status === 200 || result.status === 403) {
                console.log(`✅ PASS - Status: ${result.status} (Expected: 200 if admin, 403 if not admin)`);
                if (result.status === 200) {
                    console.log('   User has admin access - analytics data returned');
                } else {
                    console.log('   User lacks admin role - forbidden');
                }
            } else {
                console.log('❌ FAIL - Status:', result.status, '(Expected: 200 or 403)');
            }
        } catch (error) {
            console.log('❌ ERROR:', error.message);
        }
    } else {
        console.log('\n⏭️  Test 4: SKIPPED (no token from login)');
    }

    // Test 5: Public newsletter subscribe endpoint
    console.log('\n📌 Test 5: Public Newsletter Subscribe Endpoint');
    try {
        const result = await makeRequest('POST', '/newsletter/subscribe', {
            email: 'test@example.com'
        });
        if (result.status === 200 || result.status === 201) {
            console.log('✅ PASS - Status:', result.status, '(Expected: 200/201)');
        } else {
            console.log('❌ FAIL - Status:', result.status, '(Expected: 200/201)');
        }
    } catch (error) {
        console.log('❌ ERROR:', error.message);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✨ Testing Complete\n');
}

runTests().catch(console.error);
