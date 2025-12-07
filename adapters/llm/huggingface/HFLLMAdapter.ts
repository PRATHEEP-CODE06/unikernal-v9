/**
 * HuggingFace LLM Adapter
 */

import { HFClient } from './HFClient.js';

let hfClient: HFClient | null = null;

export function initializeHF(apiKey: string, baseUrl: string): void {
    hfClient = new HFClient(apiKey, baseUrl);
}

export interface HFGenerateParams {
    systemPrompt?: string;
    userPrompt: string;
    model?: string;
    temperature?: number;
}

export async function hfGenerate(params: HFGenerateParams): Promise<string> {
    if (!hfClient) {
        throw new Error('HuggingFace client not initialized. Call initializeHF() first.');
    }

    // Combine system and user prompts
    let fullPrompt = '';
    if (params.systemPrompt) {
        fullPrompt = `${params.systemPrompt}\n\n${params.userPrompt}`;
    } else {
        fullPrompt = params.userPrompt;
    }

    const model = params.model || 'mistralai/Mistral-7B-Instruct-v0.3';

    return await hfClient.generateText({
        model,
        prompt: fullPrompt,
        temperature: params.temperature,
    });
}
