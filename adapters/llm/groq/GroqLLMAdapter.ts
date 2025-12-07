/**
 * Groq LLM Adapter
 */

import { GroqClient } from './GroqClient.js';

let groqClient: GroqClient | null = null;

export function initializeGroq(apiKey: string): void {
    groqClient = new GroqClient(apiKey);
}

export interface GroqGenerateParams {
    systemPrompt?: string;
    userPrompt: string;
    history?: Array<{ role: string; content: string }>;
    model?: string;
    temperature?: number;
}

export async function groqGenerate(params: GroqGenerateParams): Promise<string> {
    if (!groqClient) {
        throw new Error('Groq client not initialized. Call initializeGroq() first.');
    }

    const messages: Array<{ role: string; content: string }> = [];

    // Add system prompt
    if (params.systemPrompt) {
        messages.push({ role: 'system', content: params.systemPrompt });
    }

    // Add history
    if (params.history) {
        messages.push(...params.history);
    }

    // Add user prompt
    messages.push({ role: 'user', content: params.userPrompt });

    const model = params.model || 'llama-3.1-70b-versatile';

    return await groqClient.chatCompletion({
        model,
        messages,
        temperature: params.temperature,
    });
}
