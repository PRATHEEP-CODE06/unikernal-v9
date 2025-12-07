/**
 * Security utilities for message validation
 */

import { UDLSecurity } from '../udl/udl.types.js';

export class SecurityValidator {
    /**
     * Validate that a security context has required scope
     */
    static hasScope(security: UDLSecurity | undefined, requiredScope: string): boolean {
        if (!security || !security.scope) {
            return false;
        }
        return security.scope.includes(requiredScope);
    }

    /**
     * Validate that a security context has required role
     */
    static hasRole(security: UDLSecurity | undefined, requiredRole: string): boolean {
        if (!security || !security.role) {
            return false;
        }
        return security.role === requiredRole;
    }

    /**
     * Check if message is expired
     */
    static isExpired(expiresAt: string | undefined): boolean {
        if (!expiresAt) {
            return false;
        }
        return new Date(expiresAt) < new Date();
    }
}
