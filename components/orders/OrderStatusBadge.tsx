import React from 'react';
import { PedidoEstado } from '@/types/pedido';

interface OrderStatusBadgeProps {
    status: PedidoEstado;
    className?: string;
}

const statusConfig: Record<PedidoEstado, { label: string; className: string }> = {
    pendiente: {
        label: 'Pendiente',
        className: 'badge-warning text-white',
    },
    preparando: {
        label: 'Preparando',
        className: 'badge-info text-white',
    },
    enviado: {
        label: 'Enviado',
        className: 'badge-primary text-white',
    },
    entregado: {
        label: 'Entregado',
        className: 'badge-success text-white',
    },
    cancelado: {
        label: 'Cancelado',
        className: 'badge-error text-white',
    },
};

export default function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
    const config = statusConfig[status] || {
        label: status,
        className: 'badge-ghost',
    };

    return (
        <span className={`badge ${config.className} gap-2 ${className || ''}`}>
            {config.label}
        </span>
    );
}
