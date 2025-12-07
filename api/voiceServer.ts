/**
 * Voice Server - Audio-based API endpoints
 */

import express from 'express';
import cors from 'cors';
import { voiceChatTurn } from '../kernel/agents/VoiceAgent.js';
import { logInfo, logError } from '../telemetry/ConsoleTelemetry.js';

const app = express();

// Middleware - Order matters! More specific parsers first, then raw for audio
app.use(cors());
app.use(express.json()); // Parse application/json
app.use(express.text({ type: 'text/*' })); // Parse text/plain, text/html, etc.
app.use(express.urlencoded({ extended: true })); // Parse application/x-www-form-urlencoded
app.use(express.raw({ type: 'audio/*', limit: '10mb' })); // Parse audio/* for voice chat

// Voice chat endpoint
app.post('/api/voice/chat', async (req, res) => {
    try {
        if (!Buffer.isBuffer(req.body)) {
            return res.status(400).json({ error: 'Audio data required' });
        }

        logInfo('Received /api/voice/chat request');

        const { userText, replyText, replyAudio } = await voiceChatTurn(req.body);

        // Set response headers for audio
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('X-User-Text', encodeURIComponent(userText));
        res.setHeader('X-Reply-Text', encodeURIComponent(replyText));

        res.send(replyAudio);
    } catch (error: any) {
        logError('Error in /api/voice/chat:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Voice TTS-only endpoint
app.post('/api/voice/tts', async (req, res) => {
    try {
        let text: string | undefined;

        // Handle multiple content types
        if (req.is('application/json')) {
            text = req.body?.text;
        } else if (req.is('text/*')) {
            // Plain text body
            text = typeof req.body === 'string' ? req.body : req.body?.toString();
        } else if (req.is('application/x-www-form-urlencoded')) {
            text = (req.body as any)?.text;
        } else {
            // Fallback: try to extract text from body
            text = req.body?.text || (typeof req.body === 'string' ? req.body : undefined);
        }

        if (!text || !text.trim()) {
            return res.status(400).json({
                error: 'text is required',
                hint: 'Send JSON {"text":"..."} or plain text body',
                receivedContentType: req.get('content-type')
            });
        }

        const textPreview = text.length > 40 ? text.substring(0, 40) + '...' : text;
        logInfo(`TTS request: "${textPreview}"`);

        const { elevenTTS } = await import('../adapters/voice/elevenlabs/ElevenLabsClient.js');
        const audio = await elevenTTS(text);

        res.setHeader('Content-Type', 'audio/mpeg');
        res.send(audio);
    } catch (error: any) {
        logError('Error in /api/voice/tts:', error.message);

        // Standardized error response
        const responseError = {
            error: error.message,
            provider: 'elevenlabs',
            code: 'unknown'
        };

        const msg = error.message || '';
        if (msg.includes('401') || msg.toLowerCase().includes('auth') || msg.toLowerCase().includes('key')) {
            responseError.code = 'auth';
        } else if (msg.includes('429')) {
            responseError.code = 'rate_limit';
        } else if (msg.toLowerCase().includes('network') || msg.toLowerCase().includes('fetch')) {
            responseError.code = 'network';
        }

        res.status(500).json(responseError);
    }
});

export function startVoiceServer(port: number = 3001): void {
    app.listen(port, () => {
        logInfo(`Voice Server listening on port ${port}`);
        logInfo(`Voice chat: POST http://localhost:${port}/api/voice/chat`);
        logInfo(`TTS only: POST http://localhost:${port}/api/voice/tts`);
    });
}

export { app as voiceApp };
