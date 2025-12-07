/**
 * Support Agent - Customer support using LLM
 */

import { BaseAgent } from './BaseAgent.js';
import { UDLMessage } from '../../core/udl/udl.types.js';
import { UDLCodec } from '../../core/udl/udl.codec.js';
import { llmGenerate } from '../llmRouter.js';
import { routingKernel } from '../routing/routingKernel.js';

export class SupportAgent extends BaseAgent {
    constructor() {
        super(
            'support-agent',
            'Support Agent',
            'Handles customer support queries using LLM and tools'
        );
    }

    async handle(udl: UDLMessage, context?: any): Promise<UDLMessage> {
        const userMessage = udl.payload.message || udl.payload;

        try {
            // Generate response using LLM
            const response = await llmGenerate({
                task: 'chat',
                systemPrompt: 'You are a helpful customer support agent. Be concise and friendly.',
                userPrompt: String(userMessage),
            });

            // Create response message
            return UDLCodec.createResponse(udl, { message: response });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            return UDLCodec.createResponse(udl, null, errorMessage);
        }
    }

    /**
     * Call a tool if needed
     */
    async callTool(toolId: string, input: any): Promise<any> {
        const message = UDLCodec.normalize({
            type: 'call',
            origin: { adapter: 'agent:support' },
            target: { adapter: 'kernel', resource: toolId },
            payload: input,
        });

        const envelope = await routingKernel.route({ udl: message });

        if (envelope.udl.payload.error) {
            throw new Error(envelope.udl.payload.error);
        }

        return envelope.udl.payload.result;
    }
}
