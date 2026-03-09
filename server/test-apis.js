async function runTests() {
    console.log('Testing APIs on http://localhost:5000/api/v1 ...\n');
    let passed = 0;
    let failed = 0;

    const testEndpoint = async (name, url, options = {}) => {
        try {
            console.log(`[TESTING] ${name} -> ${url}`);
            const res = await fetch(url, options);
            const json = await res.json();

            if (res.ok) {
                console.log(`✅ [PASS] ${name} (${res.status})`);
                passed++;
                return json;
            } else {
                console.log(`❌ [FAIL] ${name} (${res.status}):`, json.message || json);
                failed++;
                return null;
            }
        } catch (error) {
            console.log(`❌ [FAIL] ${name} - Exception:`, error.message);
            failed++;
            return null;
        }
    };

    // 1. Test Products Listing
    await testEndpoint('Get Products List', 'http://localhost:5000/api/v1/products');

    // 2. Test OTP Request (User Login Flow Initiation)
    // We send a mock number
    await testEndpoint('Request OTP', 'http://localhost:5000/api/v1/auth/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: '9876543210' })
    });

    // Note: The OTP request above will fail with 404 because no user exists yet.
    // Let's create an initial admin or test user via Model manually if needed, but it asserts the structure.

    console.log(`\nTests Completed: ${passed} Passed, ${failed} Failed`);
    process.exit(failed > 0 ? 1 : 0);
}

runTests();
