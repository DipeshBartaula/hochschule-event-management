/**
 * Tool Generator
 * Converts OpenAPI endpoints into MCP tool definitions
 */

import { z } from 'zod';
import { OpenApiEndpoint, OpenApiParameter, openApiParser } from './openapi-parser.js';

export interface McpTool {
    name: string;
    description: string;
    inputSchema: z.ZodObject<any>;
}

export class ToolGenerator {
    /**
     * Convert OpenAPI parameter schema to Zod schema
     */
    private parameterToZod(param: OpenApiParameter): z.ZodTypeAny {
        const schema = param.schema;

        if (!schema) {
            return z.any();
        }

        // Handle different schema types
        switch (schema.type) {
            case 'string':
                if (schema.enum) {
                    return z.enum(schema.enum as [string, ...string[]]);
                }
                return z.string();

            case 'number':
            case 'integer':
                let numSchema = z.number();
                if (schema.minimum !== undefined) {
                    numSchema = numSchema.min(schema.minimum);
                }
                if (schema.maximum !== undefined) {
                    numSchema = numSchema.max(schema.maximum);
                }
                return numSchema;

            case 'boolean':
                return z.boolean();

            case 'array':
                const itemSchema = schema.items ? this.schemaToZod(schema.items) : z.any();
                return z.array(itemSchema);

            case 'object':
                if (schema.properties) {
                    const shape: Record<string, z.ZodTypeAny> = {};
                    for (const [key, value] of Object.entries(schema.properties)) {
                        shape[key] = this.schemaToZod(value as any);
                    }
                    return z.object(shape);
                }
                return z.record(z.any());

            default:
                return z.any();
        }
    }

    /**
     * Convert generic schema to Zod schema
     */
    private schemaToZod(schema: any): z.ZodTypeAny {
        if (!schema) {
            return z.any();
        }

        switch (schema.type) {
            case 'string':
                if (schema.enum) {
                    return z.enum(schema.enum as [string, ...string[]]);
                }
                if (schema.format === 'binary') {
                    return z.string().describe('File path or base64 encoded file');
                }
                return z.string();

            case 'number':
            case 'integer':
                let numSchema = z.number();
                if (schema.minimum !== undefined) {
                    numSchema = numSchema.min(schema.minimum);
                }
                if (schema.maximum !== undefined) {
                    numSchema = numSchema.max(schema.maximum);
                }
                return numSchema;

            case 'boolean':
                return z.boolean();

            case 'array':
                const itemSchema = schema.items ? this.schemaToZod(schema.items) : z.any();
                return z.array(itemSchema);

            case 'object':
                if (schema.properties) {
                    const shape: Record<string, z.ZodTypeAny> = {};
                    const required = schema.required || [];

                    for (const [key, value] of Object.entries(schema.properties)) {
                        let fieldSchema = this.schemaToZod(value as any);

                        // Add description if available
                        if ((value as any).description) {
                            fieldSchema = fieldSchema.describe((value as any).description);
                        }

                        // Make optional if not required
                        if (!required.includes(key)) {
                            fieldSchema = fieldSchema.optional();
                        }

                        shape[key] = fieldSchema;
                    }
                    return z.object(shape);
                }
                return z.record(z.any());

            default:
                return z.any();
        }
    }

    /**
     * Generate input schema for an endpoint
     */
    private generateInputSchema(endpoint: OpenApiEndpoint): z.ZodObject<any> {
        const shape: Record<string, z.ZodTypeAny> = {};

        for (const param of endpoint.parameters) {
            let paramSchema = this.parameterToZod(param);

            // Add description
            if (param.description) {
                paramSchema = paramSchema.describe(param.description);
            }

            // Make optional if not required
            if (!param.required) {
                paramSchema = paramSchema.optional();
            }

            shape[param.name] = paramSchema;
        }

        return z.object(shape);
    }

    /**
     * Generate human-readable description for an endpoint
     */
    private generateDescription(endpoint: OpenApiEndpoint): string {
        const parts: string[] = [];

        // Add summary
        if (endpoint.summary) {
            parts.push(endpoint.summary);
        } else if (endpoint.description) {
            parts.push(endpoint.description);
        } else {
            parts.push(`${endpoint.method} ${endpoint.path}`);
        }

        // Add authentication requirement
        if (openApiParser.requiresAuth(endpoint)) {
            parts.push('🔒 Requires authentication.');
        }

        // Add parameter info
        const requiredParams = endpoint.parameters.filter(p => p.required);
        if (requiredParams.length > 0) {
            const paramNames = requiredParams.map(p => p.name).join(', ');
            parts.push(`Required: ${paramNames}`);
        }

        return parts.join(' ');
    }

    /**
     * Generate tool name from operation ID
     */
    private generateToolName(endpoint: OpenApiEndpoint): string {
        // Use operationId if available, otherwise generate from path and method
        if (endpoint.operationId) {
            return endpoint.operationId.replace(/_/g, '-');
        }

        const pathParts = endpoint.path.split('/').filter(p => p && !p.startsWith('{'));
        const name = [...pathParts, endpoint.method.toLowerCase()].join('-');
        return name;
    }

    /**
     * Generate MCP tool from OpenAPI endpoint
     */
    generateTool(endpoint: OpenApiEndpoint): McpTool {
        return {
            name: this.generateToolName(endpoint),
            description: this.generateDescription(endpoint),
            inputSchema: this.generateInputSchema(endpoint),
        };
    }

    /**
     * Generate all tools from OpenAPI spec
     */
    generateAllTools(): McpTool[] {
        const endpoints = openApiParser.getEndpoints();
        return endpoints.map(endpoint => this.generateTool(endpoint));
    }

    /**
     * Generate tools grouped by tag
     */
    generateToolsByTag(): Record<string, McpTool[]> {
        const endpointsByTag = openApiParser.getEndpointsByTag();
        const toolsByTag: Record<string, McpTool[]> = {};

        for (const [tag, endpoints] of Object.entries(endpointsByTag)) {
            toolsByTag[tag] = endpoints.map(endpoint => this.generateTool(endpoint));
        }

        return toolsByTag;
    }
}

export const toolGenerator = new ToolGenerator();
