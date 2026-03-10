require('dotenv').config();
const axios = require('axios');

const MC_BASE = 'https://cpaas.messagecentral.com';
const customerId = process.env.MC_CUSTOMER_ID;
const authToken = process.env.MC_AUTH_TOKEN;

console.log('--- MC Config ---');
console.log('Customer ID:', customerId ? 'SET' : 'MISSING');
console.log('Auth Token:', authToken ? 'SET (length: ' + authToken.length + ')' : 'MISSING');

async function testMC() {
    if (!customerId || !authToken) {
        console.error('Error: Credentials missing in .env');
        return;
    }

    const variations = [
        {
            name: 'Params + Headers',
            config: {
                params: { countryCode: '91', customerId, flowType: 'SMS', mobileNumber: '9123456789', otpLength: 6 },
                headers: { authToken }
            }
        },
        {
            name: 'Body + Headers (Authorization)',
            config: {
                headers: { 'Authorization': authToken, 'Content-Type': 'application/json' },
                data: { countryCode: '91', customerId, flowType: 'SMS', mobileNumber: '9123456789', otpLength: 6 }
            }
        },
        {
            name: 'Body + Headers (authToken)',
            config: {
                headers: { 'authToken': authToken, 'Content-Type': 'application/json' },
                data: { countryCode: '91', customerId, flowType: 'SMS', mobileNumber: '9123456789', otpLength: 6 }
            }
        },
        {
            name: 'Params + Headers (Authorization)',
            config: {
                headers: { 'Authorization': authToken },
                params: { countryCode: '91', customerId, flowType: 'SMS', mobileNumber: '9123456789', otpLength: 6 }
            }
        }
    ];

    for (const variant of variations) {
        try {
            console.log(`\n--- Testing Variation: ${variant.name} ---`);
            const response = await axios({
                method: 'post',
                url: `${MC_BASE}/verification/v2/verification/send`,
                ...variant.config
            });
            console.log('SUCCESS:');
            console.log(JSON.stringify(response.data, null, 2));
            break;
        } catch (err) {
            console.error(`FAILED: ${variant.name}`);
            if (err.response) {
                console.error('Status:', err.response.status, err.response.statusText);
                console.error('Data:', JSON.stringify(err.response.data, null, 2));
            } else {
                console.error('Message:', err.message);
            }
        }
    }
}

testMC();
