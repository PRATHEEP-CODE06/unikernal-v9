/**
 * Shell Command Runner
 */

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class ShellRunner {
    private timeout: number = 30000; // 30 seconds default

    /**
     * Run a shell command
     */
    async runShellCommand(command: string, args?: string[]): Promise<string> {
        const fullCommand = args ? `${command} ${args.join(' ')}` : command;

        try {
            const { stdout, stderr } = await execAsync(fullCommand, {
                timeout: this.timeout,
                maxBuffer: 1024 * 1024, // 1MB
            });

            if (stderr) {
                console.warn('Shell command stderr:', stderr);
            }

            return stdout.trim();
        } catch (error: any) {
            throw new Error(`Shell command failed: ${error.message}`);
        }
    }
}

// Adapter function for registry
export async function shellAdapter(payload: any, config?: any): Promise<any> {
    const runner = new ShellRunner();
    const command = config?.command;
    const args = config?.args || [];

    if (!command) {
        throw new Error('Shell adapter requires command in config');
    }

    const output = await runner.runShellCommand(command, args);

    return { output };
}
