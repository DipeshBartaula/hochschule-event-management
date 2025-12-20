/**
 * Configuration for the EventCraft MCP Server
 */

export const config = {
    // API base URL - can be overridden via environment variable
    apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:3000',

    // Path to OpenAPI specification (relative to project root)
    openApiSpecPath: '../../openapi.json',

    // Server metadata
    serverName: 'eventcraft-api',
    serverVersion: '1.0.0',

    // Logging
    logLevel: process.env.LOG_LEVEL || 'info',
} as const;
