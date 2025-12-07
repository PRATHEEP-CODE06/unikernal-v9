/**
 * Hot Reload - Watches for config changes and reloads registries
 */

import { watch } from 'fs';
import { join } from 'path';
import { readFileSync } from 'fs';
import { parse } from 'yaml';
import { toolRegistry } from '../registry/toolRegistry.js';
import { flowEngine } from '../routing/flowEngine.js';
import { logInfo, logError } from '../../telemetry/ConsoleTelemetry.js';

export class HotReloader {
    private configDir: string;

    constructor() {
        this.configDir = join(process.cwd(), 'config');
    }

    /**
     * Start watching for changes
     */
    start(): void {
        logInfo('Starting Hot Reloader...');

        // Watch tools.yaml
        try {
            watch(join(this.configDir, 'tools.yaml'), (eventType, filename) => {
                if (filename) {
                    logInfo(`Config change detected: ${filename}`);
                    this.reloadTools();
                }
            });
        } catch (error) {
            logError('Failed to watch tools.yaml');
        }

        // Watch flows directory
        try {
            watch(join(this.configDir, 'flows'), (eventType, filename) => {
                if (filename && filename.endsWith('.yaml')) {
                    logInfo(`Flow change detected: ${filename}`);
                    this.reloadFlow(filename);
                }
            });
        } catch (error) {
            logError('Failed to watch flows directory');
        }
    }

    private reloadTools(): void {
        try {
            const content = readFileSync(join(this.configDir, 'tools.yaml'), 'utf-8');
            const parsed = parse(content);

            if (parsed.tools && Array.isArray(parsed.tools)) {
                toolRegistry.clear();
                for (const tool of parsed.tools) {
                    toolRegistry.registerTool(tool);
                }
                logInfo(`Reloaded ${parsed.tools.length} tools`);
            }
        } catch (error: any) {
            logError('Failed to reload tools:', error.message);
        }
    }

    private reloadFlow(filename: string): void {
        try {
            flowEngine.loadFlow(join(this.configDir, 'flows', filename));
            logInfo(`Reloaded flow: ${filename}`);
        } catch (error: any) {
            logError(`Failed to reload flow ${filename}:`, error.message);
        }
    }
}

// Global singleton
export const hotReloader = new HotReloader();
