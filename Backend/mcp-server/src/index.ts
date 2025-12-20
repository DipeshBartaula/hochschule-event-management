#!/usr/bin/env node

/**
 * EventCraft MCP Server
 * Main entry point - provides natural language access to EventCraft API
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { apiClient } from './api-client.js';
import { authManager } from './auth-manager.js';
import { openApiParser } from './openapi-parser.js';
import { toolGenerator } from './tool-generator.js';
import { config } from './config.js';

// Create MCP server instance
const server = new Server(
    {
        name: config.serverName,
        version: config.serverVersion,
    },
    {
        capabilities: {
            tools: {},
        },
    }
);

/**
 * Execute API call for a given endpoint
 */
async function executeApiCall(toolName: string, args: Record<string, any>): Promise<any> {
    // Find the endpoint for this tool
    const endpoints = openApiParser.getEndpoints();
    const endpoint = endpoints.find(
        e => toolGenerator.generateTool(e).name === toolName
    );

    if (!endpoint) {
        throw new Error(`Unknown tool: ${toolName}`);
    }

    // Check authentication requirement
    if (openApiParser.requiresAuth(endpoint) && !authManager.isAuthenticated()) {
        throw new Error(
            'Authentication required. Please use the auth-login tool first.'
        );
    }

    // Build the request path by replacing path parameters
    let path = endpoint.path;
    const pathParams = endpoint.parameters.filter(p => p.in === 'path');
    for (const param of pathParams) {
        if (args[param.name] !== undefined) {
            path = path.replace(`{${param.name}}`, String(args[param.name]));
        }
    }

    // Extract query parameters
    const queryParams: Record<string, any> = {};
    const queryParamDefs = endpoint.parameters.filter(p => p.in === 'query');
    for (const param of queryParamDefs) {
        if (args[param.name] !== undefined) {
            queryParams[param.name] = args[param.name];
        }
    }

    // Extract body parameters
    let body: any = undefined;
    const bodyParam = endpoint.parameters.find(p => p.in === 'body');
    if (bodyParam && args.body !== undefined) {
        body = args.body;
    }

    // Check if this is a multipart endpoint
    const isMultipart = openApiParser.isMultipartEndpoint(endpoint);

    // Execute the request
    const method = endpoint.method.toLowerCase();

    try {
        let result: any;

        switch (method) {
            case 'get':
                result = await apiClient.get(path, queryParams);
                break;

            case 'post':
                result = await apiClient.post(path, body, isMultipart);
                break;

            case 'patch':
                result = await apiClient.patch(path, body, isMultipart);
                break;

            case 'delete':
                result = await apiClient.delete(path);
                break;

            default:
                throw new Error(`Unsupported HTTP method: ${method}`);
        }

        return result;
    } catch (error: any) {
        // Provide helpful error messages
        if (error.response) {
            const status = error.response.status;
            const data = error.response.data;

            if (status === 401) {
                throw new Error('Authentication failed. Please check your credentials and try logging in again.');
            } else if (status === 403) {
                throw new Error('Access forbidden. You may not have permission to perform this action.');
            } else if (status === 404) {
                throw new Error('Resource not found. Please check the ID or path.');
            } else {
                throw new Error(`API error (${status}): ${JSON.stringify(data)}`);
            }
        }
        throw error;
    }
}

/**
 * Handle list_tools request
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
    const tools = toolGenerator.generateAllTools();

    // Add special login tool
    const loginTool = {
        name: 'auth-login',
        description: '🔑 Login to EventCraft API with email and password. This must be called before accessing protected endpoints.',
        inputSchema: {
            type: 'object',
            properties: {
                email: {
                    type: 'string',
                    description: 'User email address',
                },
                password: {
                    type: 'string',
                    description: 'User password',
                },
            },
            required: ['email', 'password'],
        },
    };

    // Add logout tool
    const logoutTool = {
        name: 'auth-logout',
        description: '🚪 Logout from EventCraft API and clear authentication token.',
        inputSchema: {
            type: 'object',
            properties: {},
        },
    };

    // Add auth status tool
    const authStatusTool = {
        name: 'auth-status',
        description: '👤 Check current authentication status and user information.',
        inputSchema: {
            type: 'object',
            properties: {},
        },
    };

    return {
        tools: [
            loginTool,
            logoutTool,
            authStatusTool,
            ...tools.map(t => ({
                name: t.name,
                description: t.description,
                inputSchema: {
                    type: 'object',
                    properties: Object.fromEntries(
                        Object.entries(t.inputSchema.shape).map(([key, value]) => [
                            key,
                            { type: 'string' }, // Simplified for MCP protocol
                        ])
                    ),
                },
            })),
        ],
    };
});

/**
 * Handle call_tool request
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
        // Handle special auth tools
        if (name === 'auth-login') {
            const { email, password } = args as { email: string; password: string };
            const result = await apiClient.login(email, password);
            return {
                content: [
                    {
                        type: 'text',
                        text: `✅ Successfully logged in as ${result.user?.email || email}\nRole: ${result.user?.role || 'Unknown'}\nToken stored for subsequent requests.`,
                    },
                ],
            };
        }

        if (name === 'auth-logout') {
            authManager.logout();
            return {
                content: [
                    {
                        type: 'text',
                        text: '✅ Successfully logged out. Authentication token cleared.',
                    },
                ],
            };
        }

        if (name === 'auth-status') {
            if (authManager.isAuthenticated()) {
                const userInfo = authManager.getUserInfo();
                return {
                    content: [
                        {
                            type: 'text',
                            text: `✅ Authenticated\nUser: ${userInfo?.email || 'Unknown'}\nRole: ${userInfo?.role || 'Unknown'}`,
                        },
                    ],
                };
            } else {
                return {
                    content: [
                        {
                            type: 'text',
                            text: '❌ Not authenticated. Use auth-login to authenticate.',
                        },
                    ],
                };
            }
        }

        // Execute API call
        const result = await executeApiCall(name, args as Record<string, any>);

        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    } catch (error: any) {
        return {
            content: [
                {
                    type: 'text',
                    text: `❌ Error: ${error.message}`,
                },
            ],
            isError: true,
        };
    }
});

/**
 * Start the server
 */
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);

    console.error('EventCraft MCP Server running on stdio');
    console.error(`API Base URL: ${config.apiBaseUrl}`);
}

main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
