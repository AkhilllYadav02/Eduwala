const axios = require('axios');
const MC_BASE = 'https://cpaas.messagecentral.com';
const customerId = process.env.MC_CUSTOMER_ID;
const authToken = process.env.MC_AUTH_TOKEN;

async function testMC() {
  try {
    const response = await axios.post(
      `${MC_BASE}/verification/v2/verification/send`,
      {},
      {
        params: {
          countryCode: '91',
          customerId,
          flowType: 'SMS',
          mobileNumber: '8948890610',
          otpLength: 6,
        },
        headers: { authToken },
      }
    );
    console.log(JSON.stringify(response.data, null, 2));
  } catch (err) {
    console.error("ERROR from MC:");
    console.error(err.response ? JSON.stringify(err.response.data, null, 2) : err.message);
  }
}
testMC();
