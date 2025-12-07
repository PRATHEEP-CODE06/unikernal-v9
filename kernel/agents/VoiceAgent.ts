/**
 * Voice Agent - Voice interaction using STT → LLM → TTS
 */

import { BaseAgent } from './BaseAgent.js';
import { UDLMessage } from '../../core/udl/udl.types.js';
import { UDLCodec } from '../../core/udl/udl.codec.js';
import { elevenTTS, elevenSTT } from '../../adapters/voice/elevenlabs/ElevenLabsClient.js';
import { llmGenerate } from '../llmRouter.js';

export class VoiceAgent extends BaseAgent {
    constructor() {
        super(
            'voice-agent',
            'Voice Agent',
            'Handles voice interactions using STT, LLM, and TTS'
        );
    }

    async handle(udl: UDLMessage, context?: any): Promise<UDLMessage> {
        // Not used for direct UDL handling
        // Use voiceChatTurn() instead
        return UDLCodec.createResponse(udl, null, 'Use voiceChatTurn() for voice interactions');
    }

    /**
     * Process a voice chat turn
     */
    async voiceChatTurn(audioBuffer: Buffer): Promise<{
        userText: string;
        replyText: string;
        replyAudio: Buffer;
    }> {
        try {
            // 1. Speech-to-Text
            const userText = await elevenSTT(audioBuffer);

            // 2. Generate LLM response
            const replyText = await llmGenerate({
                task: 'chat',
                systemPrompt: 'You are a helpful voice assistant. Keep responses concise for speech.',
                userPrompt: userText,
            });

            // 3. Text-to-Speech
            const replyAudio = await elevenTTS(replyText);

            return {
                userText,
                replyText,
                replyAudio,
            };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            throw new Error(`Voice chat turn failed: ${errorMessage}`);
        }
    }
}

// Convenience export
export async function voiceChatTurn(audioBuffer: Buffer) {
    const agent = new VoiceAgent();
    return await agent.voiceChatTurn(audioBuffer);
}
