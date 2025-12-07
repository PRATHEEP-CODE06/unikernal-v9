/**
 * ID generation utilities
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a unique message ID
 */
export function generateId(): string {
    return uuidv4();
}

/**
 * Generate a trace ID for distributed tracing
 */
export function generateTraceId(): string {
    return `trace-${uuidv4()}`;
}

/**
 * Generate a span ID for distributed tracing
 */
export function generateSpanId(): string {
    return `span-${uuidv4().substring(0, 16)}`;
}

/**
 * Generate ISO timestamp
 */
export function generateTimestamp(): string {
    return new Date().toISOString();
}
