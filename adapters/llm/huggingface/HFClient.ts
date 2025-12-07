/**
 * HuggingFace Client
 */

import fetch from 'node-fetch';

export class HFClient {
    private apiKey: string;
    private baseUrl: string;

    constructor(apiKey: string, baseUrl: string) {
        this.apiKey = apiKey;
        this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
    }

    /**
     * Generate text using HuggingFace Inference API
     */
    async generateText(params: {
        model: string;
        prompt: string;
        maxTokens?: number;
        temperature?: number;
    }): Promise<string> {
        // Construct URL: If baseUrl ends in /models, we might just append model.
        // If it is the router, we assume functionality similar to the inference API.
        // The user spec says: "update HF_BASE_URL to https://router.huggingface.co".
        // The router typically works as a drop-in replacement.
        // We will append /models/{modelId} if the base URL contains 'models', otherwise we assume it's the root router.
        // Actually, to be safe, we will just use `${this.baseUrl}/${params.model}` as the default pattern
        // for "Inference API" compatible endpoints.

        let url = `${this.baseUrl}/${params.model}`;

        // Handling for dedicated endpoints or different structures could be added here.
        // But for now, we assume standard HF Inference API structure.

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                inputs: params.prompt,
                parameters: {
                    max_new_tokens: params.maxTokens || 512,
                    temperature: params.temperature || 0.7,
                    return_full_text: false,
                },
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            if (response.status === 410 || errorText.includes('api-inference.huggingface.co')) {
                console.warn('[HFClient] Endpoint deprecated. Please update HF_BASE_URL to https://router.huggingface.co/hf-inference/models in .env or config.');
            }
            throw new Error(`HuggingFace API error: ${response.status} - ${errorText}`);
        }

        const data = await response.json() as any;

        // Handle different response formats
        if (Array.isArray(data) && data[0]?.generated_text) {
            return data[0].generated_text;
        } else if (data.generated_text) {
            return data.generated_text;
        } else {
            return String(data.generated_text || data);
        }
    }
}
