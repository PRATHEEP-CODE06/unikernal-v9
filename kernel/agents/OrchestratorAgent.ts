/**
 * Orchestrator Agent - Executes multi-step flows
 */

import { BaseAgent } from './BaseAgent.js';
import { UDLMessage } from '../../core/udl/udl.types.js';
import { UDLCodec } from '../../core/udl/udl.codec.js';
import { flowEngine } from '../routing/flowEngine.js';

export class OrchestratorAgent extends BaseAgent {
    constructor() {
        super(
            'orchestrator-agent',
            'Orchestrator Agent',
            'Executes complex multi-step workflows using flow definitions'
        );
    }

    async handle(udl: UDLMessage, context?: any): Promise<UDLMessage> {
        const flowId = udl.payload.flowId;
        const input = udl.payload.input || udl.payload;

        if (!flowId) {
            return UDLCodec.createResponse(udl, null, 'flowId is required');
        }

        try {
            // Execute the flow
            const result = await flowEngine.executeFlow(flowId, input);

            // Create response message
            return UDLCodec.createResponse(udl, result);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            return UDLCodec.createResponse(udl, null, errorMessage);
        }
    }
}
