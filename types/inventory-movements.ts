export interface MovimientoInventario {
    id_movimiento: number;
    id_producto: number;
    tipo: 'ENTRADA' | 'SALIDA' | 'AJUSTE';
    cantidad: number;
    motivo: string;
    referencia?: string;
    fecha: string;
    // Joined data
    producto_nombre?: string;
    usuario_nombre?: string;
}

export interface MovimientoInventarioFilters {
    id_producto?: number;
    tipo?: 'ENTRADA' | 'SALIDA' | 'AJUSTE';
    fecha_inicio?: string;
    fecha_fin?: string;
    limit?: number;
    offset?: number;
}
