/**
 * Dead Letter Queue (DLQ) Handler
 * Stores failed messages in memory (and optionally file) for later inspection
 */

import { KernelEnvelope } from '../../core/messages/envelope.js';
import { logError, logInfo } from '../../telemetry/ConsoleTelemetry.js';

export class DeadLetterQueue {
    private queue: KernelEnvelope[] = [];
    private maxQueueSize = 1000;

    /**
     * Push a failed message to the DLQ
     */
    pushToDLQ(envelope: KernelEnvelope, error?: string): void {
        // Mark as DLQ
        if (envelope.udl.delivery) {
            envelope.udl.delivery.dlq = true;
        } else {
            envelope.udl.delivery = { dlq: true };
        }

        // Add error to payload or context if possible
        if (error) {
            envelope.udl.context = envelope.udl.context || {};
            envelope.udl.context.tags = envelope.udl.context.tags || [];
            envelope.udl.context.tags.push(`error:${error}`);
        }

        this.queue.push(envelope);

        // Trim queue if needed
        if (this.queue.length > this.maxQueueSize) {
            this.queue.shift();
        }

        logError(`Message moved to DLQ: ${envelope.udl.id}`, error);
    }

    /**
     * List messages in DLQ
     */
    listDLQ(): KernelEnvelope[] {
        return [...this.queue];
    }

    /**
     * Clear DLQ
     */
    clear(): void {
        this.queue = [];
    }

    /**
     * Retry a message from DLQ (remove and return)
     */
    popFromDLQ(messageId: string): KernelEnvelope | undefined {
        const index = this.queue.findIndex(e => e.udl.id === messageId);
        if (index !== -1) {
            const [envelope] = this.queue.splice(index, 1);
            return envelope;
        }
        return undefined;
    }
}

// Global singleton
export const dlq = new DeadLetterQueue();
