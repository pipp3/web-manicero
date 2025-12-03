'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Producto } from '@/types/inventory';
import { CartItem, CanalVenta, MetodoEnvio, MetodoPago } from '@/types/pedido';
import { productService } from '@/services/product.service';
import { toast } from 'react-hot-toast';
import { PlusCircleIcon, CubeIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';

/**
 * ProductSelectionForm Component
 * Single Responsibility: Handle product selection and cart item addition
 *
 * Features:
 * - Load available products with stock
 * - Select product from dropdown
 * - Validate quantity against stock
 * - Calculate volume discounts
 * - Add to cart
 * - Manage order metadata (channel, courier, shipping address)
 */

interface ProductSelectionFormProps {
    onAddToCart: (item: CartItem) => void;
    onMetadataChange: (metadata: {
        canal: CanalVenta;
        metodo_envio: MetodoEnvio;
        direccion_envio: string;
        metodo_pago: MetodoPago;
        descuento_manual: number;
    }) => void;
}

export default function ProductSelectionForm({
    onAddToCart,
    onMetadataChange,
}: ProductSelectionFormProps) {
    // Product selection state
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<Producto[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);
    const [cantidad, setCantidad] = useState<number>(1);
    const [isSearching, setIsSearching] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Order metadata state
    const [canal, setCanal] = useState<CanalVenta>('presencial');
    const [metodoEnvio, setMetodoEnvio] = useState<MetodoEnvio>('presencial');
    const [direccionEnvio, setDireccionEnvio] = useState('tienda');
    const [metodoPago, setMetodoPago] = useState<MetodoPago>('efectivo');
    const [descuentoManual, setDescuentoManual] = useState<number>(0);

    /**
     * Normalize text for search: remove accents, extra spaces, convert to lowercase
     */
    const normalizeText = (text: string): string => {
        return text
            .toLowerCase()
            .normalize('NFD') // Descompone caracteres con acentos
            .replace(/[\u0300-\u036f]/g, '') // Elimina los acentos
            .replace(/\s+/g, ' ') // Reemplaza múltiples espacios por uno solo
            .trim(); // Elimina espacios al inicio y final
    };

    /**
     * Perform live search for products
     * Uses backend search with nombre parameter for better results
     */
    const performSearch = useCallback(async (query: string) => {
        setIsSearching(true);
        try {
            // Send search query to backend - it handles partial matching
            const response = await productService.getProducts({
                nombre: query, // Backend will search by name
                limit: 50, // Increased limit for better results
                activo: true,
            });

            // Only filter by stock > 0 on client side
            // Backend already filtered by nombre
            const results = response.items.filter((p) => p.stock_actual > 0);

            setSearchResults(results);
            setShowDropdown(results.length > 0);
        } catch (error: any) {
            console.error('Error searching products:', error);
            setSearchResults([]);
            setShowDropdown(false);
        } finally {
            setIsSearching(false);
        }
    }, []);

    /**
     * Debounced live search effect
     * Triggers search when user stops typing for 300ms
     */
    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            if (searchQuery.trim().length >= 2) {
                performSearch(searchQuery);
            } else {
                setSearchResults([]);
                setShowDropdown(false);
            }
        }, 300);

        return () => clearTimeout(delayDebounce);
    }, [searchQuery, performSearch]);

    /**
     * Close dropdown when clicking outside
     */
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    /**
     * Update parent component when metadata changes
     */
    useEffect(() => {
        onMetadataChange({
            canal,
            metodo_envio: metodoEnvio,
            direccion_envio: direccionEnvio,
            metodo_pago: metodoPago,
            descuento_manual: descuentoManual,
        });
    }, [canal, metodoEnvio, direccionEnvio, metodoPago, descuentoManual, onMetadataChange]);

    /**
     * Handle selecting a product from dropdown
     */
    const handleSelectProduct = (product: Producto) => {
        setSelectedProduct(product);
        setSearchQuery('');
        setSearchResults([]);
        setShowDropdown(false);
        setCantidad(1); // Reset quantity when changing product
    };

    /**
     * Handle Enter key press
     */
    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            // Select first result if available
            if (searchResults.length > 0) {
                handleSelectProduct(searchResults[0]);
            }
        }
    };

    /**
     * Clear selected product
     */
    const handleClearProduct = () => {
        setSelectedProduct(null);
        setSearchQuery('');
        setSearchResults([]);
        setShowDropdown(false);
        setCantidad(1);
    };

    /**
     * Validate quantity input
     */
    const validateQuantity = (qty: number): boolean => {
        if (!selectedProduct) {
            toast.error('Selecciona un producto primero');
            return false;
        }

        if (qty < 1) {
            toast.error('La cantidad debe ser al menos 1');
            return false;
        }

        if (qty > selectedProduct.stock_actual) {
            toast.error(
                `Stock insuficiente. Disponible: ${selectedProduct.stock_actual}`
            );
            return false;
        }

        return true;
    };

    /**
     * Calculate price and discount based on quantity
     * Apply wholesale price if qty >= 5 and precio_por_mayor > 0
     */
    const calculatePriceAndDiscount = (product: Producto, qty: number) => {
        let precioAplicado = product.precio_unitario;
        let descuentoLinea = 0;

        // Apply volume discount
        if (qty >= 5 && product.precio_por_mayor > 0) {
            precioAplicado = product.precio_por_mayor;
            descuentoLinea =
                (product.precio_unitario - product.precio_por_mayor) * qty;
        }

        const subtotal = qty * precioAplicado;

        return { precioAplicado, descuentoLinea, subtotal };
    };

    /**
     * Add product to cart
     */
    const handleAddToCart = () => {
        if (!selectedProduct) {
            toast.error('Selecciona un producto');
            return;
        }

        if (!validateQuantity(cantidad)) {
            return;
        }

        const { precioAplicado, descuentoLinea, subtotal } =
            calculatePriceAndDiscount(selectedProduct, cantidad);

        const cartItem: CartItem = {
            id_producto: selectedProduct.id_producto,
            nombre: selectedProduct.nombre,
            cantidad,
            precio_unitario: selectedProduct.precio_unitario,
            precio_por_mayor: selectedProduct.precio_por_mayor,
            stock_actual: selectedProduct.stock_actual,
            precio_aplicado: precioAplicado,
            subtotal,
            descuento_linea: descuentoLinea,
        };

        onAddToCart(cartItem);

        // Show success message with discount info
        if (descuentoLinea > 0) {
            toast.success(
                `Producto agregado con descuento por mayor ($${descuentoLinea.toLocaleString('es-CL')})`
            );
        } else {
            toast.success('Producto agregado al carrito');
        }

        // Reset form
        handleClearProduct();
    };

    /**
     * Display volume discount info if applicable
     */
    const getDiscountInfo = () => {
        if (!selectedProduct) return null;

        if (cantidad >= 5 && selectedProduct.precio_por_mayor > 0) {
            const discount =
                (selectedProduct.precio_unitario - selectedProduct.precio_por_mayor) *
                cantidad;
            return (
                <div className="alert alert-success text-sm">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="stroke-current shrink-0 h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                    <span>
                        Descuento por mayor aplicado: $
                        {discount.toLocaleString('es-CL')}
                    </span>
                </div>
            );
        } else if (selectedProduct.precio_por_mayor > 0) {
            return (
                <div className="alert alert-info text-sm">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        className="stroke-current shrink-0 w-5 h-5"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        ></path>
                    </svg>
                    <span>Compra 5 o más para obtener precio por mayor</span>
                </div>
            );
        }

        return null;
    };

    return (
        <div className="space-y-4">
            {/* Product Selection Card */}
            <div className="card bg-base-100 shadow-sm border border-base-300">
                <div className="card-body p-4">
                    <h3 className="card-title text-lg mb-3">
                        <CubeIcon className="w-5 h-5" />
                        Seleccionar Producto
                    </h3>

                    <div className="space-y-3">
                        {/* Product Search with Autocomplete */}
                        {!selectedProduct ? (
                            <div className="form-control relative" ref={dropdownRef}>
                                <label className="label">
                                    <span className="label-text">Buscar producto</span>
                                    {isSearching && (
                                        <span className="label-text-alt">
                                            <span className="loading loading-spinner loading-xs"></span>
                                        </span>
                                    )}
                                </label>
                                <div className="relative">
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        placeholder="Escribe el nombre del producto..."
                                        className="input input-bordered w-full pr-10"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                                        autoComplete="off"
                                    />
                                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                        <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
                                    </div>
                                </div>

                                <label className="label">
                                    <span className="label-text-alt text-info">
                                        Mínimo 2 caracteres. Presiona Enter para seleccionar.
                                    </span>
                                </label>

                                {/* Dropdown with search results */}
                                {showDropdown && searchResults.length > 0 && (
                                    <div className="absolute top-full left-0 right-0 mt-1 bg-base-100 border border-base-300 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
                                        <ul className="menu p-2">
                                            {searchResults.map((product) => (
                                                <li key={product.id_producto}>
                                                    <button
                                                        onClick={() => handleSelectProduct(product)}
                                                        className="flex flex-col items-start hover:bg-base-200 transition-colors py-3"
                                                    >
                                                        <div className="flex justify-between w-full items-start">
                                                            <div className="flex-1">
                                                                <div className="font-semibold">{product.nombre}</div>
                                                                <div className="text-sm opacity-70">
                                                                    Stock: {product.stock_actual} unidades
                                                                </div>
                                                            </div>
                                                            <div className="text-right ml-3">
                                                                <div className="font-bold text-primary">
                                                                    ${product.precio_unitario.toLocaleString('es-CL')}
                                                                </div>
                                                                {product.precio_por_mayor > 0 && (
                                                                    <div className="text-xs opacity-60">
                                                                        Por mayor: ${product.precio_por_mayor.toLocaleString('es-CL')}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* No results message */}
                                {!isSearching && searchQuery.trim().length >= 2 && searchResults.length === 0 && (
                                    <div className="alert alert-warning mt-2">
                                        <div className="flex-1">
                                            <span>No se encontraron productos con stock disponible.</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text">Producto seleccionado</span>
                                </label>
                                <div className="alert alert-info">
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="font-semibold">{selectedProduct.nombre}</div>
                                                <div className="text-sm opacity-80">
                                                    Stock disponible: {selectedProduct.stock_actual}
                                                </div>
                                                <div className="text-sm opacity-80">
                                                    Precio: ${selectedProduct.precio_unitario.toLocaleString('es-CL')}
                                                    {selectedProduct.precio_por_mayor > 0 && (
                                                        <span> | Por mayor (5+): ${selectedProduct.precio_por_mayor.toLocaleString('es-CL')}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        className="btn btn-sm btn-ghost btn-circle"
                                        onClick={handleClearProduct}
                                        title="Cambiar producto"
                                    >
                                        <XMarkIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Quantity Input */}
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Cantidad</span>
                                {selectedProduct && (
                                    <span className="label-text-alt text-info">
                                        Disponible: {selectedProduct.stock_actual}
                                    </span>
                                )}
                            </label>
                            <input
                                type="number"
                                placeholder="1"
                                className="input input-bordered w-full"
                                value={cantidad}
                                onChange={(e) =>
                                    setCantidad(parseInt(e.target.value) || 1)
                                }
                                min={1}
                                max={selectedProduct?.stock_actual || 1}
                                disabled={!selectedProduct}
                            />
                        </div>

                        {/* Discount Info */}
                        {getDiscountInfo()}

                        {/* Add to Cart Button */}
                        <button
                            className="btn btn-primary w-full"
                            onClick={handleAddToCart}
                            disabled={!selectedProduct}
                        >
                            <PlusCircleIcon className="w-5 h-5" />
                            Agregar al Carrito
                        </button>
                    </div>
                </div>
            </div>

            {/* Order Metadata Card */}
            <div className="card bg-base-100 shadow-sm border border-base-300">
                <div className="card-body p-4">
                    <h3 className="card-title text-lg mb-3">Información de Venta</h3>

                    <div className="space-y-3">
                        {/* Channel */}
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Canal de Venta</span>
                            </label>
                            <select
                                className="select select-bordered w-full"
                                value={canal}
                                onChange={(e) => setCanal(e.target.value as CanalVenta)}
                            >
                                <option value="presencial">Presencial</option>
                                <option value="whatsapp">WhatsApp</option>
                            </select>
                        </div>

                        {/* Courier */}
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Método de Envío</span>
                            </label>
                            <select
                                className="select select-bordered w-full"
                                value={metodoEnvio}
                                onChange={(e) =>
                                    setMetodoEnvio(e.target.value as MetodoEnvio)
                                }
                            >
                                <option value="presencial">Retiro en Tienda</option>
                                <option value="starken">Starken</option>
                                <option value="varmontt">Varmontt</option>
                                <option value="chevalier">Chevalier</option>
                            </select>
                        </div>

                        {/* Shipping Address */}
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Dirección de Envío</span>
                            </label>
                            <input
                                type="text"
                                placeholder="tienda"
                                className="input input-bordered w-full"
                                value={direccionEnvio}
                                onChange={(e) => setDireccionEnvio(e.target.value)}
                            />
                        </div>

                        {/* Payment Method */}
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Método de Pago</span>
                            </label>
                            <select
                                className="select select-bordered w-full"
                                value={metodoPago}
                                onChange={(e) =>
                                    setMetodoPago(e.target.value as MetodoPago)
                                }
                            >
                                <option value="efectivo">Efectivo</option>
                                <option value="transferencia">Transferencia</option>
                                <option value="tarjeta">Tarjeta</option>
                            </select>
                        </div>

                        {/* Manual Discount */}
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Descuento Manual (opcional)</span>
                            </label>
                            <input
                                type="number"
                                placeholder="0"
                                className="input input-bordered w-full"
                                value={descuentoManual}
                                onChange={(e) =>
                                    setDescuentoManual(parseFloat(e.target.value) || 0)
                                }
                                min={0}
                                step={100}
                            />
                            <label className="label">
                                <span className="label-text-alt text-info">
                                    Ingresa un monto en pesos chilenos
                                </span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
