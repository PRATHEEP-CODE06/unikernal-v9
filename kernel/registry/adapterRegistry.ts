/**
 * Adapter Registry - Maps adapter IDs to implementations
 */

export type AdapterFunction = (payload: any, config?: any) => Promise<any>;

export class AdapterRegistry {
    private adapters: Map<string, AdapterFunction> = new Map();

    /**
     * Register an adapter
     */
    registerAdapter(id: string, handler: AdapterFunction): void {
        this.adapters.set(id, handler);
    }

    /**
     * Get adapter by ID
     */
    getAdapter(id: string): AdapterFunction | undefined {
        return this.adapters.get(id);
    }

    /**
     * Check if adapter exists
     */
    hasAdapter(id: string): boolean {
        return this.adapters.has(id);
    }

    /**
     * List all adapter IDs
     */
    listAdapters(): string[] {
        return Array.from(this.adapters.keys());
    }

    /**
     * Remove an adapter
     */
    removeAdapter(id: string): boolean {
        return this.adapters.delete(id);
    }

    /**
     * Clear all adapters
     */
    clear(): void {
        this.adapters.clear();
    }
}

// Global singleton instance
export const adapterRegistry = new AdapterRegistry();
