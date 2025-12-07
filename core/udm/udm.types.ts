/**
 * Universal Data Model (UDM) Types
 * Describes tools, services, and resources
 */

export type UDMToolKind = "function" | "service" | "agent" | "etl";
export type UDMLanguage = "node" | "python" | "shell" | "http" | "llm";

export interface UDMToolConfig {
    timeoutMs?: number;
    maxRetries?: number;
    backoffMs?: number;
    nodeAffinity?: string[];     // which mesh nodes can run this
    scopesRequired?: string[];   // security scopes needed
    [key: string]: any;          // allow other config
}

export interface UDMToolDefinition {
    id: string;                       // e.g., "python:sum_numbers"
    kind: UDMToolKind;
    language?: UDMLanguage;
    inputSchema?: any;                // JSON schema for input
    outputSchema?: any;               // JSON schema for output
    adapter: string;                  // e.g., "language:python", "io:http"
    config?: UDMToolConfig;           // adapter-specific configuration
    description?: string;             // human-readable description
}
