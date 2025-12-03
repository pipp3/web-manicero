'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth.service';
import { AuthContextType, AuthState, User, RegisterRequest } from '@/types/auth';
import FullScreenLoader from '@/components/ui/FullScreenLoader';
import { toast } from 'react-hot-toast';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Provider de autenticación que maneja el estado global de la sesión
 * Implementa el patrón Context API de React
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [state, setState] = useState<AuthState>({
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: true,
    });

    /**
     * Inicializa el estado de autenticación desde localStorage
     * y verifica la validez del token con el backend
     */
    useEffect(() => {
        const initAuth = async () => {
            try {
                setState((prev) => ({ ...prev, isLoading: true }));

                const user = authService.getStoredUser();
                const token = authService.getStoredToken();
                const refreshToken = authService.getStoredRefreshToken();

                if (user && token && refreshToken) {
                    try {
                        // Verificar que el token sea válido llamando al endpoint /me
                        // El interceptor de axios se encargará de refrescar el token si es necesario (401)
                        const currentUser = await authService.getCurrentUser();

                        // Obtener el token actualizado del storage (por si hubo refresh)
                        const currentToken = authService.getStoredToken();

                        setState({
                            user: currentUser,
                            token: currentToken,
                            refreshToken,
                            isAuthenticated: true,
                            isLoading: false,
                        });
                    } catch (error) {
                        // Si falla /me y el interceptor no pudo recuperar la sesión, limpiar todo
                        console.log('Sesión inválida o expirada');
                        authService.logout();
                        setState({
                            user: null,
                            token: null,
                            refreshToken: null,
                            isAuthenticated: false,
                            isLoading: false,
                        });
                    }
                } else {
                    setState((prev) => ({ ...prev, isLoading: false }));
                }
            } catch (error) {
                console.error('Error initializing auth:', error);
                setState({
                    user: null,
                    token: null,
                    refreshToken: null,
                    isAuthenticated: false,
                    isLoading: false,
                });
            }
        };

        initAuth();
    }, []);

    // Redirigir al dashboard si ya está autenticado y está en login (root)
    useEffect(() => {
        if (state.isAuthenticated && window.location.pathname === '/auth/login') {
            router.push('/dashboard');
        }
    }, [state.isAuthenticated, router]);

    /**
     * Configura un intervalo para refrescar el token automáticamente
     */
    useEffect(() => {
        if (!state.isAuthenticated || !state.refreshToken) return;

        // Refrescar el token cada 14 minutos (asumiendo que expira en 15)
        const interval = setInterval(() => {
            refreshAccessToken();
        }, 14 * 60 * 1000);

        return () => clearInterval(interval);
    }, [state.isAuthenticated, state.refreshToken]);

    /**
     * Realiza el login del usuario
     */
    const login = useCallback(async (email: string, password: string) => {
        try {
            setState((prev) => ({ ...prev, isLoading: true, loadingMessage: 'Iniciando sesión...' }));

            const response = await authService.login({ email, password });

            // Simular carga de 3 segundos para mejor UX
            await new Promise(resolve => setTimeout(resolve, 3000));

            setState({
                user: response.user,
                token: response.token,
                refreshToken: response.refresh_token,
                isAuthenticated: true,
                isLoading: false,
                loadingMessage: undefined,
            });

            toast.success('Sesión iniciada correctamente');
            router.push('/dashboard');
        } catch (error) {
            setState((prev) => ({ ...prev, isLoading: false, loadingMessage: undefined }));
            throw error;
        }
    }, [router]);

    /**
     * Registra un nuevo usuario
     */
    const register = useCallback(async (data: RegisterRequest) => {
        try {
            setState((prev) => ({ ...prev, isLoading: true, loadingMessage: 'Registrando usuario...' }));

            await authService.register(data);

            // Después del registro, hacer login automáticamente
            await login(data.email, data.password);
        } catch (error) {
            setState((prev) => ({ ...prev, isLoading: false, loadingMessage: undefined }));
            throw error;
        }
    }, [login]);

    /**
     * Cierra la sesión del usuario
     */
    const logout = useCallback(async () => {
        setState((prev) => ({ ...prev, isLoading: true, loadingMessage: 'Cerrando sesión...' }));

        // Simular delay de 2 segundos
        await new Promise(resolve => setTimeout(resolve, 2000));

        authService.logout();

        setState({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
            loadingMessage: undefined,
        });

        toast.success('Sesión cerrada correctamente');
        router.push('/auth/login');
    }, [router]);

    /**
     * Refresca el access token
     */
    const refreshAccessToken = useCallback(async (): Promise<boolean> => {
        try {
            if (!state.refreshToken) {
                return false;
            }

            const response = await authService.refreshToken(state.refreshToken);

            setState((prev) => ({
                ...prev,
                token: response.access_token,
            }));

            return true;
        } catch (error) {
            console.error('Error refreshing token:', error);
            logout();
            return false;
        }
    }, [state.refreshToken, logout]);

    const value: AuthContextType = {
        ...state,
        login,
        register,
        logout,
        refreshAccessToken,
    };

    return (
        <AuthContext.Provider value={value}>
            {state.isLoading && state.loadingMessage && (
                <FullScreenLoader message={state.loadingMessage} />
            )}
            {children}
        </AuthContext.Provider>
    );
}

/**
 * Hook personalizado para usar el contexto de autenticación
 */
export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
