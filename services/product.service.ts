import apiClient from '@/lib/api-client';
import {
    Producto, ProductoCreate, ProductoUpdate, ProductoStockUpdate,
    PrecioEscala, PrecioEscalaCreate, PrecioEscalaUpdate
} from '@/types/inventory';

export const productService = {
    // Products
    getProducts: async (params?: {
        limit?: number;
        offset?: number;
        nombre?: string;
        activo?: boolean;
        proveedor?: number;
        sort?: string;
        order?: string;
    }): Promise<{ items: Producto[], meta: any }> => {
        const response = await apiClient.get<{ items: Producto[], meta: any }>('/productos', { params });
        return response.data;
    },

    searchProducts: async (query: string): Promise<Producto[]> => {
        const response = await apiClient.get<{ items: Producto[], meta: any }>('/productos', {
            params: { nombre: query, limit: 10 }
        });
        return response.data.items;
    },

    getProduct: async (id: number): Promise<{ producto: Producto, proveedor: any }> => {
        const response = await apiClient.get<{ producto: Producto, proveedor: any }>(`/productos/${id}`);
        return response.data;
    },

    createProduct: async (data: ProductoCreate): Promise<Producto> => {
        const response = await apiClient.post<Producto>('/productos', data);
        return response.data;
    },

    updateProduct: async (id: number, data: ProductoUpdate): Promise<Producto> => {
        const response = await apiClient.put<Producto>(`/productos/${id}`, data);
        return response.data;
    },

    deleteProduct: async (id: number): Promise<boolean> => {
        const response = await apiClient.delete<boolean>(`/productos/${id}`);
        return response.data;
    },

    adjustStock: async (id: number, data: ProductoStockUpdate): Promise<boolean> => {
        const response = await apiClient.patch<boolean>(`/productos/${id}/stock`, data);
        return response.data;
    },

    // Scales (Formats)
    getScales: async (productId: number): Promise<PrecioEscala[]> => {
        const response = await apiClient.get<PrecioEscala[]>(`/productos/${productId}/escala`);
        return response.data;
    },

    createScale: async (productId: number, data: PrecioEscalaCreate): Promise<PrecioEscala> => {
        const response = await apiClient.post<PrecioEscala>(`/productos/${productId}/precios-escala`, data);
        return response.data;
    },

    deleteScale: async (scaleId: number): Promise<boolean> => {
        const response = await apiClient.delete<boolean>(`/precios-escala/${scaleId}`);
        return response.data;
    }
};
