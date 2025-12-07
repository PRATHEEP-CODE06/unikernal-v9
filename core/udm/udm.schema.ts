/**
 * UDM Schema Definitions using Zod
 */

import { z } from 'zod';

export const UDMToolKindSchema = z.enum(["function", "service", "agent", "etl"]);
export const UDMLanguageSchema = z.enum(["node", "python", "shell", "http", "llm"]);

export const UDMToolConfigSchema = z.object({
    timeoutMs: z.number().optional(),
    maxRetries: z.number().optional(),
    backoffMs: z.number().optional(),
    nodeAffinity: z.array(z.string()).optional(),
    scopesRequired: z.array(z.string()).optional(),
}).catchall(z.any());

export const UDMToolDefinitionSchema = z.object({
    id: z.string(),
    kind: UDMToolKindSchema,
    language: UDMLanguageSchema.optional(),
    inputSchema: z.any().optional(),
    outputSchema: z.any().optional(),
    adapter: z.string(),
    config: UDMToolConfigSchema.optional(),
    description: z.string().optional(),
});
