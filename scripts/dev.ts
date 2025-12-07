/**
 * Unikernal v9.1 - Development Server
 */

import dotenv from 'dotenv';
import { startHttpServer } from '../api/httpServer.js';
import { startVoiceServer } from '../api/voiceServer.js';
import { toolRegistry } from '../kernel/registry/toolRegistry.js';
import { adapterRegistry } from '../kernel/registry/adapterRegistry.js';
import { flowEngine } from '../kernel/routing/flowEngine.js';
import { nodeRegistry } from '../kernel/mesh/nodeRegistry.js';
import { hotReloader } from '../kernel/runtime/hotReload.js';
import { initializeGroq } from '../adapters/llm/groq/GroqLLMAdapter.js';
import { initializeHF } from '../adapters/llm/huggingface/HFLLMAdapter.js';
import { llmConfig } from '../kernel/llm/llmConfig.js';
import { initializeElevenLabs } from '../adapters/voice/elevenlabs/ElevenLabsClient.js';
import { nodeAdapter } from '../adapters/language/node/NodeRunner.js';
import { pythonAdapter } from '../adapters/language/python/PythonRunner.js';
import { shellAdapter } from '../adapters/language/shell/ShellRunner.js';
import { httpAdapter } from '../adapters/io/http/HttpAdapter.js';
import { parse } from 'yaml';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { logInfo, logError } from '../telemetry/ConsoleTelemetry.js';

// Load environment variables
dotenv.config();

async function main() {
    logInfo('Starting Unikernal v9.1 - FreeStack Polyglot Edition...');

    // 1. Initialize Adapters
    logInfo('Initializing adapters...');

    if (process.env.GROQ_API_KEY) {
        initializeGroq(process.env.GROQ_API_KEY);
        logInfo('Groq adapter initialized');
    } else {
        logError('GROQ_API_KEY not found in .env');
    }

    if (llmConfig.huggingface.enabled && process.env.HUGGINGFACE_API_KEY) {
        initializeHF(process.env.HUGGINGFACE_API_KEY, llmConfig.huggingface.base_url);
        logInfo(`HuggingFace adapter initialized (Base URL: ${llmConfig.huggingface.base_url})`);
    } else {
        if (!process.env.HUGGINGFACE_API_KEY) {
            logInfo('HuggingFace skipped (HUGGINGFACE_API_KEY missing)');
        } else {
            logInfo('HuggingFace skipped (Disabled in config)');
        }
    }

    if (process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_VOICE_ID) {
        initializeElevenLabs(process.env.ELEVENLABS_API_KEY, process.env.ELEVENLABS_VOICE_ID);
        logInfo('ElevenLabs adapter initialized');
    } else {
        logError('ELEVENLABS credentials not found in .env');
    }

    // Register core adapters
    adapterRegistry.registerAdapter('language:node', nodeAdapter);
    adapterRegistry.registerAdapter('language:python', pythonAdapter);
    adapterRegistry.registerAdapter('language:shell', shellAdapter);
    adapterRegistry.registerAdapter('io:http', httpAdapter);

    // 2. Load Tools
    logInfo('Loading tools...');
    try {
        const toolsConfig = readFileSync(join(process.cwd(), 'config', 'tools.yaml'), 'utf-8');
        const parsedTools = parse(toolsConfig);

        if (parsedTools.tools && Array.isArray(parsedTools.tools)) {
            for (const tool of parsedTools.tools) {
                toolRegistry.registerTool(tool);
                logInfo(`Registered tool: ${tool.id}`);
            }
        }
    } catch (error: any) {
        logError('Failed to load tools:', error.message);
    }

    // 3. Load Flows
    logInfo('Loading flows...');
    try {
        const flowsDir = join(process.cwd(), 'config', 'flows');
        const flowFiles = readdirSync(flowsDir).filter(f => f.endsWith('.yaml'));

        for (const file of flowFiles) {
            flowEngine.loadFlow(join(flowsDir, file));
            logInfo(`Loaded flow: ${file}`);
        }
    } catch (error: any) {
        logError('Failed to load flows:', error.message);
    }

    // 4. Initialize Mesh
    logInfo('Initializing mesh...');
    nodeRegistry.loadNodes();

    // 5. Start Hot Reloader
    hotReloader.start();

    // 6. Start Servers
    const httpPort = parseInt(process.env.PORT || '3000');
    const voicePort = httpPort + 1;

    startHttpServer(httpPort);
    startVoiceServer(voicePort);

    logInfo('Unikernal v9.1 is ready!');
}

main().catch(error => {
    logError('Fatal error during startup:', error);
    process.exit(1);
});
