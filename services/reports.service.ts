import apiClient from '@/lib/api-client';
import { VentasReporte, ProductoTop, ClienteTop, ProveedorTop, MargenProducto, ProductoStockBajo, VentasDia } from '@/types/reports';

export const reportsService = {
    getVentas: async (fechaInicio?: string, fechaFin?: string): Promise<VentasReporte[]> => {
        const params: any = {};
        if (fechaInicio) params.fecha_inicio = fechaInicio;
        if (fechaFin) params.fecha_fin = fechaFin;

        const response = await apiClient.get<VentasReporte[]>('/reportes/ventas', { params });
        return response.data;
    },

    getProductosMasVendidos: async (limit: number = 10): Promise<ProductoTop[]> => {
        const response = await apiClient.get<ProductoTop[]>('/reportes/ventas-productos', {
            params: { limit }
        });
        return response.data;
    },

    getClientesTop: async (limit: number = 10): Promise<ClienteTop[]> => {
        const response = await apiClient.get<ClienteTop[]>('/reportes/clientes', {
            params: { limit }
        });
        return response.data;
    },

    getProveedoresTop: async (limit: number = 10): Promise<ProveedorTop[]> => {
        const response = await apiClient.get<ProveedorTop[]>('/reportes/proveedores', {
            params: { limit }
        });
        return response.data;
    },

    getMargenProductos: async (limit: number = 50, offset: number = 0, nombre?: string): Promise<{ data: MargenProducto[], total: number }> => {
        const params: any = { limit, offset };
        if (nombre) params.nombre = nombre;
        const response = await apiClient.get<{ data: MargenProducto[], total: number }>('/reportes/margen-productos', { params });
        return response.data;
    },

    getStockBajo: async (limit: number = 50, offset: number = 0): Promise<{ data: ProductoStockBajo[], total: number }> => {
        const response = await apiClient.get<{ data: ProductoStockBajo[], total: number }>('/reportes/stock-bajo', {
            params: { limit, offset }
        });
        return response.data;
    },

    getVentasDias: async (fechaInicio?: string, fechaFin?: string): Promise<VentasDia[]> => {
        const params: any = {};
        if (fechaInicio) params.fecha_inicio = fechaInicio;
        if (fechaFin) params.fecha_fin = fechaFin;
        const response = await apiClient.get<VentasDia[]>('/reportes/ventas-dias', { params });
        return response.data;
    }
};
