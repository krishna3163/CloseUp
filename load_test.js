const axios = require('axios');

const API_URL = 'http://localhost:5000/api';
const CONCURRENT_USERS = 1000;

async function simulateUser(i) {
    const email = `test_user_${i}_${Date.now()}@example.com`;
    const password = 'Password123';
    
    try {
        // 1. Signup
        const signupStart = Date.now();
        const signupRes = await axios.post(`${API_URL}/auth/signup`, {
            name: `User ${i}`,
            email,
            password,
            age: 25,
            gender: 'female'
        });
        const signupEnd = Date.now();

        const token = signupRes.data.token;
        const authHeader = { headers: { Authorization: `Bearer ${token}` } };

        // 2. Get Profile
        const profileStart = Date.now();
        await axios.get(`${API_URL}/users/me`, authHeader);
        const profileEnd = Date.now();

        // 3. Get Nearby
        const nearbyStart = Date.now();
        await axios.get(`${API_URL}/users/nearby`, authHeader);
        const nearbyEnd = Date.now();

        return {
            success: true,
            signupTime: signupEnd - signupStart,
            profileTime: profileEnd - profileStart,
            nearbyTime: nearbyEnd - nearbyStart
        };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

async function runLoadTest() {
    console.log(`🚀 Starting load test with ${CONCURRENT_USERS} concurrent users...`);
    const startTime = Date.now();

    const tasks = [];
    for (let i = 0; i < CONCURRENT_USERS; i++) {
        tasks.push(simulateUser(i));
    }

    const results = await Promise.all(tasks);
    const endTime = Date.now();

    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    const avgSignup = successful.reduce((acc, r) => acc + r.signupTime, 0) / successful.length;
    const avgProfile = successful.reduce((acc, r) => acc + r.profileTime, 0) / successful.length;
    const avgNearby = successful.reduce((acc, r) => acc + r.nearbyTime, 0) / successful.length;

    console.log(`\n📊 --- Load Test Results ---`);
    console.log(`Total Time: ${(endTime - startTime) / 1000}s`);
    console.log(`Successful Users: ${successful.length}`);
    console.log(`Failed Users: ${failed.length}`);
    console.log(`Avg Signup Time: ${avgSignup.toFixed(2)}ms`);
    console.log(`Avg Profile Fetch: ${avgProfile.toFixed(2)}ms`);
    console.log(`Avg Nearby Fetch: ${avgNearby.toFixed(2)}ms`);
    
    if (failed.length > 0) {
        console.log(`Sample Error: ${failed[0].error}`);
    }
}

runLoadTest();
