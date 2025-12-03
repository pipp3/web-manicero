export interface Proveedor {
    id_proveedor: number;
    nombre: string;
    rut: string;
    telefono: string;
    email: string;
    activo: boolean;
}

export interface ProveedorCreate {
    nombre: string;
    rut: string;
    telefono?: string;
    email?: string;
    activo?: boolean;
}

export interface ProveedorUpdate {
    nombre?: string;
    rut?: string;
    telefono?: string;
    email?: string;
    activo?: boolean;
}

export interface Producto {
    id_producto: number;
    nombre: string;
    precio_unitario: number;
    stock_actual: number;
    // Add other fields if necessary
}

export interface DetalleCompra {
    id_detalle: number;
    id_compra: number;
    id_producto: number;
    cantidad: number;
    costo_unitario: number;
    subtotal: number;
    producto?: Producto; // Optional, might be populated in some views
}

export interface Compra {
    id_compra: number;
    id_proveedor: number;
    id_usuario?: number;
    fecha: string;
    numero_factura: string;
    total: number;
    observaciones?: string;
    estado: string;
    detalles?: DetalleCompra[];
    proveedor?: Proveedor; // Optional, might be populated in list view
    usuario?: { nombre: string }; // Optional
}

export interface DetalleCompraCreate {
    id_producto: number;
    cantidad: number;
    costo_unitario: number;
    subtotal: number;
}

export interface CompraCreate {
    id_proveedor: number;
    id_usuario?: number;
    fecha: string;
    numero_factura: string;
    total: number;
    observaciones?: string;
    estado: string;
    detalles: DetalleCompraCreate[];
}

export interface CompraUpdate {
    id_proveedor?: number;
    fecha?: string;
    numero_factura?: string;
    total?: number;
    observaciones?: string;
    estado?: string;
}
