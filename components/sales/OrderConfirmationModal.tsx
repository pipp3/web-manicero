'use client';

import React from 'react';
import { User } from '@/types/auth';
import { CartItem, CanalVenta, MetodoEnvio, MetodoPago } from '@/types/pedido';
import { formatCurrency } from '@/lib/formatters';
import {
    CheckCircleIcon,
    XMarkIcon,
    ShoppingCartIcon,
    UserIcon,
    TruckIcon,
    CreditCardIcon,
    MapPinIcon,
    TagIcon
} from '@heroicons/react/24/outline';

/**
 * OrderConfirmationModal Component
 * Single Responsibility: Display order summary and confirm order creation
 *
 * This modal shows a comprehensive summary of the order before final submission.
 * It follows the Container/Presentational pattern as a presentational component.
 *
 * Features:
 * - Customer information display
 * - Product list with quantities and pricing
 * - Order metadata (shipping, payment method)
 * - Subtotal and total calculations
 * - Discount breakdowns
 * - Loading state during submission
 * - Cancel and confirm actions
 */

interface OrderConfirmationModalProps {
    /** Controls modal visibility */
    isOpen: boolean;
    /** Selected customer information */
    customer: User | null;
    /** Cart items to be ordered */
    cart: CartItem[];
    /** Order metadata */
    metadata: {
        canal: CanalVenta;
        metodo_envio: MetodoEnvio;
        direccion_envio: string;
        metodo_pago: MetodoPago;
        descuento_manual: number;
    };
    /** Loading state while order is being created */
    isCreating: boolean;
    /** Callback when user cancels */
    onCancel: () => void;
    /** Callback when user confirms order creation */
    onConfirm: () => void;
}

