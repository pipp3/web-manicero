'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { pedidoService } from '@/services/pedido.service';
import { Pedido, PedidoDetalleCompleto, PedidoEstado } from '@/types/pedido';
import OrderStatusBadge from '@/components/orders/OrderStatusBadge';
import AddProductModal from '@/components/orders/AddProductModal';
import EditDetailModal from '@/components/orders/EditDetailModal';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { formatCurrency } from '@/lib/formatters';
import {
    ArrowLeftIcon,
    PencilSquareIcon,
    TrashIcon,
    PlusIcon,
} from '@heroicons/react/24/outline';
import Link from 'next/link';

export default function OrderDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = parseInt(params.id as string);

    const [order, setOrder] = useState<Pedido | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditingShipping, setIsEditingShipping] = useState(false);
    const [shippingData, setShippingData] = useState({
        direccion_envio: '',
        courier_tracking: '',
    });

    // Modals state
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editDetail, setEditDetail] = useState<{
        id_detalle: number;
        id_producto: number;
        nombre_producto: string;
        cantidad: number;
    } | null>(null);

    const fetchOrder = useCallback(async () => {
        try {
            const data = await pedidoService.getOrder(id);
            setOrder(data);
            setShippingData({
                direccion_envio: data.direccion_envio || '',
                courier_tracking: data.courier || '', // Assuming courier field holds tracking or name
            });
        } catch (error) {
            console.error('Error fetching order:', error);
            toast.error('Error al cargar el pedido');
            router.push('/dashboard/orders');
        } finally {
            setIsLoading(false);
        }
    }, [id, router]);

    useEffect(() => {
        if (id) {
            fetchOrder();
        }
    }, [id, fetchOrder]);

    const handleStatusChange = async (newStatus: PedidoEstado) => {
        if (!order) return;
        try {
            await pedidoService.updateOrder(order.id_pedido, { estado: newStatus });
            toast.success(`Estado actualizado a ${newStatus}`);
            fetchOrder();
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Error al actualizar estado');
        }
    };

    const handleUpdateShipping = async () => {
        if (!order) return;
        try {
            await pedidoService.updateOrder(order.id_pedido, {
                direccion_envio: shippingData.direccion_envio,
                // courier: shippingData.courier_tracking // Backend expects specific structure or field?
                // Checking backend: payload.datos_courier -> update_data["courier"] = payload.datos_courier.get("tracking")
                // So we need to send datos_courier: { tracking: ... }
                // But wait, type definition says datos_courier: any.
                // Let's check backend implementation again.
                // Backend: update_data["courier"] = payload.datos_courier.get("tracking", existing.get("courier", ""))
                // So we should send { datos_courier: { tracking: value } }
            } as any); // Type assertion needed if types are not perfectly aligned yet

            // Actually let's do it properly with any for now to be safe with the structure
            await pedidoService.updateOrder(order.id_pedido, {
                direccion_envio: shippingData.direccion_envio,
                // @ts-ignore
                datos_courier: { tracking: shippingData.courier_tracking }
            });

            toast.success('Información de envío actualizada');
            setIsEditingShipping(false);
            fetchOrder();
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Error al actualizar envío');
        }
    };

    const handleAnnulOrder = async () => {
        if (!order) return;
        if (!window.confirm('¿Estás seguro de que deseas anular este pedido? Esta acción revertirá el stock.')) {
            return;
        }
        try {
            await pedidoService.annulOrder(order.id_pedido);
            toast.success('Pedido anulado exitosamente');
            fetchOrder();
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Error al anular pedido');
        }
    };

    const handleAddProduct = async (productId: number, quantity: number) => {
        if (!order) return;
        try {
            await pedidoService.addOrderDetails(order.id_pedido, [
                { id_producto: productId, cantidad: quantity },
            ]);
            toast.success('Producto agregado exitosamente');
            fetchOrder();
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Error al agregar producto');
        }
    };

    const handleUpdateDetail = async (idDetalle: number, data: { cantidad: number; id_producto?: number }) => {
        try {
            await pedidoService.updateOrderDetail(idDetalle, data);
            toast.success('Detalle actualizado exitosamente');
            fetchOrder();
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Error al actualizar detalle');
        }
    };

    const handleDeleteDetail = async (idDetalle: number) => {
        if (!window.confirm('¿Eliminar este producto del pedido?')) return;
        try {
            await pedidoService.deleteOrderDetail(idDetalle);
            toast.success('Producto eliminado');
            fetchOrder();
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Error al eliminar producto');
        }
    };

    const handleTogglePayment = async () => {
        if (!order) return;
        try {
            await pedidoService.togglePaymentStatus(order.id_pedido);
            toast.success('Estado del pago actualizado');
            window.location.reload();
        } catch (error: any) {
            toast.error(error.response?.data?.detail || 'Error al actualizar estado del pago');
        }
    };



    if (isLoading) {
        return (
            <div className="w-full h-screen flex justify-center items-center">
                <span className="loading loading-spinner loading-lg text-primary"></span>
            </div>
        );
    }

    if (!order) return null;

    const isEditable = !['enviado', 'entregado', 'cancelado', 'anulado'].includes(order.estado);

    return (
        <div className="container mx-auto p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/orders" className="btn btn-circle btn-ghost">
                        <ArrowLeftIcon className="w-6 h-6" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-3">
                            Pedido #{order.id_pedido}
                            <OrderStatusBadge className="text-white" status={order.estado} />
                        </h1>
                        <p className="text-base-content/70">
                            {(() => {
                                try {
                                    return order.fecha_pedido
                                        ? format(new Date(order.fecha_pedido), "dd 'de' MMMM, yyyy HH:mm", { locale: es })
                                        : 'Fecha no disponible';
                                } catch (e) {
                                    return 'Fecha inválida';
                                }
                            })()}
                        </p>
                    </div>
                </div>

                <div className="flex gap-2">
                    <select
                        className="select select-bordered select-sm bg-blue-600 text-white"
                        value={order.estado}
                        onChange={(e) => handleStatusChange(e.target.value as PedidoEstado)}
                    >
                        <option value="pendiente">Pendiente</option>
                        <option value="preparando">Preparando</option>
                        <option value="enviado">Enviado</option>
                        <option value="entregado">Entregado</option>
                        <option value="cancelado">Cancelado</option>
                    </select>

                    {isEditable && (
                        <button className="btn btn-error text-white" onClick={handleAnnulOrder}>
                            Anular Pedido
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Products */}
                    <div className="card bg-base-100 shadow">
                        <div className="card-body p-0">
                            <div className="p-4 border-b border-base-200 flex justify-between items-center">
                                <h2 className="card-title text-lg">Productos</h2>
                                {isEditable && (
                                    <button
                                        className="btn btn-sm btn-primary text-white"
                                        onClick={() => setIsAddModalOpen(true)}
                                    >
                                        <PlusIcon className="w-4 h-4" /> Agregar
                                    </button>
                                )}
                            </div>
                            <div className="overflow-x-auto">
                                <table className="table w-full">
                                    <thead>
                                        <tr>
                                            <th>Producto</th>
                                            <th className="text-center">Cant.</th>
                                            <th className="text-right">Precio</th>
                                            <th className="text-right">Subtotal</th>
                                            {isEditable && <th className="text-center">Acciones</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {order.detalles?.map((detalle) => {
                                            // Calculate subtotal from quantity × unit_price to ensure accuracy
                                            const calculatedSubtotal = (detalle.cantidad || 0) * (detalle.precio_unitario || 0);
                                            // Use backend subtotal if available, otherwise use calculated
                                            const displaySubtotal = detalle.subtotal ?? calculatedSubtotal;

                                            return (
                                                <tr key={detalle.id_detalle}>
                                                    <td>
                                                        <div className="font-semibold">
                                                            {detalle.producto?.nombre || detalle.nombre_producto || 'Producto desconocido'}
                                                        </div>
                                                    </td>
                                                    <td className="text-center">{detalle.cantidad}</td>
                                                    <td className="text-right">
                                                        {formatCurrency(detalle.precio_unitario || 0)}
                                                    </td>
                                                    <td className="text-right font-bold">
                                                        {formatCurrency(displaySubtotal)}
                                                    </td>
                                                    {isEditable && (
                                                        <td className="text-center">
                                                            <div className="join">
                                                                <button
                                                                    className="btn btn-sm btn-ghost join-item"
                                                                    onClick={() =>
                                                                        setEditDetail({
                                                                            id_detalle: detalle.id_detalle,
                                                                            id_producto: detalle.id_producto,
                                                                            nombre_producto: detalle.producto?.nombre || detalle.nombre_producto || '',
                                                                            cantidad: detalle.cantidad,
                                                                        })
                                                                    }
                                                                >
                                                                    <PencilSquareIcon className="w-4 h-4" />
                                                                </button>
                                                                <button
                                                                    className="btn btn-sm btn-ghost text-error join-item"
                                                                    onClick={() => handleDeleteDetail(detalle.id_detalle)}
                                                                >
                                                                    <TrashIcon className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    )}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Shipping Info */}
                    <div className="card bg-base-100 shadow">
                        <div className="card-body">
                            <div className="flex justify-between items-start mb-4">
                                <h2 className="card-title text-lg">Información de Envío</h2>
                                {isEditable && !isEditingShipping && (
                                    <button
                                        className="btn btn-sm btn-ghost"
                                        onClick={() => setIsEditingShipping(true)}
                                    >
                                        <PencilSquareIcon className="w-4 h-4" /> Editar
                                    </button>
                                )}
                            </div>

                            {isEditingShipping ? (
                                <div className="space-y-4">
                                    <div className="form-control">
                                        <label className="label">Dirección</label>
                                        <input
                                            type="text"
                                            className="input input-bordered"
                                            value={shippingData.direccion_envio}
                                            onChange={(e) =>
                                                setShippingData({
                                                    ...shippingData,
                                                    direccion_envio: e.target.value,
                                                })
                                            }
                                        />
                                    </div>
                                    <div className="form-control">
                                        <label className="label">Courier / Tracking</label>
                                        <input
                                            type="text"
                                            className="input input-bordered"
                                            value={shippingData.courier_tracking}
                                            onChange={(e) =>
                                                setShippingData({
                                                    ...shippingData,
                                                    courier_tracking: e.target.value,
                                                })
                                            }
                                        />
                                    </div>
                                    <div className="flex gap-2 justify-end mt-4">
                                        <button
                                            className="btn btn-ghost"
                                            onClick={() => setIsEditingShipping(false)}
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            className="btn btn-primary text-white"
                                            onClick={handleUpdateShipping}
                                        >
                                            Guardar
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-base-content/70">Dirección</p>
                                        <p className="font-medium">{order.direccion_envio || 'Retiro en tienda'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-base-content/70">Courier / Tracking</p>
                                        <p className="font-medium">{order.courier || 'No asignado'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-base-content/70">Canal</p>
                                        <p className="font-medium capitalize">{order.canal}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Customer & Summary */}
                <div className="space-y-6">
                    {/* Customer */}
                    <div className="card bg-base-100 shadow">
                        <div className="card-body">
                            <h2 className="card-title text-lg mb-4">Cliente</h2>
                            {order.cliente ? (
                                <div className="space-y-2">
                                    <p className="font-bold text-lg">{order.cliente.nombre}</p>
                                    <p className="text-sm opacity-70">{order.cliente.email}</p>
                                </div>
                            ) : (
                                <p className="text-base-content/70 text-sm italic">Información del cliente no disponible</p>
                            )}
                        </div>
                    </div>

                    {/* Payment Information */}
                    <div className="card bg-base-100 shadow">
                        <div className="card-body">
                            <h2 className="card-title text-lg mb-4">Información de Pago</h2>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-sm text-base-content/70">Estado del Pago</p>
                                    <div className="mt-1">
                                        {order.pago_estado ? (
                                            <span
                                                className={`badge badge-lg ${order.pago_estado === 'pagado'
                                                    ? 'badge-success text-white'
                                                    : order.pago_estado === 'pendiente'
                                                        ? 'badge-warning text-white'
                                                        : order.pago_estado === 'rechazado'
                                                            ? 'badge-error text-white'
                                                            : 'badge-ghost'
                                                    }`}
                                            >
                                                {order.pago_estado.charAt(0).toUpperCase() + order.pago_estado.slice(1)}
                                            </span>
                                        ) : (
                                            <span className="text-sm text-base-content/50 italic">No registrado</span>
                                        )}
                                    </div>
                                    {isEditable && (
                                        <button
                                            className="btn bg-sky-600 hover:bg-sky-500 text-white mt-2"
                                            onClick={handleTogglePayment}
                                        >
                                            Cambiar Estado Pago
                                        </button>
                                    )}
                                </div>
                                <div>
                                    <p className="text-sm text-base-content/70">Método de Pago</p>
                                    <p className="font-medium capitalize">
                                        {order.pago_metodo_pago || order.metodo_pago || 'No especificado'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Summary */}
                    <div className="card bg-base-100 shadow">
                        <div className="card-body">
                            <h2 className="card-title text-lg mb-4">Resumen</h2>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <span className="opacity-70">Subtotal</span>
                                    <span className="font-medium">
                                        {formatCurrency(order.subtotal || order.sub_total || 0)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-success">
                                    <span className="opacity-70">Descuento</span>
                                    <span className="font-medium">-{formatCurrency(order.descuento_total || 0)}</span>
                                </div>
                                <div className="divider my-2"></div>
                                <div className="flex justify-between text-xl font-bold">
                                    <span>Total</span>
                                    <span>{formatCurrency(order.total || 0)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <AddProductModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAdd={handleAddProduct}
            />

            <EditDetailModal
                isOpen={!!editDetail}
                onClose={() => setEditDetail(null)}
                detail={editDetail}
                onUpdate={handleUpdateDetail}
            />
        </div>
    );
}
