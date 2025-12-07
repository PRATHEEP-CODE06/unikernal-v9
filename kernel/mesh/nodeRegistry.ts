/**
 * Node Registry - Manages known mesh nodes
 */

import { parse } from 'yaml';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { logInfo, logError } from '../../telemetry/ConsoleTelemetry.js';

export interface MeshNode {
    id: string;
    role: string;
    url: string;
}

export class NodeRegistry {
    private nodes: Map<string, MeshNode> = new Map();

    constructor() {
        this.loadNodes();
    }

    /**
     * Load nodes from config/mesh.nodes.yaml
     */
    loadNodes(): void {
        const configPath = join(process.cwd(), 'config', 'mesh.nodes.yaml');

        if (!existsSync(configPath)) {
            logInfo('No mesh configuration found (config/mesh.nodes.yaml)');
            return;
        }

        try {
            const content = readFileSync(configPath, 'utf-8');
            const config = parse(content) as { nodes: MeshNode[] };

            if (config.nodes) {
                for (const node of config.nodes) {
                    this.nodes.set(node.id, node);
                }
                logInfo(`Loaded ${this.nodes.size} mesh nodes`);
            }
        } catch (error: any) {
            logError('Failed to load mesh config:', error.message);
        }
    }

    /**
     * Get node by ID
     */
    getNode(id: string): MeshNode | undefined {
        return this.nodes.get(id);
    }

    /**
     * List all nodes
     */
    listNodes(): MeshNode[] {
        return Array.from(this.nodes.values());
    }
}

// Global singleton
export const nodeRegistry = new NodeRegistry();
