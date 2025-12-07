/**
 * Code Agent - Code assistance using specialized models
 */

import { BaseAgent } from './BaseAgent.js';
import { UDLMessage } from '../../core/udl/udl.types.js';
import { UDLCodec } from '../../core/udl/udl.codec.js';
import { llmGenerate } from '../llmRouter.js';
import { routingKernel } from '../routing/routingKernel.js';

export class CodeAgent extends BaseAgent {
    constructor() {
        super(
            'code-agent',
            'Code Agent',
            'Provides code assistance using specialized code models'
        );
    }

    async handle(udl: UDLMessage, context?: any): Promise<UDLMessage> {
        const userMessage = udl.payload.message || udl.payload;

        try {
            // Generate code response using HF code model
            const response = await llmGenerate({
                task: 'code',
                systemPrompt: 'You are an expert programming assistant. Provide clear, well-commented code.',
                userPrompt: String(userMessage),
            });

            // Create response message
            return UDLCodec.createResponse(udl, { code: response });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            return UDLCodec.createResponse(udl, null, errorMessage);
        }
    }

    /**
     * Execute code using Node or Python tools
     */
    async executeCode(language: 'node' | 'python', code: string): Promise<any> {
        const toolId = language === 'node' ? 'node:execute' : 'python:execute';

        const message = UDLCodec.normalize({
            type: 'call',
            origin: { adapter: 'agent:code' },
            target: { adapter: 'kernel', resource: toolId },
            payload: { code },
        });

        const envelope = await routingKernel.route({ udl: message });

        if (envelope.udl.payload.error) {
            throw new Error(envelope.udl.payload.error);
        }

        return envelope.udl.payload.result;
    }
}
