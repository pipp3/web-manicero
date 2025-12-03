export interface VentasReporte {
    fecha: string;
    total_ventas: number;
    cantidad_pedidos: number;
}

export interface ProductoTop {
    id_producto: number;
    nombre: string;
    cantidad_vendida: number;
    total_vendido: number;
}

export interface ClienteTop {
    id_cliente: number;
    nombre: string;
    email?: string;
    total_compras: number;
    cantidad_pedidos: number;
}

export interface ProveedorTop {
    id_proveedor: number;
    nombre: string;
    total_compras: number;
    cantidad_compras: number;
}

export interface MargenProducto {
    id_producto: number;
    nombre: string;
    precio_unitario: number;
    costo_unitario: number;
    margen_clp: number;
    margen_porcentaje: number;
}

export interface ProductoStockBajo {
    id_producto: number;
    nombre: string;
    stock_actual: number;
    stock_minimo: number;
}

export interface VentasDia {
    fecha: string;
    cantidad_ventas: number;
}
