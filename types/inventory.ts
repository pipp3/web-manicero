export interface Producto {
    id_producto: number;
    nombre: string;
    descripcion?: string;
    precio_unitario: number;
    precio_por_mayor: number;
    costo_unitario: number;
    stock_actual: number;
    id_proveedor: number;
    activo: boolean;
    categoria: string;
    proveedor?: { nombre: string }; // Optional for list view
}

export interface ProductoCreate {
    nombre: string;
    descripcion?: string;
    precio_unitario: number;
    precio_por_mayor: number;
    costo_unitario: number;
    stock_actual: number;
    id_proveedor: number;
    activo?: boolean;
    categoria: string;
}

export interface ProductoUpdate {
    nombre?: string;
    descripcion?: string;
    precio_unitario?: number;
    precio_por_mayor?: number;
    costo_unitario?: number;
    id_proveedor?: number;
    activo?: boolean;
    categoria?: string;
}

export interface ProductoStockUpdate {
    cantidad: number;
    tipo: 'ENTRADA' | 'SALIDA';
    motivo: string;
}

export interface PrecioEscala {
    id_escala: number;
    id_producto: number;
    cantidad_minima: number;
}

export interface PrecioEscalaCreate {
    id_producto: number;
    cantidad_minima: number;
}

export interface PrecioEscalaUpdate {
    cantidad_minima?: number;
}
