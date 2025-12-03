'use client';

import React, { useState, useCallback } from 'react';
import { User } from '@/types/auth';
import { CartItem, PedidoCreate, CanalVenta, MetodoEnvio, MetodoPago } from '@/types/pedido';
import { pedidoService } from '@/services/pedido.service';
import { toast } from 'react-hot-toast';
import CustomerLookup from '@/components/sales/CustomerLookup';
import ProductSelectionForm from '@/components/sales/ProductSelectionForm';
import OrderSummary from '@/components/sales/OrderSummary';
import OrderConfirmationModal from '@/components/sales/OrderConfirmationModal';
import { useRouter } from 'next/navigation';

/**
 * Sales Page Component
 * Single Responsibility: Orchestrate the order creation process
 *
 * This is the main page for creating new sales orders. It coordinates:
 * - Customer selection
 * - Product selection and cart management
 * - Order metadata collection
 * - Order submission to backend
 *
 * Architecture Pattern: Container/Presentational
 * - This is the container component managing state and business logic
 * - Child components are presentational, focusing on UI
 */

export default function SalesPage() {
    const router = useRouter();

    // Customer state
    const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);

    // Cart state
    const [cart, setCart] = useState<CartItem[]>([]);

    // Order metadata state
    const [orderMetadata, setOrderMetadata] = useState({
        canal: 'presencial' as CanalVenta,
        metodo_envio: 'presencial' as MetodoEnvio,
        direccion_envio: 'tienda',
        metodo_pago: 'efectivo' as MetodoPago,
        descuento_manual: 0,
    });

    // UI state
    const [isCreatingOrder, setIsCreatingOrder] = useState(false);
    const [showConfirmationModal, setShowConfirmationModal] = useState(false);

    /**
     * Add product to cart
     * Checks if product already exists in cart and updates quantity
     */
    const handleAddToCart = useCallback((item: CartItem) => {
        setCart((prevCart) => {
            // Check if product already in cart
            const existingItemIndex = prevCart.findIndex(
                (cartItem) => cartItem.id_producto === item.id_producto
            );

            if (existingItemIndex >= 0) {
                // Update existing item quantity
                const updatedCart = [...prevCart];
                const existingItem = updatedCart[existingItemIndex];

                // Check if new total quantity exceeds stock
                const newQuantity = existingItem.cantidad + item.cantidad;
                if (newQuantity > item.stock_actual) {
                    toast.error(
                        `No se puede agregar. Stock máximo: ${item.stock_actual}`
                    );
                    return prevCart;
                }

                // Recalculate pricing with new quantity
                const precioAplicado =
                    newQuantity >= 5 && item.precio_por_mayor > 0
                        ? item.precio_por_mayor
                        : item.precio_unitario;

                const descuentoLinea =
                    newQuantity >= 5 && item.precio_por_mayor > 0
                        ? (item.precio_unitario - item.precio_por_mayor) * newQuantity
                        : 0;

                updatedCart[existingItemIndex] = {
                    ...existingItem,
                    cantidad: newQuantity,
                    precio_aplicado: precioAplicado,
                    descuento_linea: descuentoLinea,
                    subtotal: newQuantity * precioAplicado,
                };

                toast.success('Cantidad actualizada en el carrito');
                return updatedCart;
            } else {
                // Add new item to cart
                return [...prevCart, item];
            }
        });
    }, []);

    /**
     * Remove product from cart
     */
    const handleRemoveFromCart = useCallback((productId: number) => {
        setCart((prevCart) =>
            prevCart.filter((item) => item.id_producto !== productId)
        );
        toast.success('Producto eliminado del carrito');
    }, []);

    /**
     * Update order metadata from ProductSelectionForm
     */
    const handleMetadataChange = useCallback(
        (metadata: typeof orderMetadata) => {
            setOrderMetadata(metadata);
        },
        []
    );

    /**
     * Validate order before submission
     */
    const validateOrder = (): boolean => {
        if (!selectedCustomer) {
            toast.error('Debes seleccionar un cliente');
            return false;
        }

        if (cart.length === 0) {
            toast.error('El carrito está vacío');
            return false;
        }

        if (!orderMetadata.direccion_envio.trim()) {
            toast.error('Debes ingresar una dirección de envío');
            return false;
        }

        return true;
    };

    /**
     * Open confirmation modal
     * Validates order before showing the modal
     */
    const handleCreateOrder = () => {
        if (!validateOrder()) {
            return;
        }

        // Open confirmation modal
        setShowConfirmationModal(true);
    };

    /**
     * Handle modal confirmation - actually create the order
     */
    const handleConfirmOrder = async () => {
        setIsCreatingOrder(true);

        try {
            // Prepare order data
            const orderData: PedidoCreate = {
                id_cliente: selectedCustomer!.id_usuario,
                canal: orderMetadata.canal,
                direccion_envio: orderMetadata.direccion_envio,
                metodo_pago: orderMetadata.metodo_pago,
                descuento_manual:
                    orderMetadata.descuento_manual > 0
                        ? orderMetadata.descuento_manual
                        : undefined,
                detalles: cart.map((item) => ({
                    id_producto: item.id_producto,
                    cantidad: item.cantidad,
                })),
            };

            // Submit order
            const createdOrder = await pedidoService.createOrder(orderData);

            // Close modal
            setShowConfirmationModal(false);

            // Success notification
            toast.success(
                `Pedido #${createdOrder.id_pedido} creado exitosamente`,
                { duration: 4000 }
            );

            // Reset form
            setCart([]);
            setSelectedCustomer(null);
            setOrderMetadata({
                canal: 'presencial',
                metodo_envio: 'presencial',
                direccion_envio: 'tienda',
                metodo_pago: 'efectivo',
                descuento_manual: 0,
            });

            // Optional: Redirect to order details page after a delay
            setTimeout(() => {
                router.push(`/dashboard/orders/${createdOrder.id_pedido}`);
            }, 1500);
        } catch (error: any) {
            console.error('Error creating order:', error);

            // Display error message
            const errorMessage =
                error.response?.data?.detail ||
                error.message ||
                'Error al crear el pedido';

            toast.error(`Error: ${errorMessage}`, { duration: 5000 });

            // Show additional details if available
            if (error.response?.data?.errors) {
                console.error('Validation errors:', error.response.data.errors);
            }
        } finally {
            setIsCreatingOrder(false);
        }
    };

    /**
     * Handle modal cancellation
     */
    const handleCancelModal = () => {
        if (!isCreatingOrder) {
            setShowConfirmationModal(false);
        }
    };

    /**
     * Calculate total including discounts
     */
    const calculateTotal = (): number => {
        const subtotal = cart.reduce(
            (sum, item) => sum + item.cantidad * item.precio_unitario,
            0
        );

        const descuentoAutomatico = cart.reduce(
            (sum, item) => sum + item.descuento_linea,
            0
        );

        const total = subtotal - descuentoAutomatico - orderMetadata.descuento_manual;

        return Math.max(0, total);
    };

    return (
        <div className="container mx-auto p-6">
            {/* Page Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-base-content">Nueva Venta</h1>
                <p className="text-base-content/70 mt-2">
                    Crea un nuevo pedido seleccionando productos y un cliente
                </p>
            </div>

            {/* Two-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Left Column: Forms (60% width on desktop) */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Customer Lookup */}
                    <CustomerLookup
                        selectedCustomer={selectedCustomer}
                        onCustomerSelected={setSelectedCustomer}
                    />

                    {/* Product Selection Form */}
                    <ProductSelectionForm
                        onAddToCart={handleAddToCart}
                        onMetadataChange={handleMetadataChange}
                    />
                </div>

                {/* Right Column: Order Summary (40% width on desktop) */}
                <div className="lg:col-span-2">
                    <OrderSummary
                        cart={cart}
                        descuentoManual={orderMetadata.descuento_manual}
                        onRemoveItem={handleRemoveFromCart}
                        onCreateOrder={handleCreateOrder}
                        isCreatingOrder={isCreatingOrder}
                    />
                </div>
            </div>

            {/* Status Bar (optional, shows if customer selected or cart has items) */}
            {(selectedCustomer || cart.length > 0) && (
                <div className="alert alert-success mt-6 shadow-lg">
                    <div className="flex-1">
                        <div className="flex justify-between items-center w-full">
                            <div>
                                {selectedCustomer && (
                                    <span className="font-semibold">
                                        Cliente: {selectedCustomer.nombre}
                                    </span>
                                )}
                            </div>
                            <div>
                                {cart.length > 0 && (
                                    <span className="font-semibold">
                                        {cart.length} producto(s) | Total: $
                                        {calculateTotal().toLocaleString('es-CL')}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Order Confirmation Modal */}
            <OrderConfirmationModal
                isOpen={showConfirmationModal}
                customer={selectedCustomer}
                cart={cart}
                metadata={orderMetadata}
                isCreating={isCreatingOrder}
                onCancel={handleCancelModal}
                onConfirm={handleConfirmOrder}
            />
        </div>
    );
}
