require('dotenv').config();
const axios = require('axios');

async function testMSG91() {
    const mobile = process.argv[2] || process.env.TEST_MOBILE_NUMBER;
    const authKey = process.env.SMS_SERVICE_API_KEY;
    const templateId = process.env.MSG91_TEMPLATE_ID || "template_id_here"; // MSG91 will likely reject this if it's invalid
    const message = "Your NC Techvastra verification code is 123456. It will expire in 10 minutes.";

    if (!mobile) {
        console.error('Please provide a mobile number: node test-msg91.js <mobile>');
        process.exit(1);
    }

    if (!authKey) {
        console.error('SMS_SERVICE_API_KEY is missing in .env');
        process.exit(1);
    }

    console.log(`Sending MSG91 API request for mobile: ${mobile}`);
    console.log(`Using Template ID: ${templateId}`);

    try {
        const response = await axios.post('https://control.msg91.com/api/v5/flow/', {
            "template_id": templateId,
            "short_url": "1",
            "recipients": [
                {
                    "mobiles": mobile.startsWith('+91') ? mobile.slice(1) : (mobile.startsWith('91') ? mobile : `91${mobile}`),
                    "var1": message
                }
            ]
        }, {
            headers: {
                'authkey': authKey,
                'Content-Type': 'application/json'
            }
        });

        console.log('\n✅ MSG91 API SUCCESS RESPONSE:');
        console.log(response.data);
    } catch (error) {
        console.error('\n❌ MSG91 API ERROR:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error(error.message);
        }
    }
}

testMSG91();
