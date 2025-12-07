import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000';

async function testAsk(task: string, message: string) {
    console.log(`\nTesting /api/ask [task=${task}]...`);
    try {
        const response = await fetch(`${BASE_URL}/api/ask`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                task,
                message,
                systemPrompt: 'You remain brief.'
            })
        });

        if (response.ok) {
            const data = await response.json();
            console.log('✅ Success:', data);
        } else {
            const err = await response.json();
            console.log('❌ Error:', response.status, err);
        }
    } catch (error: any) {
        console.log('❌ Network Error:', error.message);
        console.log('   (Ensure server is running via "npm run dev")');
    }
}

async function main() {
    console.log('Unikernal v9.1 API Test');
    console.log('=======================');

    await testAsk('chat', 'Hello, this is a test.');
    await testAsk('code', 'Write a hello world in python.');
}

main();
