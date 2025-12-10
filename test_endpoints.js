const BASE_URL = 'https://gdsd-project-group-3.onrender.com';
async function testEndpoint(url, body, method = 'POST') {
    console.log(`Testing ${method} ${url} with body ${JSON.stringify(body)}`);
    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        const text = await response.text();
        console.log(`Status: ${response.status}`);
        console.log(`Response: ${text.substring(0, 200)}...`);
    } catch (e) {
        console.log(`Error: ${e.message}`);
    }
    console.log('---');
}
(async () => {
    await testEndpoint(`${BASE_URL}/events/join`, { event_id: 1, user_id: 1 });
    await testEndpoint(`${BASE_URL}/events/1/join`, { user_id: 1 });
    await testEndpoint(`${BASE_URL}/events/1/join`, { user_id: 1, event_id: 1 });
})();
