import apiClient from '@/lib/api-client';
import {
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    RefreshTokenRequest,
    RefreshTokenResponse,
    User,
} from '@/types/auth';

/**
 * Servicio de autenticación siguiendo principios SOLID
 * Single Responsibility: Solo maneja operaciones de autenticación
 */
class AuthService {
    private readonly AUTH_ENDPOINT = '/auth';

    /**
     * Realiza el login del usuario
     */
    async login(credentials: LoginRequest): Promise<LoginResponse> {
        try {
            const response = await apiClient.post<LoginResponse>(
                `${this.AUTH_ENDPOINT}/login`,
                credentials
            );

            // Guardar tokens y usuario en localStorage
            this.saveAuthData(response.data);

            return response.data;
        } catch (error) {
            this.handleAuthError(error);
            throw error;
        }
    }

    /**
     * Registra un nuevo usuario
     */
    async register(data: RegisterRequest): Promise<User> {
        try {
            const response = await apiClient.post<User>(
                `${this.AUTH_ENDPOINT}/register`,
                data
            );
            return response.data;
        } catch (error) {
            this.handleAuthError(error);
            throw error;
        }
    }

    /**
     * Refresca el access token usando el refresh token
     */
    async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
        try {
            const response = await apiClient.post<RefreshTokenResponse>(
                `${this.AUTH_ENDPOINT}/refresh`,
                { refresh_token: refreshToken } as RefreshTokenRequest
            );

            // Actualizar solo el access token
            localStorage.setItem('access_token', response.data.access_token);

            return response.data;
        } catch (error) {
            this.handleAuthError(error);
            throw error;
        }
    }

    /**
     * Obtiene la información del usuario actual
     */
    async getCurrentUser(): Promise<User> {
        try {
            const response = await apiClient.get<User>(`${this.AUTH_ENDPOINT}/me`);
            return response.data;
        } catch (error) {
            this.handleAuthError(error);
            throw error;
        }
    }

    /**
     * Cierra la sesión del usuario
     */
    logout(): void {
        this.clearAuthData();
    }

    /**
     * Verifica si el usuario está autenticado
     */
    isAuthenticated(): boolean {
        const token = localStorage.getItem('access_token');
        const user = localStorage.getItem('user');
        return !!(token && user);
    }

    /**
     * Obtiene el usuario del localStorage
     */
    getStoredUser(): User | null {
        try {
            const userStr = localStorage.getItem('user');
            return userStr ? JSON.parse(userStr) : null;
        } catch {
            return null;
        }
    }

    /**
     * Obtiene el token del localStorage
     */
    getStoredToken(): string | null {
        return localStorage.getItem('access_token');
    }

    /**
     * Obtiene el refresh token del localStorage
     */
    getStoredRefreshToken(): string | null {
        return localStorage.getItem('refresh_token');
    }

    /**
     * Guarda los datos de autenticación en localStorage
     */
    private saveAuthData(data: LoginResponse): void {
        localStorage.setItem('access_token', data.token);
        localStorage.setItem('refresh_token', data.refresh_token);
        localStorage.setItem('user', JSON.stringify(data.user));
    }

    /**
     * Limpia los datos de autenticación del localStorage
     */
    private clearAuthData(): void {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
    }

    /**
     * Maneja errores de autenticación
     */
    private handleAuthError(error: unknown): void {
        if (error instanceof Error) {
            console.error('Auth error:', error.message);
        }
    }
}

// Exportar una instancia única (Singleton)
export const authService = new AuthService();
