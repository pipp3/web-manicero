import React from 'react';
import { Pedido } from '@/types/pedido';
import OrderStatusBadge from './OrderStatusBadge';
import OrderActions from './OrderActions';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface OrdersTableProps {
    orders: Pedido[];
    isLoading: boolean;
}

export default function OrdersTable({ orders, isLoading }: OrdersTableProps) {
    if (isLoading) {
        return (
            <div className="w-full flex justify-center p-8">
                <span className="loading loading-spinner loading-lg text-primary"></span>
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div className="text-center p-8 bg-base-200 rounded-lg">
                <p className="text-base-content/70">No se encontraron pedidos.</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto bg-base-100 rounded-lg shadow">
            <table className="table w-full">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Cliente</th>
                        <th>Fecha</th>
                        <th>Canal</th>
                        <th>Estado</th>
                        <th className="text-right">Total</th>
                        <th className="text-center">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.map((order) => (
                        <tr key={order.id_pedido} className="hover">
                            <td className="font-mono font-bold">#{order.id_pedido}</td>
                            <td>
                                <div className="font-semibold">
                                    {order.nombre_cliente || `ID: ${order.id_cliente}`}
                                </div>
                            </td>
                            <td>
                                {format(new Date(order.fecha_pedido), 'dd MMM yyyy HH:mm', {
                                    locale: es,
                                })}
                            </td>
                            <td className="capitalize">{order.canal}</td>
                            <td>
                                <OrderStatusBadge status={order.estado} />
                            </td>
                            <td className="text-right font-mono">
                                ${order.total.toLocaleString('es-CL')}
                            </td>
                            <td className="text-center">
                                <OrderActions orderId={order.id_pedido} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
