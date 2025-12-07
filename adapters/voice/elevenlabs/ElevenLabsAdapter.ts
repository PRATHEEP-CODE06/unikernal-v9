/**
 * ElevenLabs Adapter
 */

import { elevenTTS, elevenSTT } from './ElevenLabsClient.js';

export interface VoiceAdapter {
    tts: (text: string) => Promise<Buffer>;
    stt: (audio: Buffer) => Promise<string>;
}

export const elevenLabsAdapter: VoiceAdapter = {
    tts: elevenTTS,
    stt: elevenSTT,
};
