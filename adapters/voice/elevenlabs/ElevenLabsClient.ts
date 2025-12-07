/**
 * ElevenLabs Client - TTS and STT
 */

import fetch from 'node-fetch';
import FormData from 'form-data';

export class ElevenLabsClient {
    private apiKey: string;
    private voiceId: string;
    private baseUrl = 'https://api.elevenlabs.io/v1';

    constructor(apiKey: string, voiceId: string) {
        this.apiKey = apiKey;
        this.voiceId = voiceId;
    }

    /**
     * Text-to-Speech
     */
    async textToSpeech(text: string): Promise<Buffer> {
        const url = `${this.baseUrl}/text-to-speech/${this.voiceId}`;

        // Use configurable model ID from env or default to newer model
        const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_turbo_v2';

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Accept': 'audio/mpeg',
                'Content-Type': 'application/json',
                'xi-api-key': this.apiKey,
            },
            body: JSON.stringify({
                text,
                model_id: modelId,
                voice_settings: {
                    stability: 0.5,
                    similarity_boost: 0.5,
                },
            }),
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`ElevenLabs TTS error: ${response.status} - ${error}`);
        }

        const arrayBuffer = await response.arrayBuffer();
        return Buffer.from(arrayBuffer);
    }

    /**
     * Speech-to-Text (using ElevenLabs transcription if available)
     * Note: ElevenLabs primarily focuses on TTS. For STT, you might need to use
     * another service like OpenAI Whisper or AssemblyAI. This is a placeholder.
     */
    async speechToText(audioBuffer: Buffer): Promise<string> {
        // ElevenLabs doesn't have a direct STT API yet
        // This is a placeholder - in production, you'd use Whisper API or similar
        throw new Error('STT not yet implemented. Consider using OpenAI Whisper or AssemblyAI.');
    }
}

// Convenience exports
let elevenLabsClient: ElevenLabsClient | null = null;

export function initializeElevenLabs(apiKey: string, voiceId: string): void {
    elevenLabsClient = new ElevenLabsClient(apiKey, voiceId);
}

export async function elevenTTS(text: string): Promise<Buffer> {
    if (!elevenLabsClient) {
        throw new Error('ElevenLabs client not initialized');
    }
    return await elevenLabsClient.textToSpeech(text);
}

export async function elevenSTT(audioBuffer: Buffer): Promise<string> {
    if (!elevenLabsClient) {
        throw new Error('ElevenLabs client not initialized');
    }
    return await elevenLabsClient.speechToText(audioBuffer);
}
