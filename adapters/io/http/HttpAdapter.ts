/**
 * HTTP Adapter - External REST API calls
 */

import fetch from 'node-fetch';

export class HttpAdapter {
    /**
     * Make an HTTP request
     */
    async makeRequest(config: {
        url: string;
        method?: string;
        headers?: Record<string, string>;
        body?: any;
    }): Promise<any> {
        const method = config.method || 'GET';
        const headers = config.headers || {};

        const options: any = {
            method,
            headers,
        };

        if (config.body && method !== 'GET') {
            if (typeof config.body === 'object') {
                options.body = JSON.stringify(config.body);
                headers['Content-Type'] = headers['Content-Type'] || 'application/json';
            } else {
                options.body = config.body;
            }
        }

        try {
            const response = await fetch(config.url, options);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const contentType = response.headers.get('content-type');

            if (contentType?.includes('application/json')) {
                return await response.json();
            } else {
                return await response.text();
            }
        } catch (error: any) {
            throw new Error(`HTTP request failed: ${error.message}`);
        }
    }
}

// Adapter function for registry
export async function httpAdapter(payload: any, config?: any): Promise<any> {
    const adapter = new HttpAdapter();

    const requestConfig = {
        url: config?.url,
        method: config?.method || 'POST',
        headers: config?.headers,
        body: payload,
    };

    if (!requestConfig.url) {
        throw new Error('HTTP adapter requires url in config');
    }

    return await adapter.makeRequest(requestConfig);
}
