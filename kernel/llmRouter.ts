/**
 * LLM Router - Intelligent routing with fallback
 */

import { groqGenerate } from '../adapters/llm/groq/GroqLLMAdapter.js';
import { hfGenerate } from '../adapters/llm/huggingface/HFLLMAdapter.js';
import { logLLMCall } from '../telemetry/ConsoleTelemetry.js';
import { llmConfig } from './llm/llmConfig.js';

export type LLMTask = 'chat' | 'code' | 'fallback';

export interface LLMGenerateParams {
    task: LLMTask;
    userPrompt: string;
    systemPrompt?: string;
    history?: Array<{ role: string; content: string }>;
}

export async function llmGenerate(params: LLMGenerateParams): Promise<string> {
    const startTime = Date.now();
    let provider = 'groq';
    let model = '';
    let result: string;
    let usingFallback = false;

    // Determine primary model based on task
    if (params.task === 'code') {
        model = llmConfig.groq.code_model;
    } else {
        model = llmConfig.groq.chat_model; // Default for chat and fallback
    }

    try {
        // Attempt Primary (Groq)
        result = await groqGenerate({
            systemPrompt: params.systemPrompt,
            userPrompt: params.userPrompt,
            history: params.history,
            model,
        });

        // Log Success
        logLLMCall({
            provider,
            model,
            task: params.task,
            duration: Date.now() - startTime,
            success: true,
        });

        return result;

    } catch (groqError: any) {
        console.warn(`[LLMRouter] Groq failed for ${params.task} (Model: ${model}): ${groqError.message}`);

        // Check if we can fallback to HuggingFace
        if (llmConfig.huggingface.enabled) {
            usingFallback = true;
            provider = 'huggingface';

            // Select fallback model
            if (params.task === 'code') {
                model = llmConfig.huggingface.code_model;
            } else {
                model = llmConfig.huggingface.chat_model;
            }

            console.info(`[LLMRouter] Attempting fallback to HuggingFace (Model: ${model})...`);

            try {
                result = await hfGenerate({
                    systemPrompt: params.systemPrompt,
                    userPrompt: params.userPrompt,
                    model,
                });

                logLLMCall({
                    provider,
                    model,
                    task: params.task,
                    duration: Date.now() - startTime,
                    success: true,
                    error: `Fallback from Groq: ${groqError.message}`
                });

                return result;
            } catch (hfError: any) {
                // crucial failure of both
                const errorMessage = `Primary (Groq) and Backup (HF) both failed. Groq: ${groqError.message}. HF: ${hfError.message}`;
                console.error('[LLMRouter] All providers failed.');

                logLLMCall({
                    provider: 'all',
                    model: 'multiple',
                    task: params.task,
                    duration: Date.now() - startTime,
                    success: false,
                    error: errorMessage,
                });

                throw new Error(errorMessage);
            }
        } else {
            // No fallback enabled, just rethrow
            logLLMCall({
                provider,
                model,
                task: params.task,
                duration: Date.now() - startTime,
                success: false,
                error: groqError.message,
            });

            throw groqError;
        }
    }
}
