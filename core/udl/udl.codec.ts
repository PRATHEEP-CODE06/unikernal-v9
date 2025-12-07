/**
 * UDL Codec - Encoding, Decoding, and Validation
 */

import { UDLMessage } from './udl.types.js';
import { UDLMessageSchema } from './udl.schema.js';
import { generateId, generateTimestamp } from '../utils/id.js';

export class UDLCodec {
    /**
     * Encode a UDL message to JSON string
     */
    static encode(message: UDLMessage): string {
        return JSON.stringify(message);
    }

    /**
     * Decode a JSON string to UDL message
     */
    static decode(json: string): UDLMessage {
        const parsed = JSON.parse(json);
        return this.validate(parsed);
    }

    /**
     * Validate a UDL message
     */
    static validate(message: any): UDLMessage {
        const result = UDLMessageSchema.safeParse(message);
        if (!result.success) {
            throw new Error(`Invalid UDL message: ${result.error.message}`);
        }
        return result.data;
    }

    /**
     * Normalize a partial message into a complete UDL message
     */
    static normalize(partial: Partial<UDLMessage>): UDLMessage {
        const message: UDLMessage = {
            id: partial.id || generateId(),
            type: partial.type || 'call',
            origin: partial.origin || { adapter: 'unknown' },
            target: partial.target || { adapter: 'unknown' },
            payload: partial.payload || {},
            context: partial.context,
            security: partial.security,
            delivery: partial.delivery,
            meta: {
                createdAt: generateTimestamp(),
                ...partial.meta,
            },
        };

        return this.validate(message);
    }

    /**
     * Create a tool_result response from a call message
     */
    static createResponse(
        originalMessage: UDLMessage,
        result: any,
        error?: string
    ): UDLMessage {
        return this.normalize({
            type: 'tool_result',
            origin: originalMessage.target,
            target: originalMessage.origin,
            payload: error ? { error } : { result },
            context: originalMessage.context,
            meta: {
                createdAt: generateTimestamp(),
            },
        });
    }
}
