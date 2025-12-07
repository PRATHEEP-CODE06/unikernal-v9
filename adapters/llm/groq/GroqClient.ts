import Groq from 'groq-sdk';

export class GroqClient {
    private client: Groq;

    constructor(apiKey: string) {
        this.client = new Groq({ apiKey });
    }

    /**
     * Create a chat completion
     */
    async chatCompletion(params: {
        model: string;
        messages: Array<{ role: string; content: string }>;
        temperature?: number;
        maxTokens?: number;
    }): Promise<string> {
        try {
            const response = await this.client.chat.completions.create({
                model: params.model,
                messages: params.messages as any,
                temperature: params.temperature || 0.7,
                max_tokens: params.maxTokens || 1024,
            });

            return response.choices[0]?.message?.content || '';
        } catch (error: any) {
            // Handle specific Groq errors
            if (error?.status === 400 && error?.error?.code === 'model_decommissioned') {
                console.error(`[GroqClient] Model ${params.model} is decommissioned. Please update GROQ_MODEL_* in .env or config/llm.runtime.json.`);
                throw new Error(`Groq Model Decommissioned: ${params.model}`);
            }

            // Re-throw with clear prefix
            throw new Error(`Groq API Error: ${error.message || error}`);
        }
    }
}
