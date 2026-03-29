const axios = require('axios');

async function testRegister() {
    try {
        const email = "test_inst_" + Date.now() + "@test.com";
        console.log(`Testing registration with email: ${email}`);
        const response = await axios.post('http://localhost:4000/auth/register', {
            name: "Test Institution",
            email: email,
            password: "password123",
            role: "INSTITUTION"
        });
        console.log('SUCCESS:', response.data);
    } catch (error) {
        if (error.response) {
            console.log('ERROR STATUS:', error.response.status);
            console.log('ERROR MESSAGE:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.log('REQUEST ERROR:', error.message);
        }
    }
}

testRegister();
