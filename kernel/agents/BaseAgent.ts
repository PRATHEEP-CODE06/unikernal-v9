/**
 * Base Agent Class
 */

import { UDLMessage } from '../../core/udl/udl.types.js';

export abstract class BaseAgent {
    public readonly id: string;
    public readonly name: string;
    public readonly description: string;

    constructor(id: string, name: string, description: string) {
        this.id = id;
        this.name = name;
        this.description = description;
    }

    /**
     * Handle a UDL message
     */
    abstract handle(udl: UDLMessage, context?: any): Promise<UDLMessage | void>;

    /**
     * Lifecycle hook - called when agent is initialized
     */
    async onInit(): Promise<void> {
        // Override in subclasses if needed
    }

    /**
     * Lifecycle hook - called when agent is destroyed
     */
    async onDestroy(): Promise<void> {
        // Override in subclasses if needed
    }
}
