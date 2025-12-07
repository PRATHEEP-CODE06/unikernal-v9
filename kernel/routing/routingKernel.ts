/**
 * Routing Kernel - Core message routing logic with Fault Tolerance
 */

import { KernelEnvelope } from '../../core/messages/envelope.js';
import { UDLCodec } from '../../core/udl/udl.codec.js';
import { toolRegistry } from '../registry/toolRegistry.js';
import { adapterRegistry } from '../registry/adapterRegistry.js';
import { logToolExecution, logError, logInfo } from '../../telemetry/ConsoleTelemetry.js';
import { dlq } from './deadLetterQueue.js';
import { policyEngine } from '../security/policyEngine.js';

export class RoutingKernel {
    /**
     * Route a message through the kernel
     */
    async route(envelope: KernelEnvelope): Promise<KernelEnvelope> {
        const startTime = Date.now();

        try {
            // 1. Validate UDL message
            const validatedMessage = UDLCodec.validate(envelope.udl);

            // 2. Resolve tool from registry
            const toolId = validatedMessage.target.resource;
            if (!toolId) {
                throw new Error('No target resource specified');
            }

            const tool = toolRegistry.getToolById(toolId);
            if (!tool) {
                throw new Error(`Tool not found: ${toolId}`);
            }

            // 3. Zero-Trust Policy Check
            await policyEngine.evaluate(envelope, tool);

            // 4. Resolve adapter from registry
            const adapter = adapterRegistry.getAdapter(tool.adapter);
            if (!adapter) {
                throw new Error(`Adapter not found: ${tool.adapter}`);
            }

            // 5. Execute with Retry Logic
            const maxRetries = envelope.udl.delivery?.maxRetries ?? tool.config?.maxRetries ?? 0;
            const backoffMs = envelope.udl.delivery?.backoffMs ?? tool.config?.backoffMs ?? 1000;
            let attempt = 0;
            let lastError: any;

            while (attempt <= maxRetries) {
                try {
                    if (attempt > 0) {
                        logInfo(`Retrying ${toolId} (Attempt ${attempt}/${maxRetries})...`);
                        await new Promise(resolve => setTimeout(resolve, backoffMs * Math.pow(2, attempt - 1)));
                    }

                    // Execute adapter
                    const result = await adapter(validatedMessage.payload, tool.config);

                    // Log success
                    const duration = Date.now() - startTime;
                    logToolExecution({
                        toolId,
                        adapter: tool.adapter,
                        duration,
                        success: true,
                    });

                    // Return success response
                    const responseMessage = UDLCodec.createResponse(validatedMessage, result);
                    return {
                        udl: responseMessage,
                        tool,
                    };

                } catch (error) {
                    lastError = error;
                    attempt++;

                    // Update attempts in context
                    envelope.udl.context = envelope.udl.context || {};
                    envelope.udl.context.attempts = attempt;
                }
            }

            // If we get here, all retries failed
            throw lastError;

        } catch (error) {
            const duration = Date.now() - startTime;
            const errorMessage = error instanceof Error ? error.message : String(error);

            logToolExecution({
                toolId: envelope.udl.target.resource || 'unknown',
                adapter: envelope.tool?.adapter || 'unknown',
                duration,
                success: false,
                error: errorMessage,
            });

            // Handle DLQ
            if (envelope.udl.delivery?.dlq) {
                dlq.pushToDLQ(envelope, errorMessage);
            }

            // Return error response
            const responseMessage = UDLCodec.createResponse(
                envelope.udl,
                null,
                errorMessage
            );

            return {
                udl: responseMessage,
                tool: envelope.tool,
            };
        }
    }
}

// Global singleton instance
export const routingKernel = new RoutingKernel();
