const { PrismaClient, Role } = require('@prisma/client');
const axios = require('axios');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();
const API_URL = process.env.API_URL || 'http://localhost:4000';

const testData = {
  SUPER_ADMIN: { email: 'superadmin@eduwala.com', password: 'admin274401' },
  ADMIN: { email: 'admin@eduwala.com', password: 'admin274401' },
  ACADEMIC_ADMIN: { email: 'academic@eduwala.com', password: 'admin274401' },
  MARKETING_MANAGER: { email: 'marketing@eduwala.com', password: 'admin274401' },
  SALES_TEAM: { email: 'sales@eduwala.com', password: 'admin274401' },
  SUPPORT_TEAM: { email: 'support@eduwala.com', password: 'admin274401' },
  STUDENT: { email: 'student@eduwala.com', password: 'admin274401' },
};

async function testUserTypesFlow() {
  console.log('\n═══════════════════════════════════════════════════');
  console.log('🧪 USER TYPES & PERMISSIONS TEST');
  console.log('═══════════════════════════════════════════════════\n');

  try {
    // 1. Verify users exist with correct roles
    console.log('✅ STEP 1: Verify users in database');
    console.log('─────────────────────────────────────\n');

    for (const [role, creds] of Object.entries(testData)) {
      const user = await prisma.user.findUnique({
        where: { email: creds.email },
      });
      if (user) {
        console.log(`✓ ${role.padEnd(20)} | Email: ${user.email.padEnd(30)} | Role: ${user.role}`);
      } else {
        console.log(`✗ ${role.padEnd(20)} | NOT FOUND`);
      }
    }

    // 2. Test login flow for each role
    console.log('\n✅ STEP 2: Test login and permission retrieval');
    console.log('─────────────────────────────────────────────\n');

    for (const [role, creds] of Object.entries(testData)) {
      try {
        console.log(`\n📝 Testing ${role}...`);
        
        // Login
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
          email: creds.email,
          password: creds.password,
        });

        if (loginRes.data.requiresTwoFactor) {
          console.log(`  ⚠️  2FA Required - Skipping full test for this user`);
          continue;
        }

        const token = loginRes.data.access_token;
        const userData = loginRes.data.user;

        console.log(`  ✓ Login successful`);
        console.log(`  ✓ User ID: ${userData.id}`);
        console.log(`  ✓ Role: ${userData.role}`);
        console.log(`  ✓ Permissions count: ${userData.permissions?.length || 0}`);

        // Test /auth/me endpoint
        const meRes = await axios.get(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log(`  ✓ /auth/me endpoint:`);
        console.log(`    - Role: ${meRes.data.role}`);
        console.log(`    - Permissions: ${meRes.data.permissions?.length || 0}`);
        
        if (meRes.data.permissions && meRes.data.permissions.length > 0) {
          console.log(`    - Sample permissions: ${meRes.data.permissions.slice(0, 3).join(', ')}`);
        }

        // Test role-based endpoint
        if (role !== 'STUDENT') {
          try {
            const statsRes = await axios.get(`${API_URL}/admin/stats`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            console.log(`  ✓ Admin endpoint accessible`);
          } catch (err) {
            if (err.response?.status === 403) {
              console.log(`  ✗ Admin endpoint forbidden (expected for non-admin roles)`);
            }
          }
        }

        // Test integrations endpoint (Super Admin only)
        if (role === 'SUPER_ADMIN') {
          try {
            const intRes = await axios.get(`${API_URL}/admin/integrations`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            console.log(`  ✓ Integrations endpoint accessible: ${intRes.data.length} integrations`);
          } catch (err) {
            console.log(`  ✗ Integrations endpoint failed: ${err.response?.status}`);
          }
        }

        // Test audit logs endpoint
        try {
          const auditRes = await axios.get(`${API_URL}/audit/logs?limit=5`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          console.log(`  ✓ Audit logs accessible: ${auditRes.data.data?.length || 0} logs`);
        } catch (err) {
          if (err.response?.status === 403) {
            console.log(`  ✗ Audit logs forbidden (expected for non-admin roles)`);
          }
        }

      } catch (error) {
        console.error(`  ✗ Error testing ${role}:`, error.response?.data?.message || error.message);
      }
    }

    // 3. Verify Role Permissions Matrix
    console.log('\n✅ STEP 3: Verify Role Permissions Matrix');
    console.log('─────────────────────────────────────────\n');

    const rolePermsRes = await axios.get(`${API_URL}/admin/roles`);
    const roles = rolePermsRes.data.roles || [];
    
    for (const roleData of roles) {
      console.log(`\n${roleData.role}`);
      console.log(`  Permissions: ${roleData.permissions.length}`);
      if (roleData.permissions.length > 0) {
        console.log(`  Sample: ${roleData.permissions.slice(0, 3).join(', ')}`);
      }
    }

    // 4. Test permission guards
    console.log('\n✅ STEP 4: Test Permission Guards');
    console.log('──────────────────────────────────\n');

    // Test with STUDENT (should fail on admin endpoints)
    const studentRes = await axios.post(`${API_URL}/auth/login`, {
      email: testData.STUDENT.email,
      password: testData.STUDENT.password,
    });

    const studentToken = studentRes.data.access_token;
    
    try {
      await axios.get(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      console.log('✗ STUDENT accessed admin users (should have been blocked)');
    } catch (err) {
      if (err.response?.status === 403 || err.response?.status === 401) {
        console.log('✓ STUDENT blocked from admin users endpoint (correct)');
      }
    }

    // Test with ACADEMIC_ADMIN on course management
    const academicRes = await axios.post(`${API_URL}/auth/login`, {
      email: testData.ACADEMIC_ADMIN.email,
      password: testData.ACADEMIC_ADMIN.password,
    });

    const academicToken = academicRes.data.access_token;
    
    try {
      const coursesRes = await axios.get(`${API_URL}/course?publishedOnly=false`, {
        headers: { Authorization: `Bearer ${academicToken}` },
      });
      console.log(`✓ ACADEMIC_ADMIN can access courses: ${coursesRes.data?.length || 0} courses`);
    } catch (err) {
      console.log(`✗ ACADEMIC_ADMIN course access failed: ${err.response?.status}`);
    }

    console.log('\n═══════════════════════════════════════════════════');
    console.log('✅ USER TYPES & PERMISSIONS TEST COMPLETE');
    console.log('═══════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testUserTypesFlow();
