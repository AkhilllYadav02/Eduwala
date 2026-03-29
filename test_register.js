const axios = require('axios');

async function testRegister() {
    try {
        const response = await axios.post('http://localhost:4000/auth/register', {
            name: "Test Institution",
            email: "test_inst_" + Date.now() + "@test.com",
            password: "password123",
            role: "INSTITUTION"
        });
        console.log('SUCCESS:', response.data);
    } catch (error) {
        console.log('ERROR:', error.response?.status, error.response?.data);
    }
}

testRegister();
