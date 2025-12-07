/**
 * ETL File Sink - Writes content to a file
 */

import { writeFile } from 'fs/promises';
import { join, isAbsolute } from 'path';

export default async function etlFileSink(input: { path: string; content: string }) {
    if (!input.path) {
        throw new Error('Path is required');
    }
    if (input.content === undefined) {
        throw new Error('Content is required');
    }

    const filePath = isAbsolute(input.path) ? input.path : join(process.cwd(), input.path);

    try {
        const data = typeof input.content === 'string' ? input.content : JSON.stringify(input.content, null, 2);
        await writeFile(filePath, data, 'utf-8');
        return { success: true, path: filePath };
    } catch (error: any) {
        throw new Error(`Failed to write file ${filePath}: ${error.message}`);
    }
}
