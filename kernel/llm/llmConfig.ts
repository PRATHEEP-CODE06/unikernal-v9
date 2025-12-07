import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Ensure env vars are loaded
dotenv.config();

export interface LLMConfig {
    groq: {
        chat_model: string;
        code_model: string;
    };
    huggingface: {
        enabled: boolean;
        base_url: string;
        chat_model: string;
        code_model: string;
    };
}

const CONFIG_PATH = path.resolve(process.cwd(), 'config', 'llm.runtime.json');

function loadConfig(): LLMConfig {
    let config: LLMConfig;

    try {
        if (fs.existsSync(CONFIG_PATH)) {
            const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
            config = JSON.parse(raw);
        } else {
            console.warn(`Config file not found at ${CONFIG_PATH}, using defaults.`);
            config = {
                groq: {
                    chat_model: "llama-3.3-70b-versatile",
                    code_model: "llama-3.3-70b-versatile"
                },
                huggingface: {
                    enabled: false,
                    base_url: "https://router.huggingface.co/hf-inference/models",
                    chat_model: "meta-llama/Llama-3.3-70B-Instruct",
                    code_model: "deepseek-ai/deepseek-coder-6.7b-base"
                }
            };
        }
    } catch (error) {
        console.error('Failed to load LLM config:', error);
        // Fallback defaults
        config = {
            groq: {
                chat_model: "llama-3.3-70b-versatile",
                code_model: "llama-3.3-70b-versatile"
            },
            huggingface: {
                enabled: false,
                base_url: "https://router.huggingface.co/hf-inference/models",
                chat_model: "meta-llama/Llama-3.3-70B-Instruct",
                code_model: "deepseek-ai/deepseek-coder-6.7b-base"
            }
        };
    }

    // Apply Environment Overrides
    if (process.env.GROQ_MODEL_CHAT) config.groq.chat_model = process.env.GROQ_MODEL_CHAT;
    if (process.env.GROQ_MODEL_CODE) config.groq.code_model = process.env.GROQ_MODEL_CODE;

    if (process.env.HF_ENABLED !== undefined) {
        config.huggingface.enabled = process.env.HF_ENABLED === 'true';
    }
    if (process.env.HF_BASE_URL) config.huggingface.base_url = process.env.HF_BASE_URL;
    if (process.env.HF_MODEL_CHAT) config.huggingface.chat_model = process.env.HF_MODEL_CHAT;
    if (process.env.HF_MODEL_CODE) config.huggingface.code_model = process.env.HF_MODEL_CODE;

    return config;
}

export const llmConfig = loadConfig();
