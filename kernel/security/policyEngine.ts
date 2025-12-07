/**
 * Policy Engine - Zero-Trust Security Enforcement
 */

import { KernelEnvelope } from '../../core/messages/envelope.js';
import { UDMToolDefinition } from '../../core/udm/udm.types.js';
import { logWarning } from '../../telemetry/ConsoleTelemetry.js';

export class PolicyEngine {
    /**
     * Evaluate if a message is allowed to execute a tool
     */
    async evaluate(envelope: KernelEnvelope, tool: UDMToolDefinition): Promise<void> {
        const security = envelope.udl.security;
        const requiredScopes = tool.config?.scopesRequired || [];

        // 1. Deny by default if no security context but scopes are required
        if (requiredScopes.length > 0 && !security) {
            this.deny(envelope, 'No security context provided');
        }

        // 2. Check Scopes
        if (requiredScopes.length > 0 && security?.scope) {
            const hasAllScopes = requiredScopes.every(scope => security.scope!.includes(scope));
            if (!hasAllScopes) {
                this.deny(envelope, `Missing required scopes: ${requiredScopes.join(', ')}`);
            }
        }

        // 3. Check Role (Example: 'admin' role bypasses scope checks)
        if (security?.role === 'admin') {
            return; // Allow
        }

        // 4. Default Allow if no specific restrictions
        // In a strict zero-trust model, you might want to default deny here too.
        // For v9.1, we'll allow if no specific scopes are required.
        if (requiredScopes.length === 0) {
            return;
        }
    }

    private deny(envelope: KernelEnvelope, reason: string): void {
        logWarning(`Access Denied: ${reason} (Message ID: ${envelope.udl.id})`);
        throw new Error(`Access Denied: ${reason}`);
    }
}

// Global singleton
export const policyEngine = new PolicyEngine();
