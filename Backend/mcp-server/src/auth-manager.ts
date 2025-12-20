/**
 * Authentication Manager
 * Handles JWT token storage and authentication state
 */

export class AuthManager {
    private token: string | null = null;
    private userInfo: any = null;

    /**
     * Store authentication token and user info
     */
    setAuth(token: string, userInfo?: any): void {
        this.token = token;
        this.userInfo = userInfo;
    }

    /**
     * Get current authentication token
     */
    getToken(): string | null {
        return this.token;
    }

    /**
     * Get current user info
     */
    getUserInfo(): any {
        return this.userInfo;
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated(): boolean {
        return this.token !== null;
    }

    /**
     * Clear authentication
     */
    logout(): void {
        this.token = null;
        this.userInfo = null;
    }

    /**
     * Get authorization header if authenticated
     */
    getAuthHeader(): Record<string, string> {
        if (this.token) {
            return { Authorization: `Bearer ${this.token}` };
        }
        return {};
    }
}

// Singleton instance
export const authManager = new AuthManager();
