/**
 * OpenAPI Parser
 * Parses OpenAPI specification and extracts endpoint information
 */

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { config } from './config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export interface OpenApiParameter {
    name: string;
    in: 'path' | 'query' | 'header' | 'body';
    required: boolean;
    schema: any;
    description?: string;
}

export interface OpenApiEndpoint {
    path: string;
    method: string;
    operationId: string;
    summary?: string;
    description?: string;
    tags: string[];
    parameters: OpenApiParameter[];
    requestBody?: any;
    security?: any[];
}

export class OpenApiParser {
    private spec: any;

    constructor(specPath?: string) {
        const path = specPath || join(__dirname, config.openApiSpecPath);
        const content = readFileSync(path, 'utf-8');
        this.spec = JSON.parse(content);
    }

    /**
     * Get all endpoints from the OpenAPI spec
     */
    getEndpoints(): OpenApiEndpoint[] {
        const endpoints: OpenApiEndpoint[] = [];

        for (const [path, pathItem] of Object.entries(this.spec.paths || {})) {
            for (const [method, operation] of Object.entries(pathItem as any)) {
                if (['get', 'post', 'put', 'patch', 'delete'].includes(method)) {
                    const op = operation as any;

                    // Parse parameters
                    const parameters: OpenApiParameter[] = (op.parameters || []).map((param: any) => ({
                        name: param.name,
                        in: param.in,
                        required: param.required || false,
                        schema: param.schema,
                        description: param.description,
                    }));

                    // Add request body as a parameter if present
                    if (op.requestBody) {
                        parameters.push({
                            name: 'body',
                            in: 'body',
                            required: op.requestBody.required || false,
                            schema: op.requestBody.content?.['application/json']?.schema ||
                                op.requestBody.content?.['multipart/form-data']?.schema,
                            description: 'Request body',
                        });
                    }

                    endpoints.push({
                        path,
                        method: method.toUpperCase(),
                        operationId: op.operationId,
                        summary: op.summary,
                        description: op.description,
                        tags: op.tags || [],
                        parameters,
                        requestBody: op.requestBody,
                        security: op.security,
                    });
                }
            }
        }

        return endpoints;
    }

    /**
     * Get endpoints grouped by tag
     */
    getEndpointsByTag(): Record<string, OpenApiEndpoint[]> {
        const endpoints = this.getEndpoints();
        const grouped: Record<string, OpenApiEndpoint[]> = {};

        for (const endpoint of endpoints) {
            for (const tag of endpoint.tags) {
                if (!grouped[tag]) {
                    grouped[tag] = [];
                }
                grouped[tag].push(endpoint);
            }
        }

        return grouped;
    }

    /**
     * Check if endpoint requires authentication
     */
    requiresAuth(endpoint: OpenApiEndpoint): boolean {
        return !!(endpoint.security && endpoint.security.length > 0);
    }

    /**
     * Check if endpoint uses multipart/form-data
     */
    isMultipartEndpoint(endpoint: OpenApiEndpoint): boolean {
        return endpoint.requestBody?.content?.['multipart/form-data'] !== undefined;
    }
}

export const openApiParser = new OpenApiParser();
