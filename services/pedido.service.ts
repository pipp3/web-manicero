import apiClient from '@/lib/api-client';
import {
    Pedido,
    PedidoCreate,
    PedidoUpdate,
    PedidoListResponse,
} from '@/types/pedido';

/**
 * Service for Pedidos (Orders) operations
 * Single Responsibility: Handles all order-related API communications
 */
class PedidoService {
    private readonly BASE_ENDPOINT = '/pedidos';

    /**
     * Get a list of orders with optional filters
     * @param params - Optional query parameters for filtering and pagination
     * @returns Promise with paginated orders list
     */
    async getOrders(params?: {
        page?: number;
        limit?: number;
        estado?: string;
        canal?: string;
        id_cliente?: number;
        fecha_desde?: string;
        fecha_hasta?: string;
        sort?: string;
        order?: string;
    }): Promise<PedidoListResponse> {
        const response = await apiClient.get<PedidoListResponse>(
            this.BASE_ENDPOINT,
            { params }
        );
        return response.data;
    }

    /**
     * Get a single order by ID
     * @param id - Order ID
     * @returns Promise with order details
     */
    async getOrder(id: number): Promise<Pedido> {
        const response = await apiClient.get<any>(
            `${this.BASE_ENDPOINT}/${id}`
        );

        const data = response.data;

        // Map backend response to Pedido interface
        const pedido: Pedido = {
            ...data.pedido,
            detalles: data.detalles,
            courier: data.courier,
            // If cliente is null but we have nombre_cliente in pedido, create a partial cliente object
            cliente: data.cliente || (data.pedido.nombre_cliente ? {
                id_usuario: data.pedido.id_cliente,
                nombre: data.pedido.nombre_cliente,
                email: '', // Not available in this view if client is null
                rol: 'cliente',
                estado: true
            } : undefined),
            // Map payment fields from backend response
            pago_estado: data.pedido.pago_estado,
            pago_metodo_pago: data.pedido.pago_metodo_pago,
            // Ensure all monetary fields are available
            sub_total: data.pedido.sub_total,
            subtotal: data.pedido.subtotal ?? data.pedido.sub_total,
            descuento_total: data.pedido.descuento_total,
            total: data.pedido.total
        };

        return pedido;
    }

    /**
     * Create a new order
     * @param data - Order creation data
     * @returns Promise with created order
     */
    async createOrder(data: PedidoCreate): Promise<Pedido> {
        const response = await apiClient.post<any>(
            this.BASE_ENDPOINT,
            data
        );

        // Log response for debugging
        console.log('Create Order Response:', response.data);

        const responseData = response.data;

        // Handle the nested structure: { message, id_pedido, pedido: { pedido: {...}, detalles: [...] } }
        if (responseData.pedido && responseData.pedido.pedido) {
            const innerData = responseData.pedido;

            const pedido: Pedido = {
                ...innerData.pedido,
                detalles: innerData.detalles,
                // Map other fields if necessary to match Pedido interface fully
                // Ensure numeric fields are numbers
                total: Number(innerData.pedido.total),
                subtotal: innerData.pedido.subtotal ? Number(innerData.pedido.subtotal) : undefined,
            };
            return pedido;
        }

        // Fallback for flat structure or if the above check fails
        return response.data;
    }

    /**
     * Update an existing order
     * @param id - Order ID
     * @param data - Order update data
     * @returns Promise with updated order
     */
    async updateOrder(id: number, data: PedidoUpdate): Promise<Pedido> {
        const response = await apiClient.put<Pedido>(
            `${this.BASE_ENDPOINT}/${id}`,
            data
        );
        return response.data;
    }

    /**
     * Annul (cancel) an order
     * @param id - Order ID
     * @returns Promise indicating success
     */
    async annulOrder(id: number): Promise<void> {
        await apiClient.delete(`${this.BASE_ENDPOINT}/${id}`);
    }

    /**
     * Toggle payment status of an order
     * @param id - Order ID
     * @returns Promise with updated order
     */
    async togglePaymentStatus(id: number): Promise<Pedido> {
        const response = await apiClient.put<Pedido>(
            `${this.BASE_ENDPOINT}/${id}/pagar`
        );
        return response.data;
    }

    /**
     * Add details (products) to an existing order
     * @param id - Order ID
     * @param items - List of items to add
     * @returns Promise with updated order
     */
    async addOrderDetails(id: number, items: { id_producto: number; cantidad: number }[]): Promise<any> {
        const response = await apiClient.post<any>(
            `${this.BASE_ENDPOINT}/${id}/detalles`,
            items
        );
        return response.data;
    }

    /**
     * Update a specific order detail line
     * @param idDetalle - Detail ID
     * @param data - Update data (quantity, product)
     * @returns Promise with updated detail
     */
    async updateOrderDetail(idDetalle: number, data: { cantidad: number; id_producto?: number }): Promise<any> {
        const response = await apiClient.put<any>(
            `${this.BASE_ENDPOINT}/detalles/${idDetalle}`,
            data
        );
        return response.data;
    }

    /**
     * Delete a specific order detail line
     * @param idDetalle - Detail ID
     * @returns Promise indicating success
     */
    async deleteOrderDetail(idDetalle: number): Promise<void> {
        await apiClient.delete(`${this.BASE_ENDPOINT}/detalles/${idDetalle}`);
    }

    /**
     * Get orders for a specific customer
     * @param clienteId - Customer ID
     * @param limit - Maximum number of orders to return
     * @returns Promise with customer's orders
     */
    async getOrdersByCustomer(
        clienteId: number,
        limit: number = 10
    ): Promise<Pedido[]> {
        const response = await apiClient.get<PedidoListResponse>(
            this.BASE_ENDPOINT,
            {
                params: {
                    id_cliente: clienteId,
                    limit,
                    page: 1
                },
            }
        );
        return response.data.items;
    }

    /**
     * Get recent orders
     * @param limit - Maximum number of orders to return
     * @returns Promise with recent orders
     */
    async getRecentOrders(limit: number = 20): Promise<Pedido[]> {
        const response = await apiClient.get<PedidoListResponse>(
            this.BASE_ENDPOINT,
            {
                params: {
                    limit,
                    page: 1,
                    sort: 'fecha',
                    order: 'desc'
                },
            }
        );
        return response.data.items;
    }
}

// Export singleton instance
export const pedidoService = new PedidoService();
