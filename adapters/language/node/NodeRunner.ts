/**
 * Node.js Tool Runner
 */

export class NodeRunner {
    /**
     * Run a Node.js tool
     */
    async runNodeTool(toolId: string, input: any): Promise<any> {
        try {
            // Extract module name from toolId (e.g., "node:formatText" -> "formatText")
            const moduleName = toolId.split(':')[1] || toolId;

            // Dynamic import from scripts/nodeTools/
            const modulePath = `../../scripts/nodeTools/${moduleName}.js`;
            const module = await import(modulePath);

            // Call the default export or named export
            const handler = module.default || module[moduleName];

            if (typeof handler !== 'function') {
                throw new Error(`Module ${moduleName} does not export a function`);
            }

            return await handler(input);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            throw new Error(`Node tool execution failed: ${errorMessage}`);
        }
    }
}

// Adapter function for registry
export async function nodeAdapter(payload: any, config?: any): Promise<any> {
    const runner = new NodeRunner();
    const toolId = config?.module || config?.toolId;

    if (!toolId) {
        throw new Error('Node adapter requires module or toolId in config');
    }

    return await runner.runNodeTool(toolId, payload);
}
