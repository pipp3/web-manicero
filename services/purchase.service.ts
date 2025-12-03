import apiClient from '@/lib/api-client';
import { Compra, CompraCreate, CompraUpdate, Proveedor, Producto } from '@/types/purchase';

export const purchaseService = {
    // Purchases
    getPurchases: async (limit = 100, offset = 0): Promise<Compra[]> => {
        const response = await apiClient.get<Compra[]>('/compras', { params: { limit, offset } });
        return response.data;
    },

    getPurchase: async (id: number): Promise<Compra> => {
        const response = await apiClient.get<Compra>(`/compras/${id}`);
        return response.data;
    },

    createPurchase: async (data: CompraCreate): Promise<Compra> => {
        const response = await apiClient.post<Compra>('/compras', data);
        return response.data;
    },

    updatePurchase: async (id: number, data: CompraUpdate): Promise<Compra> => {
        const response = await apiClient.put<Compra>(`/compras/${id}`, data);
        return response.data;
    },

    voidPurchase: async (id: number): Promise<boolean> => {
        const response = await apiClient.delete<boolean>(`/compras/${id}`);
        return response.data;
    },

    // Providers
    getProviders: async (): Promise<Proveedor[]> => {
        const response = await apiClient.get<Proveedor[]>('/proveedores');
        return response.data;
    },

    // Details
    createDetail: async (id_compra: number, data: any): Promise<any> => {
        const response = await apiClient.post<any>(`/compras/${id_compra}/detalles`, data);
        return response.data;
    },

    updateDetail: async (id_detalle: number, data: any): Promise<any> => {
        const response = await apiClient.put<any>(`/compras/detalles/${id_detalle}`, data);
        return response.data;
    },

    deleteDetail: async (id_detalle: number): Promise<boolean> => {
        const response = await apiClient.delete<boolean>(`/compras/detalles/${id_detalle}`);
        return response.data;
    },

    // Products (Helper for selection)
    getProducts: async (): Promise<any[]> => {
        // Assuming there is a products endpoint. Adjust return type as needed.
        const response = await apiClient.get<any>('/productos', { params: { limit: 1000, activo: true } });
        return response.data.items;
    }
};
