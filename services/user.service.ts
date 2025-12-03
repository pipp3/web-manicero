import apiClient from '@/lib/api-client';
import { User } from '@/types/auth';

// Definir tipos específicos para este servicio si no existen en @/types/auth
// Asumo que User ya existe, pero necesito definir UserCreate y UserUpdate si son diferentes
// Basado en los schemas del backend:

export interface UserCreate {
    nombre: string;
    email: string;
    telefono: string;
    rol: string;
    direccion?: string;
    comuna?: string;
    ciudad?: string;
    activo?: boolean;
    password: string;
}

export interface UserUpdate {
    nombre?: string;
    email?: string;
    telefono?: string;
    rol?: string;
    direccion?: string;
    comuna?: string;
    ciudad?: string;
    activo?: boolean;
}

export interface UserFilters {
    skip?: number;
    limit?: number;
    nombre?: string;
    email?: string;
    rol?: string;
    activo?: boolean;
}

/**
 * Servicio para la gestión de usuarios.
 * Responsabilidad única: Comunicarse con los endpoints de usuarios de la API.
 */
class UserService {
    private readonly BASE_ENDPOINT = '/usuarios';

    /**
     * Obtiene una lista de usuarios con filtros opcionales.
     */
    async getUsers(filters?: UserFilters): Promise<User[]> {
        const params = new URLSearchParams();

        // Default pagination
        params.append('skip', (filters?.skip ?? 0).toString());
        params.append('limit', (filters?.limit ?? 10).toString());

        if (filters) {
            if (filters.nombre) params.append('nombre', filters.nombre);
            if (filters.email) params.append('email', filters.email);
            if (filters.rol) params.append('rol', filters.rol);
            if (filters.activo !== undefined) params.append('activo', filters.activo.toString());
        }

        const response = await apiClient.get<User[]>(`${this.BASE_ENDPOINT}/?${params.toString()}`);
        return response.data;
    }

    /**
     * Obtiene un usuario por su ID.
     */
    async getUser(id: number): Promise<User> {
        const response = await apiClient.get<User>(`${this.BASE_ENDPOINT}/${id}`);
        return response.data;
    }

    /**
     * Crea un nuevo usuario.
     */
    async createUser(data: UserCreate): Promise<User> {
        const response = await apiClient.post<User>(`${this.BASE_ENDPOINT}/`, data);
        return response.data;
    }

    /**
     * Actualiza un usuario existente.
     * Nota: No incluye actualización de contraseña.
     */
    async updateUser(id: number, data: UserUpdate): Promise<User> {
        const response = await apiClient.put<User>(`${this.BASE_ENDPOINT}/${id}`, data);
        return response.data;
    }

    /**
     * Busca usuarios en tiempo real.
     */
    async searchUsers(query: string, limit: number = 10): Promise<User[]> {
        const params = new URLSearchParams();
        params.append('q', query);
        params.append('limit', limit.toString());

        const response = await apiClient.get<User[]>(`${this.BASE_ENDPOINT}/search?${params.toString()}`);
        return response.data;
    }

    /**
     * Busca un usuario específico por email.
     * Usa el endpoint /search para encontrar coincidencias exactas.
     *
     * @param email - Email del usuario a buscar
     * @returns Usuario encontrado o null si no existe
     */
    async getUserByEmail(email: string): Promise<User | null> {
        const response = await apiClient.get<User[]>(`${this.BASE_ENDPOINT}/search?q=${encodeURIComponent(email)}&limit=1`);

        // Verificar que el email coincida exactamente (el endpoint busca por nombre O email)
        if (response.data && response.data.length > 0) {
            const user = response.data.find(u => u.email.toLowerCase() === email.toLowerCase());
            return user || null;
        }

        return null;
    }

    /**
     * Elimina un usuario por su ID.
     */
    async deleteUser(id: number): Promise<void> {
        await apiClient.delete(`${this.BASE_ENDPOINT}/${id}`);
    }
}

export const userService = new UserService();
