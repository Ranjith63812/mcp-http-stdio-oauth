const axios = require('axios');
const assert = require('assert');

const BASE_URL = 'http://localhost:3000';

async function runTests() {
    console.log('Running basic API tests...');

    // Check if server is reachable
    try {
        // We expect this to likely 404 or redirect, but if connection refused, it fails.
        await axios.get(`${BASE_URL}/sse`);
        console.log('SSE endpoint reachable (might need auth/headers).');
    } catch (error) {
        if (error.code === 'ECONNREFUSED') {
            console.error('Connection refused. Server might not be running.');
        } else {
            console.log(`Server responded with: ${error.response ? error.response.status : error.message}`);
        }
    }
}

if (require.main === module) {
    runTests();
}

module.exports = { runTests };
