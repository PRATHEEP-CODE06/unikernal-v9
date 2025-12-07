/**
 * Python Tool Runner
 */

import { spawn } from 'child_process';
import { join } from 'path';

export class PythonRunner {
    private timeout: number = 30000; // 30 seconds default

    /**
     * Run a Python script
     */
    async runPythonTool(scriptName: string, input: any): Promise<any> {
        return new Promise((resolve, reject) => {
            const scriptPath = join(process.cwd(), 'scripts', 'python_tools', scriptName);

            const pythonProcess = spawn('python', [scriptPath], {
                stdio: ['pipe', 'pipe', 'pipe'],
            });

            let stdout = '';
            let stderr = '';

            // Set timeout
            const timer = setTimeout(() => {
                pythonProcess.kill();
                reject(new Error(`Python script timed out after ${this.timeout}ms`));
            }, this.timeout);

            // Collect stdout
            pythonProcess.stdout.on('data', (data) => {
                stdout += data.toString();
            });

            // Collect stderr
            pythonProcess.stderr.on('data', (data) => {
                stderr += data.toString();
            });

            // Handle process exit
            pythonProcess.on('close', (code) => {
                clearTimeout(timer);

                if (code !== 0) {
                    reject(new Error(`Python script exited with code ${code}: ${stderr}`));
                    return;
                }

                try {
                    const result = JSON.parse(stdout);
                    resolve(result);
                } catch (error) {
                    reject(new Error(`Failed to parse Python output as JSON: ${stdout}`));
                }
            });

            // Handle process error
            pythonProcess.on('error', (error) => {
                clearTimeout(timer);
                reject(new Error(`Failed to start Python process: ${error.message}`));
            });

            // Send input as JSON to stdin
            try {
                pythonProcess.stdin.write(JSON.stringify(input));
                pythonProcess.stdin.end();
            } catch (error) {
                clearTimeout(timer);
                pythonProcess.kill();
                reject(new Error(`Failed to write to Python stdin: ${error}`));
            }
        });
    }
}

// Adapter function for registry
export async function pythonAdapter(payload: any, config?: any): Promise<any> {
    const runner = new PythonRunner();
    const scriptName = config?.script;

    if (!scriptName) {
        throw new Error('Python adapter requires script in config');
    }

    return await runner.runPythonTool(scriptName, payload);
}
