/**
 * API Client
 * Handles HTTP requests to the EventCraft backend
 */

import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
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
        const headers = {
            ...authManager.getAuthHeader(),
            ...(isFormData ? { 'Content-Type': 'multipart/form-data' } : {}),
        };

        const response = await this.client.post(path, data, { headers });
        return response.data;
    }

    /**
     * Perform PATCH request
     */
    async patch(path: string, data?: any, isFormData: boolean = false): Promise<any> {
        const headers = {
            ...authManager.getAuthHeader(),
            ...(isFormData ? { 'Content-Type': 'multipart/form-data' } : {}),
        };

        const response = await this.client.patch(path, data, { headers });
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
