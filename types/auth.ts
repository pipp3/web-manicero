// Types para autenticación y usuario
export interface User {
    id_usuario: number;
    nombre: string;
    email: string;
    rol: 'admin' | 'vendedor' | 'inventario' | 'cliente';
    telefono?: string;
    direccion?: string;
    comuna?: string;
    ciudad?: string;
    activo?: boolean;
    fecha_registro?: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    nombre: string;
    rol: string;
    telefono: string;
    direccion?: string;
    comuna?: string;
    ciudad?: string;
}

export interface LoginResponse {
    token: string;
    exp: number;
    refresh_token: string;
    user: User;
}

export interface RefreshTokenRequest {
    refresh_token: string;
}

export interface RefreshTokenResponse {
    access_token: string;
    exp: number;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    loadingMessage?: string;
}

export interface AuthContextType extends AuthState {
    login: (email: string, password: string) => Promise<void>;
    register: (data: RegisterRequest) => Promise<void>;
    logout: () => void;
    refreshAccessToken: () => Promise<boolean>;
}
