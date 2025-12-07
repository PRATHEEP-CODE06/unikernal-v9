/**
 * ETL File Source - Reads content from a file
 */

import { readFile } from 'fs/promises';
import { join, isAbsolute } from 'path';

export default async function etlFileSource(input: { path: string }) {
    if (!input.path) {
        throw new Error('Path is required');
    }

    const filePath = isAbsolute(input.path) ? input.path : join(process.cwd(), input.path);

    try {
        const content = await readFile(filePath, 'utf-8');
        return { content };
    } catch (error: any) {
        throw new Error(`Failed to read file ${filePath}: ${error.message}`);
    }
}
