/**
 * HTTP Server - Text-based API endpoints
 */

import express from 'express';
import cors from 'cors';
import { llmGenerate } from '../kernel/llmRouter.js';
import { SupportAgent } from '../kernel/agents/SupportAgent.js';
import { CodeAgent } from '../kernel/agents/CodeAgent.js';
import { routingKernel } from '../kernel/routing/routingKernel.js';
import { meshForwarder } from '../kernel/mesh/forwarder.js';
import { nodeIdentity } from '../kernel/mesh/nodeIdentity.js';
import { logInfo, logError } from '../telemetry/ConsoleTelemetry.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        version: '9.1.0',
        service: 'unikernal-v9.1',
        nodeId: nodeIdentity.id,
        role: nodeIdentity.role,
    });
});

// Text chat endpoint
app.post('/api/ask', async (req, res) => {
    try {
        const { task, message, systemPrompt } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'message is required' });
        }

        const validTasks = ['chat', 'code', 'fallback'];
        const selectedTask = validTasks.includes(task) ? task : 'chat';

        logInfo(`Received /api/ask request: task=${selectedTask}`);

        const reply = await llmGenerate({
            task: selectedTask,
            userPrompt: message,
            systemPrompt,
        });

        res.json({ reply });
    } catch (error: any) {
        logError('Error in /api/ask:', error.message);

        // Standardized Error Response
        const responseError = {
            error: error.message,
            provider: 'unknown',
            code: 'unknown',
            suggestion: 'Check server logs for details.'
        };

        const msg = error.message || '';

        if (msg.includes('Groq')) {
            responseError.provider = 'groq';
        } else if (msg.includes('HuggingFace')) {
            responseError.provider = 'huggingface';
        } else if (msg.includes('ElevenLabs')) {
            responseError.provider = 'elevenlabs';
        }

        if (msg.includes('decommissioned')) {
            responseError.code = 'model_decommissioned';
            responseError.suggestion = 'Update GROQ_MODEL_* in .env or config/llm.runtime.json to a supported model.';
        } else if (msg.includes('401') || msg.toLowerCase().includes('auth') || msg.toLowerCase().includes('key')) {
            responseError.code = 'auth';
            responseError.suggestion = 'Verify API key in .env config associated with the provider.';
        } else if (msg.includes('429')) {
            responseError.code = 'rate_limit';
            responseError.suggestion = 'Rate limit exceeded. Try again later.';
        } else if (msg.includes('410') || msg.includes('api-inference.huggingface.co')) {
            responseError.code = 'endpoint_deprecated';
            responseError.suggestion = 'Update HF_BASE_URL to https://router.huggingface.co/hf-inference/models or disable HF.';
        } else if (msg.toLowerCase().includes('network') || msg.toLowerCase().includes('fetch')) {
            responseError.code = 'network';
            responseError.suggestion = 'Check internet connection or DNS.';
        }

        res.status(500).json(responseError);
    }
});

// Mesh Route Endpoint (New in v9.1)
app.post('/api/route', async (req, res) => {
    try {
        const envelope = req.body;

        if (!envelope || !envelope.udl) {
            return res.status(400).json({ error: 'Invalid envelope' });
        }

        const targetNodeId = envelope.udl.target.nodeId;

        // If target is another node, forward it
        if (targetNodeId && targetNodeId !== nodeIdentity.id) {
            const response = await meshForwarder.forward(targetNodeId, envelope);
            return res.json(response);
        }

        // Otherwise, process locally
        const result = await routingKernel.route(envelope);
        res.json(result);

    } catch (error: any) {
        logError('Error in /api/route:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Agent-based chat endpoint
app.post('/api/agent/support', async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'message is required' });
        }

        const agent = new SupportAgent();
        const udlMessage = {
            id: 'http-request',
            type: 'call' as const,
            origin: { adapter: 'http' },
            target: { adapter: 'agent:support' },
            payload: { message },
            meta: { createdAt: new Date().toISOString() },
        };

        const response = await agent.handle(udlMessage);
        res.json(response.payload);
    } catch (error: any) {
        logError('Error in /api/agent/support:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Code agent endpoint
app.post('/api/agent/code', async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'message is required' });
        }

        const agent = new CodeAgent();
        const udlMessage = {
            id: 'http-request',
            type: 'call' as const,
            origin: { adapter: 'http' },
            target: { adapter: 'agent:code' },
            payload: { message },
            meta: { createdAt: new Date().toISOString() },
        };

        const response = await agent.handle(udlMessage);
        res.json(response.payload);
    } catch (error: any) {
        logError('Error in /api/agent/code:', error.message);
        res.status(500).json({ error: error.message });
    }
});

export function startHttpServer(port: number = 3000): void {
    app.listen(port, () => {
        logInfo(`HTTP Server listening on port ${port}`);
        logInfo(`Node ID: ${nodeIdentity.id}`);
        logInfo(`Health check: http://localhost:${port}/health`);
        logInfo(`Chat API: POST http://localhost:${port}/api/ask`);
        logInfo(`Mesh API: POST http://localhost:${port}/api/route`);
    });
}

export { app };
