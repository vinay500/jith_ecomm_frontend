require('dotenv').config();
const smsService = require('./services/smsService');

async function testSMS() {
    console.log('Testing SMS delivery via:', process.env.SMS_PROVIDER || 'mock');
    console.log('API Key configured:', !!process.env.SMS_SERVICE_API_KEY);

    // Provide a test mobile number here or via command line arg
    const mobileNumber = process.argv[2] || process.env.TEST_MOBILE_NUMBER;

    if (!mobileNumber) {
        console.error('Please provide a mobile number: node test-sms.js <mobile>');
        process.exit(1);
    }

    console.log(`Sending test OTP to ${mobileNumber}...`);

    try {
        await smsService.sendOTP(mobileNumber, '123456');
        console.log('SMS dispatch queued.');

        // Wait briefly for the setImmediate inside the service to process
        setTimeout(() => {
            console.log('Test completed.');
            process.exit(0);
        }, 2000);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

testSMS();
