import { llmConfig } from '../kernel/llm/llmConfig.js';
import { GroqClient } from '../adapters/llm/groq/GroqClient.js';
import { HFClient } from '../adapters/llm/huggingface/HFClient.js';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { createServer } from 'net';

// Initial setup
dotenv.config();

console.log('Unikernal v9.1 Doctor');
console.log('=====================\n');

let allPassed = true;

function pass(msg: string) {
    console.log(`✅ ${msg}`);
}

function fail(msg: string, hint?: string) {
    console.log(`❌ ${msg}`);
    if (hint) console.log(`   Hint: ${hint}`);
    allPassed = false;
}

function skip(msg: string) {
    console.log(`⚠️ ${msg}`);
}

// 1. Environment Checks
console.log('[System Checks]');
const nodeVersion = process.version;
if (parseInt(nodeVersion.slice(1).split('.')[0]) >= 18) {
    pass(`Node.js Version: ${nodeVersion}`);
} else {
    fail(`Node.js Version: ${nodeVersion}`, 'Update to Node.js 18+');
}

const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
    pass('.env file found');
} else {
    fail('.env file missing', 'Copy .env.example to .env');
}

// 2. Configuration & Keys
console.log('\n[Configuration Checks]');
if (process.env.GROQ_API_KEY) {
    pass('GROQ_API_KEY is set');
} else {
    fail('GROQ_API_KEY missing', 'Get a key from Groq Console');
}

if (process.env.ELEVENLABS_API_KEY) {
    pass('ELEVENLABS_API_KEY is set');
} else {
    fail('ELEVENLABS_API_KEY missing');
}
if (process.env.ELEVENLABS_VOICE_ID) {
    pass('ELEVENLABS_VOICE_ID is set');
} else {
    fail('ELEVENLABS_VOICE_ID missing');
}

// Check if HF is enabled and has key
if (llmConfig.huggingface.enabled) {
    if (process.env.HUGGINGFACE_API_KEY) {
        pass('HF_ENABLED and HUGGINGFACE_API_KEY is set');
    } else {
        fail('HF_ENABLED is true but HUGGINGFACE_API_KEY missing');
    }
} else {
    skip('HuggingFace is disabled (Optional)');
}

// 3. Port Availability
console.log('\n[Port Binding Checks]');
async function checkPort(port: number): Promise<boolean> {
    return new Promise((resolve) => {
        const server = createServer();
        server.once('error', (err: any) => {
            if (err.code === 'EADDRINUSE') {
                resolve(false);
            } else {
                resolve(true); // Other error, assume port might be tricky but not strictly taken? Or fail.
            }
        });
        server.once('listening', () => {
            server.close();
            resolve(true);
        });
        server.listen(port);
    });
}
const httpPort = parseInt(process.env.PORT || '3000');
const voicePort = httpPort + 1;

(async () => {
    // Check ports
    const portOk = await checkPort(httpPort);
    if (portOk) {
        pass(`Port ${httpPort} (HTTP) is free`);
    } else {
        fail(`Port ${httpPort} (HTTP) is in use`, 'Stop other instances or change PORT in .env');
    }

    const voicePortOk = await checkPort(voicePort);
    if (voicePortOk) {
        pass(`Port ${voicePort} (Voice) is free`);
    } else {
        fail(`Port ${voicePort} (Voice) is in use`);
    }

    // 4. Provider Connectivity
    console.log('\n[Provider Connectivity]');

    // Test Groq
    if (process.env.GROQ_API_KEY) {
        const groq = new GroqClient(process.env.GROQ_API_KEY);
        try {
            console.log('   Testing Groq...');
            await groq.chatCompletion({
                model: llmConfig.groq.chat_model,
                messages: [{ role: 'user', content: 'ping' }],
                maxTokens: 5
            });
            pass(`Groq Connected (Model: ${llmConfig.groq.chat_model})`);
        } catch (error: any) {
            fail(`Groq Connection Failed: ${error.message}`, 'Check API Key or Model ID');
        }
    }

    // Test HF
    if (llmConfig.huggingface.enabled && process.env.HUGGINGFACE_API_KEY) {
        const hf = new HFClient(process.env.HUGGINGFACE_API_KEY, llmConfig.huggingface.base_url);
        try {
            console.log('   Testing HuggingFace...');
            // Simple model for test
            await hf.generateText({
                model: 'gpt2',
                prompt: 'ping',
                maxTokens: 5
            });
            pass(`HuggingFace Connected (${llmConfig.huggingface.base_url})`);
        } catch (error: any) {
            fail(`HuggingFace Connection Failed: ${error.message}`, 'Check Base URL or API Key');
        }
    }

    // 5. Summary
    console.log('\n[Diagnostics Complete]');
    if (allPassed) {
        console.log('✅ System ready for startup.');
        process.exit(0);
    } else {
        console.log('❌ Issues detected. Please fix above errors.');
        process.exit(1);
    }
})();
