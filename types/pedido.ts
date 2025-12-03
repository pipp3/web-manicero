/**
 * Type definitions for Pedidos (Orders)
 * Defines interfaces for order creation, management, and cart operations
 */

import { User } from './auth';

// Order status enum
export type PedidoEstado = 'pendiente' | 'preparando' | 'enviado' | 'entregado' | 'cancelado';

// Sales channel enum
export type CanalVenta = 'presencial' | 'whatsapp';

// Courier/shipping method enum
export type MetodoEnvio = 'presencial' | 'starken' | 'varmontt' | 'chevalier';

// Payment method enum
export type MetodoPago = 'efectivo' | 'transferencia' | 'tarjeta';

/**
 * Cart item interface
 * Used in the UI to display and manage products before creating an order
 */
export interface CartItem {
    id_producto: number;
    nombre: string;
    cantidad: number;
    precio_unitario: number;
    precio_por_mayor: number;
    stock_actual: number;
    precio_aplicado: number;
    subtotal: number;
    descuento_linea: number;
}

/**
 * Order detail line item
 * Used when submitting order to backend
 */
export interface PedidoDetalle {
    id_producto: number;
    cantidad: number;
    precio_unitario?: number; // Backend may calculate this
}

/**
 * Full order detail with product info
 * Returned from backend with complete information
 */
export interface PedidoDetalleCompleto {
    id_detalle: number;
    id_pedido: number;
    id_producto: number;
    cantidad: number;
    precio_unitario: number;
    subtotal: number;
    nombre_producto?: string;
    producto?: {
        nombre: string;
        descripcion?: string;
    };
}

/**
 * Order creation request
 * Sent to backend when creating a new order
 */
export interface PedidoCreate {
    id_cliente: number;
    canal: CanalVenta;
    direccion_envio: string;
    metodo_pago: MetodoPago;
    descuento_manual?: number;
    detalles: PedidoDetalle[];
}

/**
 * Complete order entity
 * Returned from backend with all order information
 */
export interface Pedido {
    id_pedido: number;
    id_cliente: number;
    nombre_cliente?: string;
    fecha_pedido: string;
    estado: PedidoEstado;
    total: number;
    direccion_envio?: string;
    canal: CanalVenta;
    metodo_pago?: MetodoPago;
    descuento_manual?: number;
    cliente?: User;
    courier?: string;
    detalles?: PedidoDetalleCompleto[];
    subtotal?: number;
    descuento_total?: number;
    // Payment information from pago table
    pago_estado?: string;
    pago_metodo_pago?: string;
    sub_total?: number; // Alternative field name for subtotal
}

/**
 * Order update request
 * Used for updating order status or details
 */
export interface PedidoUpdate {
    estado?: PedidoEstado;
    direccion_envio?: string;
    metodo_pago?: MetodoPago;
    descuento_manual?: number;
}

/**
 * Order list response
 * Paginated list of orders from backend
 */
export interface PedidoListResponse {
    items: Pedido[];
    meta: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
        sort: string;
        order: string;
    };
}

export interface DetalleUpdate {
    id_producto?: number;
    cantidad: number;
    // Price is handled by backend
}

export interface PedidoCreateDetalle {
    id_producto: number;
    cantidad: number;
}

/**
 * Cart summary calculations
 * Used to display totals in the OrderSummary component
 */
export interface CartSummary {
    subtotal: number;
    descuento_automatico: number;
    descuento_manual: number;
    descuento_total: number;
    total: number;
}
