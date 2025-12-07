/**
 * UDL Schema Definitions using Zod
 */

import { z } from 'zod';

export const UDLMessageTypeSchema = z.enum(["call", "event", "stream", "tool_result"]);

export const UDLOriginSchema = z.object({
    nodeId: z.string().optional(),
    adapter: z.string(),
    instance: z.string().optional(),
});

export const UDLTargetSchema = z.object({
    nodeId: z.string().optional(),
    adapter: z.string(),
    resource: z.string().optional(),
});

export const UDLContextSchema = z.object({
    traceId: z.string().optional(),
    spanId: z.string().optional(),
    userId: z.string().optional(),
    sessionId: z.string().optional(),
    tenantId: z.string().optional(),
    tags: z.array(z.string()).optional(),
    attempts: z.number().optional(),
});

export const UDLSecuritySchema = z.object({
    scope: z.array(z.string()).optional(),
    role: z.string().optional(),
    policyId: z.string().optional(),
    signature: z.string().optional(),
});

export const UDLDeliverySchema = z.object({
    retryCount: z.number().optional(),
    maxRetries: z.number().optional(),
    backoffMs: z.number().optional(),
    dlq: z.boolean().optional(),
    idempotencyKey: z.string().optional(),
});

export const UDLMetaSchema = z.object({
    createdAt: z.string(),
    expiresAt: z.string().optional(),
});

export const UDLMessageSchema = z.object({
    id: z.string(),
    type: UDLMessageTypeSchema,
    origin: UDLOriginSchema,
    target: UDLTargetSchema,
    payload: z.any(),
    context: UDLContextSchema.optional(),
    security: UDLSecuritySchema.optional(),
    delivery: UDLDeliverySchema.optional(),
    meta: UDLMetaSchema.optional(),
});
