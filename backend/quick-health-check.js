const axios = require('axios');

const BASE_URL = 'http://127.0.0.1:4000';

async function runHealthCheck() {
    console.log('🔍 [HEALTH CHECK] Starting API verification...');
    
    const endpoints = [
        { name: 'Public Courses', url: '/course' },
        { name: 'Featured Courses', url: '/course?publishedOnly=true&isFeatured=true' },
        { name: 'Public Stats', url: '/analytics/public-stats' },
        { name: 'Settings', url: '/settings' },
        { name: 'Categories', url: '/categories' },
    ];

    for (const ep of endpoints) {
        try {
            console.log(`📡 [${ep.name}] Testing GET ${ep.url}...`);
            const start = Date.now();
            const response = await axios.get(`${BASE_URL}${ep.url}`);
            const duration = Date.now() - start;
            
            if (response.status === 200) {
                console.log(`✅ [${ep.name}] Success! (${duration}ms) - Items received: ${Array.isArray(response.data) ? response.data.length : 'N/A'}`);
            } else {
                console.error(`❌ [${ep.name}] Failed with status ${response.status}`);
            }
        } catch (error) {
            console.error(`❌ [${ep.name}] Error: ${error.message} (Status: ${error.response?.status})`);
        }
    }

    console.log('\n🚀 [HEALTH CHECK] Finished API verification.');
}

runHealthCheck();
