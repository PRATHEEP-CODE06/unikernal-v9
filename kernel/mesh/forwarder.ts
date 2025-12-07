/**
 * Mesh Forwarder - Forwards messages to remote nodes
 */

import fetch from 'node-fetch';
import { KernelEnvelope } from '../../core/messages/envelope.js';
import { nodeRegistry } from './nodeRegistry.js';
import { logInfo } from '../../telemetry/ConsoleTelemetry.js';

export class MeshForwarder {
    /**
     * Forward an envelope to a remote node
     */
    async forward(targetNodeId: string, envelope: KernelEnvelope): Promise<KernelEnvelope> {
        const node = nodeRegistry.getNode(targetNodeId);

        if (!node) {
            throw new Error(`Target node not found: ${targetNodeId}`);
        }

        logInfo(`Forwarding message ${envelope.udl.id} to node ${targetNodeId} (${node.url})`);

        const response = await fetch(`${node.url}/api/route`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(envelope),
        });

        if (!response.ok) {
            throw new Error(`Mesh forward failed: ${response.status} ${response.statusText}`);
        }

        return await response.json() as KernelEnvelope;
    }
}

// Global singleton
export const meshForwarder = new MeshForwarder();
