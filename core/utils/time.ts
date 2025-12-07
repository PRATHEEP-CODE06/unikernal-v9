/**
 * Time utilities
 */

/**
 * Get current ISO timestamp
 */
export function now(): string {
    return new Date().toISOString();
}

/**
 * Check if a timestamp is expired
 */
export function isExpired(timestamp: string): boolean {
    return new Date(timestamp) < new Date();
}

/**
 * Add milliseconds to a timestamp
 */
export function addMilliseconds(timestamp: string, ms: number): string {
    const date = new Date(timestamp);
    date.setMilliseconds(date.getMilliseconds() + ms);
    return date.toISOString();
}

/**
 * Get timestamp N seconds from now
 */
export function fromNow(seconds: number): string {
    const date = new Date();
    date.setSeconds(date.getSeconds() + seconds);
    return date.toISOString();
}
