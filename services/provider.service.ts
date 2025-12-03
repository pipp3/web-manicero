import apiClient from '@/lib/api-client';
import { Proveedor, ProveedorCreate, ProveedorUpdate } from '@/types/purchase'; // Assuming types are here or need to be moved/created

// If types are not in purchase.ts, we might need to define them or move them to a shared types file.
// For now I'll assume they are compatible or I'll define them here if missing.

export const providerService = {
    getProviders: async (params?: { limit?: number; offset?: number; activo?: boolean }): Promise<Proveedor[]> => {
        const response = await apiClient.get<Proveedor[]>('/proveedores', { params });
        return response.data;
    },

    getProvider: async (id: number): Promise<Proveedor> => {
        const response = await apiClient.get<Proveedor>(`/proveedores/${id}`);
        return response.data;
    },

    createProvider: async (data: ProveedorCreate): Promise<Proveedor> => {
        const response = await apiClient.post<Proveedor>('/proveedores', data);
        return response.data;
    },

    updateProvider: async (id: number, data: ProveedorUpdate): Promise<Proveedor> => {
        const response = await apiClient.put<Proveedor>(`/proveedores/${id}`, data);
        return response.data;
    },

    deleteProvider: async (id: number): Promise<boolean> => {
        const response = await apiClient.delete<boolean>(`/proveedores/${id}`);
        return response.data;
    }
};
