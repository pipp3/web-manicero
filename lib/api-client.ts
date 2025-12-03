import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { toast } from 'react-hot-toast';

// Configuración base de la API
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000') + '/api/v1';

// Crear instancia de axios
const apiClient: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

// Interceptor para agregar el token a las peticiones
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('access_token');
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error: AxiosError) => {
        return Promise.reject(error);
    }
);

// Interceptor para manejar errores de autenticación y globales
apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // Manejo de errores globales
        if (error.response) {
            const { status, data } = error.response;
            const errorMessage = (data as any)?.detail || 'Ocurrió un error inesperado';

            // No mostrar toast para 401 en login (se maneja en el componente)
            // Ni para intentos de refresh fallidos
            if (status !== 401 || (originalRequest.url?.includes('/login') && !originalRequest.url?.includes('/refresh'))) {
                // Opcional: Mostrar toast para otros errores
                // toast.error(errorMessage);
            }

            if (status === 403) {
                toast.error('No tienes permisos para realizar esta acción');
            } else if (status === 404) {
                // toast.error('Recurso no encontrado');
            } else if (status >= 500) {
                toast.error('Error del servidor. Por favor intenta más tarde.');
            }
        } else if (error.request) {
            toast.error('No se pudo conectar con el servidor');
        }

        // Si el error es 401 y no es un retry, intentar refrescar el token
        // Ignorar 401 en el login para que el componente maneje el error
        if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/login')) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refresh_token');
                if (!refreshToken) {
                    throw new Error('No refresh token available');
                }

                // Llamar al endpoint de refresh
                // Nota: API_BASE_URL ya incluye /api/v1
                const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
                    refresh_token: refreshToken,
                });

                const { access_token } = response.data;
                localStorage.setItem('access_token', access_token);

                // Reintentar la petición original con el nuevo token
                if (originalRequest.headers) {
                    originalRequest.headers.Authorization = `Bearer ${access_token}`;
                }
                return apiClient(originalRequest);
            } catch (refreshError) {
                // Si falla el refresh, limpiar tokens y redirigir al login
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                localStorage.removeItem('user');
                window.location.href = '/auth/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;
