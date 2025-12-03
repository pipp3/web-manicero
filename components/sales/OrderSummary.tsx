'use client';

import React, { useMemo } from 'react';
import { CartItem, CartSummary } from '@/types/pedido';
import { TrashIcon, ShoppingCartIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

/**
 * OrderSummary Component
 * Single Responsibility: Display cart contents and order totals
 *
 * Features:
 * - Display cart items with pricing details
 * - Show volume discounts applied
 * - Calculate and display totals
 * - Remove items from cart
 * - Create order button
 */

interface OrderSummaryProps {
    cart: CartItem[];
    descuentoManual: number;
    onRemoveItem: (productId: number) => void;
    onCreateOrder: () => void;
    isCreatingOrder: boolean;
}

export default function OrderSummary({
    cart,
    descuentoManual,
    onRemoveItem,
    onCreateOrder,
    isCreatingOrder,
}: OrderSummaryProps) {
    /**
     * Calculate cart summary totals
     * Memoized to avoid recalculation on every render
     */
    const summary: CartSummary = useMemo(() => {
        const subtotal = cart.reduce(
            (sum, item) => sum + item.cantidad * item.precio_unitario,
            0
        );

        const descuentoAutomatico = cart.reduce(
            (sum, item) => sum + item.descuento_linea,
            0
        );

        const descuentoTotal = descuentoAutomatico + descuentoManual;
        const total = subtotal - descuentoTotal;

        return {
            subtotal,
            descuento_automatico: descuentoAutomatico,
            descuento_manual: descuentoManual,
            descuento_total: descuentoTotal,
            total: Math.max(0, total), // Ensure total is not negative
        };
    }, [cart, descuentoManual]);

    /**
     * Format currency for display
     */
    const formatCurrency = (amount: number): string => {
        return `$${amount.toLocaleString('es-CL')}`;
    };

    return (
        <div className="card bg-base-100 shadow-sm border border-base-300 sticky top-4">
            <div className="card-body p-4">
                <h3 className="card-title text-lg mb-3">
                    <ShoppingCartIcon className="w-5 h-5" />
                    Resumen del Pedido
                </h3>

                {/* Cart Items */}
                <div className="space-y-3 max-h-96 overflow-y-auto">
                    {cart.length === 0 ? (
                        <div className="text-center py-8 text-base-content/50">
                            <ShoppingCartIcon className="w-12 h-12 mx-auto mb-2 opacity-30" />
                            <p>El carrito está vacío</p>
                            <p className="text-sm">Agrega productos para continuar</p>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div
                                key={item.id_producto}
                                className="card bg-base-200 shadow-sm"
                            >
                                <div className="card-body p-3">
                                    <div className="flex justify-between items-start gap-2">
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-semibold text-sm truncate">
                                                {item.nombre}
                                            </h4>
                                            <div className="text-xs text-base-content/70 space-y-1 mt-1">
                                                <div className="flex justify-between">
                                                    <span>Cantidad:</span>
                                                    <span className="font-medium">
                                                        {item.cantidad} unidades
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span>Precio unitario:</span>
                                                    <span
                                                        className={
                                                            item.descuento_linea > 0
                                                                ? 'line-through text-error/50'
                                                                : 'font-medium'
                                                        }
                                                    >
                                                        {formatCurrency(item.precio_unitario)}
                                                    </span>
                                                </div>
                                                {item.descuento_linea > 0 && (
                                                    <>
                                                        <div className="flex justify-between text-success">
                                                            <span>Precio por mayor:</span>
                                                            <span className="font-medium">
                                                                {formatCurrency(item.precio_aplicado)}
                                                            </span>
                                                        </div>
                                                        <div className="badge badge-success badge-sm w-full text-white">
                                                            Ahorro:{' '}
                                                            {formatCurrency(item.descuento_linea)}
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        <button
                                            className="btn btn-ghost btn-sm btn-circle"
                                            onClick={() => onRemoveItem(item.id_producto)}
                                            aria-label="Eliminar producto"
                                        >
                                            <TrashIcon className="w-4 h-4 text-error" />
                                        </button>
                                    </div>
                                    <div className="divider my-2"></div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-medium">Subtotal:</span>
                                        <span className="font-bold text-primary">
                                            {formatCurrency(item.subtotal)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Summary Totals */}
                {cart.length > 0 && (
                    <>
                        <div className="divider my-2"></div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span>Subtotal:</span>
                                <span className="font-medium">
                                    {formatCurrency(summary.subtotal)}
                                </span>
                            </div>

                            {summary.descuento_automatico > 0 && (
                                <div className="flex justify-between text-success">
                                    <span>Descuento por mayor:</span>
                                    <span className="font-medium">
                                        -{formatCurrency(summary.descuento_automatico)}
                                    </span>
                                </div>
                            )}

                            {summary.descuento_manual > 0 && (
                                <div className="flex justify-between text-info">
                                    <span>Descuento manual:</span>
                                    <span className="font-medium">
                                        -{formatCurrency(summary.descuento_manual)}
                                    </span>
                                </div>
                            )}

                            {summary.descuento_total > 0 && (
                                <div className="flex justify-between font-semibold text-accent">
                                    <span>Descuento total:</span>
                                    <span>-{formatCurrency(summary.descuento_total)}</span>
                                </div>
                            )}

                            <div className="divider my-1"></div>

                            <div className="flex justify-between text-lg font-bold">
                                <span>Total:</span>
                                <span className="text-primary">
                                    {formatCurrency(summary.total)}
                                </span>
                            </div>
                        </div>

                        {/* Create Order Button */}
                        <button
                            className="btn btn-success text-white w-full mt-4"
                            onClick={onCreateOrder}
                            disabled={isCreatingOrder}
                        >
                            {isCreatingOrder ? (
                                <>
                                    <span className="loading loading-spinner loading-sm"></span>
                                    Creando pedido...
                                </>
                            ) : (
                                <>
                                    <CheckCircleIcon className="w-5 h-5" />
                                    Crear Pedido
                                </>
                            )}
                        </button>

                        {/* Summary Info */}
                        <div className="alert alert-info mt-2 text-xs">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                className="stroke-current shrink-0 w-4 h-4"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                ></path>
                            </svg>
                            <span>{cart.length} producto(s) en el carrito</span>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
