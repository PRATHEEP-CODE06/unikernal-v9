/**
 * Universal Data Language (UDL) Types
 * Core message format for all Unikernal v9.1 communication
 */

export type UDLMessageType = "call" | "event" | "stream" | "tool_result";

export interface UDLOrigin {
    nodeId?: string;      // mesh node id
    adapter: string;      // e.g., "node", "python", "http", "llm:groq"
    instance?: string;    // optional instance identifier
}

export interface UDLTarget {
    nodeId?: string;      // optional remote mesh node target
    adapter: string;      // where this should go
    resource?: string;    // function, endpoint, tool name, etc.
}

export interface UDLContext {
    traceId?: string;
    spanId?: string;
    userId?: string;
    sessionId?: string;
    tenantId?: string;
    tags?: string[];
    attempts?: number;
}

export interface UDLSecurity {
    scope?: string[];     // allowed actions
    role?: string;        // caller role
    policyId?: string;    // which policy applied
    signature?: string;   // optional cryptographic signature
}

export interface UDLDelivery {
    retryCount?: number;
    maxRetries?: number;
    backoffMs?: number;
    dlq?: boolean;
    idempotencyKey?: string;
}

export interface UDLMeta {
    createdAt: string;    // ISO timestamp
    expiresAt?: string;   // optional expiration
}

export interface UDLMessage {
    id: string;                    // message id
    type: UDLMessageType;
    origin: UDLOrigin;
    target: UDLTarget;
    payload: any;                  // normalized content/body
    context?: UDLContext;
    security?: UDLSecurity;
    delivery?: UDLDelivery;
    meta?: UDLMeta;
}
