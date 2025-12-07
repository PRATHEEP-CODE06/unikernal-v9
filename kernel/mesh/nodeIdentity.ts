/**
 * Node Identity - Manages the identity of this mesh node
 */

import { v4 as uuidv4 } from 'uuid';
import { logInfo } from '../../telemetry/ConsoleTelemetry.js';

export class NodeIdentity {
    public readonly id: string;
    public readonly role: string;

    constructor() {
        // In production, this might load from a file or env var
        this.id = process.env.NODE_ID || `node-${uuidv4().substring(0, 8)}`;
        this.role = process.env.NODE_ROLE || 'worker';

        logInfo(`Node Identity Initialized: ${this.id} (${this.role})`);
    }
}

// Global singleton
export const nodeIdentity = new NodeIdentity();
