/**
 * API Client
 * Handles HTTP requests to the EventCraft backend
 */

import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import FormData from 'form-data';
import { createReadStream, existsSync } from 'fs';
import { authManager } from './auth-manager.js';
import { config } from './config.js';

export class ApiClient {
    private client: AxiosInstance;

    constructor(baseURL: string = config.apiBaseUrl) {
        this.client = axios.create({
            baseURL,
            headers: {
                'Content-Type': 'application/json',
            },
        });
    }

    /**
     * Perform GET request
     */
    async get(path: string, params?: Record<string, any>): Promise<any> {
        const response = await this.client.get(path, {
            params,
            headers: authManager.getAuthHeader(),
        });
        return response.data;
    }

    /**
     * Perform POST request
     */
    async post(path: string, data?: any, isFormData: boolean = false): Promise<any> {
        let requestData = data;
        let headers: Record<string, any> = { ...authManager.getAuthHeader() };

        if (isFormData && data) {
            const formData = new FormData();
            const parsed = typeof data === 'string' ? JSON.parse(data) : data;

            for (const [key, value] of Object.entries(parsed)) {
                // Check if this field is a file path (for banner or similar file fields)
                if (key === 'banner' && typeof value === 'string' && existsSync(value)) {
                    formData.append(key, createReadStream(value));
                } else if (value !== undefined && value !== null) {
                    formData.append(key, String(value));
                }
            }
            requestData = formData;
            headers = { ...headers, ...formData.getHeaders() };
        }

        const response = await this.client.post(path, requestData, { headers });
        return response.data;
    }

    /**
     * Perform PATCH request
     */
    async patch(path: string, data?: any, isFormData: boolean = false): Promise<any> {
        let requestData = data;
        let headers: Record<string, any> = { ...authManager.getAuthHeader() };

        if (isFormData && data) {
            const formData = new FormData();
            const parsed = typeof data === 'string' ? JSON.parse(data) : data;

            for (const [key, value] of Object.entries(parsed)) {
                // Check if this field is a file path (for banner or similar file fields)
                if (key === 'banner' && typeof value === 'string' && existsSync(value)) {
                    formData.append(key, createReadStream(value));
                } else if (value !== undefined && value !== null) {
                    formData.append(key, String(value));
                }
            }
            requestData = formData;
            headers = { ...headers, ...formData.getHeaders() };
        }

        const response = await this.client.patch(path, requestData, { headers });
        return response.data;
    }

    /**
     * Perform DELETE request
     */
    async delete(path: string): Promise<any> {
        const response = await this.client.delete(path, {
            headers: authManager.getAuthHeader(),
        });
        return response.data;
    }

    /**
     * Login to EventCraft API
     */
    async login(email: string, password: string): Promise<any> {
        const response = await this.client.post('/auth/login', {
            email,
            password,
        });

        // Store token and user info
        if (response.data.accessToken) {
            authManager.setAuth(response.data.accessToken, response.data.user);
        }

        return response.data;
    }
}

// Singleton instance
export const apiClient = new ApiClient();
