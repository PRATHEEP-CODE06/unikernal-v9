/**
 * Tool Registry - Manages tool definitions
 */

import { UDMToolDefinition } from '../../core/udm/udm.types.js';
import { UDMToolDefinitionSchema } from '../../core/udm/udm.schema.js';

export class ToolRegistry {
    private tools: Map<string, UDMToolDefinition> = new Map();

    /**
     * Register a tool
     */
    registerTool(tool: UDMToolDefinition): void {
        // Validate tool definition
        const validated = UDMToolDefinitionSchema.parse(tool);
        this.tools.set(validated.id, validated);
    }

    /**
     * Get tool by ID
     */
    getToolById(id: string): UDMToolDefinition | undefined {
        return this.tools.get(id);
    }

    /**
     * List all tools
     */
    listTools(): UDMToolDefinition[] {
        return Array.from(this.tools.values());
    }

    /**
     * Check if tool exists
     */
    hasTool(id: string): boolean {
        return this.tools.has(id);
    }

    /**
     * Remove a tool
     */
    removeTool(id: string): boolean {
        return this.tools.delete(id);
    }

    /**
     * Clear all tools
     */
    clear(): void {
        this.tools.clear();
    }

    /**
     * Get tools by adapter
     */
    getToolsByAdapter(adapter: string): UDMToolDefinition[] {
        return this.listTools().filter(tool => tool.adapter === adapter);
    }

    /**
     * Get tools by kind
     */
    getToolsByKind(kind: string): UDMToolDefinition[] {
        return this.listTools().filter(tool => tool.kind === kind);
    }
}

// Global singleton instance
export const toolRegistry = new ToolRegistry();
