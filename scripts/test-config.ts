import dotenv from 'dotenv';
import { llmConfig } from '../kernel/llm/llmConfig.js';

dotenv.config();

console.log('=== Unikernal v9.1 Configuration Test ===\n');

console.log('Environment Variables:');
console.log('- GROQ_API_KEY:', process.env.GROQ_API_KEY ? '✓ Set' : '✗ Missing');
console.log('- HUGGINGFACE_API_KEY:', process.env.HUGGINGFACE_API_KEY ? '✓ Set' : '✗ Missing');
console.log('- ELEVENLABS_API_KEY:', process.env.ELEVENLABS_API_KEY ? '✓ Set' : '✗ Missing');
console.log('- ELEVENLABS_VOICE_ID:', process.env.ELEVENLABS_VOICE_ID ? '✓ Set' : '✗ Missing');
console.log('- ELEVENLABS_MODEL_ID:', process.env.ELEVENLABS_MODEL_ID || '(using default)');

console.log('\nLLM Configuration:');
console.log('- Groq Chat Model:', llmConfig.groq.chat_model);
console.log('- Groq Code Model:', llmConfig.groq.code_model);
console.log('- HF Enabled:', llmConfig.huggingface.enabled);
console.log('- HF Base URL:', llmConfig.huggingface.base_url);

console.log('\n✅ Configuration loaded successfully!');