export default function OrderConfirmationModal({
    isOpen,
    customer,
    cart,
    metadata,
    isCreating,
    onCancel,
    onConfirm,
}: OrderConfirmationModalProps) {
    /**
     * Calculate order totals
     */
    const calculateTotals = () => {
        const subtotal = cart.reduce(
            (sum, item) => sum + item.cantidad * item.precio_unitario,
            0
        );

        const descuentoAutomatico = cart.reduce(
            (sum, item) => sum + item.descuento_linea,
            0
        );

        const descuentoTotal = descuentoAutomatico + metadata.descuento_manual;
        const total = Math.max(0, subtotal - descuentoTotal);

        return {
            subtotal,
            descuentoAutomatico,
            descuentoManual: metadata.descuento_manual,
            descuentoTotal,
            total,
        };
    };

    const totals = calculateTotals();

    /**
     * Get display label for channel
     */
    const getCanalLabel = (canal: CanalVenta): string => {
        const labels: Record<CanalVenta, string> = {
            presencial: 'Presencial',
            whatsapp: 'WhatsApp',
        };
        return labels[canal];
    };

    /**
     * Get display label for shipping method
     */
    const getMetodoEnvioLabel = (metodo: MetodoEnvio): string => {
        const labels: Record<MetodoEnvio, string> = {
            presencial: 'Retiro en Tienda',
            starken: 'Starken',
            varmontt: 'Varmontt',
            chevalier: 'Chevalier',
        };
        return labels[metodo];
    };

    /**
     * Get display label for payment method
     */
    const getMetodoPagoLabel = (metodo: MetodoPago): string => {
        const labels: Record<MetodoPago, string> = {
            efectivo: 'Efectivo',
            transferencia: 'Transferencia',
            tarjeta: 'Tarjeta',
        };
        return labels[metodo];
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Modal Backdrop */}
            <div className="modal modal-open">
                <div className="modal-box max-w-4xl max-h-[90vh] overflow-y-auto">
                    {/* Modal Header */}
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-2xl flex items-center gap-2">
                            <CheckCircleIcon className="w-7 h-7 text-success" />
                            Confirmar Pedido
                        </h3>
                        <button
                            className="btn btn-sm btn-circle btn-ghost"
                            onClick={onCancel}
                            disabled={isCreating}
                            aria-label="Cerrar"
                        >
                            <XMarkIcon className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="divider my-2"></div>

                    {/* Customer Information */}
                    <div className="mb-6">
                        <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                            <UserIcon className="w-5 h-5 text-primary" />
                            Información del Cliente
                        </h4>
                        <div className="card bg-base-200 shadow-sm">
                            <div className="card-body p-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div>
                                        <span className="text-sm text-base-content/70">Nombre:</span>
                                        <p className="font-semibold">{customer?.nombre || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <span className="text-sm text-base-content/70">Email:</span>
                                        <p className="font-semibold">{customer?.email || 'N/A'}</p>
                                    </div>
                                    {customer?.telefono && (
                                        <div>
                                            <span className="text-sm text-base-content/70">Teléfono:</span>
                                            <p className="font-semibold">{customer.telefono}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Products List */}
                    <div className="mb-6">
                        <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                            <ShoppingCartIcon className="w-5 h-5 text-primary" />
                            Productos ({cart.length})
                        </h4>
                        <div className="space-y-2">
                            {cart.map((item) => (
                                <div
                                    key={item.id_producto}
                                    className="card bg-base-200 shadow-sm"
                                >
                                    <div className="card-body p-4">
                                        <div className="flex justify-between items-start gap-4">
                                            <div className="flex-1">
                                                <h5 className="font-semibold">{item.nombre}</h5>
                                                <div className="text-sm text-base-content/70 mt-2 space-y-1">
                                                    <div className="flex justify-between">
                                                        <span>Cantidad:</span>
                                                        <span className="font-medium">{item.cantidad} unidades</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Precio unitario:</span>
                                                        <span className={item.descuento_linea > 0 ? 'line-through text-error/50' : 'font-medium'}>
                                                            {formatCurrency(item.precio_unitario)}
                                                        </span>
                                                    </div>
                                                    {item.descuento_linea > 0 && (
                                                        <>
                                                            <div className="flex justify-between text-success">
                                                                <span>Precio aplicado:</span>
                                                                <span className="font-medium">
                                                                    {formatCurrency(item.precio_aplicado)}
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-center">
                                                                <div className="bg-sky-500 p-2 rounded text-center w-1/2 text-white">
                                                                    Descuento por mayor: {formatCurrency(item.descuento_linea)}
                                                                </div>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-sm text-base-content/70">Subtotal</div>
                                                <div className="font-bold text-lg text-primary">
                                                    {formatCurrency(item.subtotal)}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Order Metadata */}
                    <div className="mb-6">
                        <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                            <TagIcon className="w-5 h-5 text-primary" />
                            Detalles del Pedido
                        </h4>
                        <div className="card bg-base-200 shadow-sm">
                            <div className="card-body p-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="badge badge-primary badge-lg text-white">
                                            Canal
                                        </div>

                                        <span className="font-semibold">{getCanalLabel(metadata.canal)}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <TruckIcon className="w-5 h-5 text-info" />
                                        <div>
                                            <span className="text-sm text-base-content/70">Método de envío:</span>
                                            <p className="font-semibold">{getMetodoEnvioLabel(metadata.metodo_envio)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <MapPinIcon className="w-5 h-5 text-warning" />
                                        <div>
                                            <span className="text-sm text-base-content/70">Dirección:</span>
                                            <p className="font-semibold">{metadata.direccion_envio}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <CreditCardIcon className="w-5 h-5 text-success" />
                                        <div>
                                            <span className="text-sm text-base-content/70">Método de pago:</span>
                                            <p className="font-semibold">{getMetodoPagoLabel(metadata.metodo_pago)}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Order Summary Totals */}
                    <div className="mb-6">
                        <div className="card bg-primary/10 shadow-sm border-2 border-primary/30">
                            <div className="card-body p-4">
                                <h4 className="font-semibold text-lg mb-3">Resumen de Totales</h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-base">
                                        <span>Subtotal:</span>
                                        <span className="font-medium">{formatCurrency(totals.subtotal)}</span>
                                    </div>

                                    {totals.descuentoAutomatico > 0 && (
                                        <div className="flex justify-between text-success">
                                            <span>Descuento por mayor:</span>
                                            <span className="font-medium">
                                                -{formatCurrency(totals.descuentoAutomatico)}
                                            </span>
                                        </div>
                                    )}

                                    {totals.descuentoManual > 0 && (
                                        <div className="flex justify-between text-info">
                                            <span>Descuento manual:</span>
                                            <span className="font-medium">
                                                -{formatCurrency(totals.descuentoManual)}
                                            </span>
                                        </div>
                                    )}

                                    {totals.descuentoTotal > 0 && (
                                        <>
                                            <div className="divider my-1"></div>
                                            <div className="flex justify-between font-semibold text-accent">
                                                <span>Descuento total:</span>
                                                <span>-{formatCurrency(totals.descuentoTotal)}</span>
                                            </div>
                                        </>
                                    )}

                                    <div className="divider my-2"></div>

                                    <div className="flex justify-between text-2xl font-bold">
                                        <span>Total a Pagar:</span>
                                        <span className="text-primary">{formatCurrency(totals.total)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="modal-action mt-6">
                        <div className="flex gap-3 w-full">
                            <button
                                className="btn btn-ghost flex-1 bg-red-500 text-white"
                                onClick={onCancel}
                                disabled={isCreating}
                            >
                                <XMarkIcon className="w-5 h-5" />
                                Cancelar
                            </button>
                            <button
                                className="btn btn-success flex-1 bg-green-500 text-white"
                                onClick={onConfirm}
                                disabled={isCreating}
                            >
                                {isCreating ? (
                                    <>
                                        <span className="loading loading-spinner loading-sm"></span>
                                        Creando pedido...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircleIcon className="w-5 h-5" />
                                        Confirmar Pedido
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
