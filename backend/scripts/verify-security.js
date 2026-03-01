const API_URL = 'http://localhost:4000/api';

async function verifySecurity() {
    console.log('Starting Security Verification...');

    // 1. Test Insecure Registration
    console.log('\n[TEST 1] Testing Registration with Role Escalation...');
    const email = `hacker_${Date.now()}@test.com`;
    const password = 'password123';

    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email,
                password,
                name: 'Hacker',
                role: 'ADMIN' // Attempting to register as ADMIN
            })
        });

        const data = await res.json();

        if (data.role === 'STUDENT') {
            console.log('✅ PASSED: Registration ignored ADMIN role. User created as STUDENT.');
        } else if (data.role === 'ADMIN') {
            console.error('❌ FAILED: Registration allowed creation of ADMIN user!');
        } else {
            // If role is not returned, login to check
            console.log('⚠ Role not returned in register response. Logging in to check...');
            const loginRes = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const loginData = await loginRes.json();
            if (loginData.user.role === 'STUDENT') {
                console.log('✅ PASSED: Login confirmed user is STUDENT.');
            } else {
                console.error(`❌ FAILED: User role is ${loginData.user.role}`);
            }
        }

        // Login to get token
        const loginRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const loginData = await loginRes.json();
        const token = loginData.access_token;
        const myId = loginData.user.id;

        // 2. Test IDOR / Updating Other User
        console.log('\n[TEST 2] Testing Profile Update (IDOR Protection)...');
        // Let's try to update a random UUID
        const randomId = '123e4567-e89b-12d3-a456-426614174000';

        const updateRes = await fetch(`${API_URL}/users/${randomId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ name: 'Hacked Name' })
        });

        if (updateRes.status === 403 || updateRes.status === 401) {
            console.log(`✅ PASSED: Server rejected update on different user ID (Status: ${updateRes.status}).`);
        } else {
            console.error(`❌ FAILED: Server allowed update on different user ID (Status: ${updateRes.status}).`);
        }

        // 3. Test Privilege Escalation via Update
        console.log('\n[TEST 3] Testing Role Update on Self...');
        const roleUpdateRes = await fetch(`${API_URL}/users/${myId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ role: 'ADMIN' }) // Attempting to escalate
        });

        // The controller uses UpdateUserDto which strips 'role' or ignores it. 
        // If it ignores it, the update might succeed but role won't change.
        // If it strictly validates, it might fail? No, DTO usually ignores extra fields if whitelist is on.
        // But we didn't enable validation pipe global whitelist in this change (it might be already on).
        // Let's check if role changed.

        // Re-login or check profile
        const profileRes = await fetch(`${API_URL}/users/${myId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const profileData = await profileRes.json();

        if (profileData.role === 'STUDENT') {
            console.log('✅ PASSED: Self-update ignored role change attempt.');
        } else {
            console.error('❌ FAILED: User successfully changed their role to ADMIN!');
        }

    } catch (error) {
        console.error('Error running verification:', error);
    }
}

verifySecurity();
