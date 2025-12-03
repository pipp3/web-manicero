import apiClient from '@/lib/api-client';
import { MovimientoInventario, MovimientoInventarioFilters } from '@/types/inventory-movements';

export const movementService = {
    getMovements: async (filters?: MovimientoInventarioFilters): Promise<MovimientoInventario[]> => {
        const response = await apiClient.get<MovimientoInventario[]>('/inventario/movimientos', { params: filters });
        return response.data;
    },

    getMovement: async (id: number): Promise<MovimientoInventario> => {
        const response = await apiClient.get<MovimientoInventario>(`/inventario/movimientos/${id}`);
        return response.data;
    }
};
