/**
 * Routing utilities
 */

import { UDLMessage } from '../udl/udl.types.js';

export class Router {
    /**
     * Extract adapter ID from target
     */
    static getTargetAdapter(message: UDLMessage): string {
        return message.target.adapter;
    }

    /**
     * Extract resource from target
     */
    static getTargetResource(message: UDLMessage): string | undefined {
        return message.target.resource;
    }

    /**
     * Check if message is targeted at a specific adapter
     */
    static isTargetedAt(message: UDLMessage, adapter: string): boolean {
        return message.target.adapter === adapter;
    }
}
