import React, { useState, useEffect } from 'react';
import { productService } from '@/services/product.service';
import { Producto } from '@/types/inventory';
import { toast } from 'react-hot-toast';

interface AddProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (productId: number, quantity: number) => Promise<void>;
}

export default function AddProductModal({ isOpen, onClose, onAdd }: AddProductModalProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [products, setProducts] = useState<Producto[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [isSearching, setIsSearching] = useState(false);
    const [isAdding, setIsAdding] = useState(false);

    // Debounced search
    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchTerm.length >= 2) {
                setIsSearching(true);
                try {
                    const results = await productService.searchProducts(searchTerm);
                    setProducts(results);
                } catch (error) {
                    console.error('Error searching products:', error);
                } finally {
                    setIsSearching(false);
                }
            } else {
                setProducts([]);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const handleAdd = async () => {
        if (!selectedProduct) return;
        if (quantity <= 0) {
            toast.error('La cantidad debe ser mayor a 0');
            return;
        }
        if (quantity > selectedProduct.stock_actual) {
            toast.error(`Stock insuficiente. Disponible: ${selectedProduct.stock_actual}`);
            return;
        }

        setIsAdding(true);
        try {
            await onAdd(selectedProduct.id_producto, quantity);
            onClose();
            // Reset state
            setSearchTerm('');
            setSelectedProduct(null);
            setQuantity(1);
        } catch (error) {
            console.error('Error adding product:', error);
        } finally {
            setIsAdding(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal modal-open">
            <div className="modal-box">
                <h3 className="font-bold text-lg mb-4">Agregar Producto</h3>

                <div className="form-control w-full mb-4">
                    <label className="label">
                        <span className="label-text">Buscar Producto</span>
                    </label>
                    <input
                        type="text"
                        placeholder="Nombre del producto..."
                        className="input input-bordered w-full"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        autoFocus
                    />
                </div>

                {/* Search Results */}
                {products.length > 0 && !selectedProduct && (
                    <ul className="menu bg-base-200 w-full rounded-box max-h-48 overflow-y-auto mb-4">
                        {products.map((product) => (
                            <li key={product.id_producto}>
                                <a
                                    onClick={() => {
                                        setSelectedProduct(product);
                                        setSearchTerm(product.nombre);
                                        setProducts([]);
                                    }}
                                    className="flex justify-between"
                                >
                                    <span>{product.nombre}</span>
                                    <span className="badge badge-sm">Stock: {product.stock_actual}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                )}

                {isSearching && <div className="text-center text-sm text-base-content/50">Buscando...</div>}

                {selectedProduct && (
                    <div className="bg-base-200 p-4 rounded-lg mb-4">
                        <p className="font-semibold">{selectedProduct.nombre}</p>
                        <p className="text-sm">Precio: ${selectedProduct.precio_unitario}</p>
                        <p className="text-sm">Stock: {selectedProduct.stock_actual}</p>
                    </div>
                )}

                <div className="form-control w-full mb-6">
                    <label className="label">
                        <span className="label-text">Cantidad</span>
                    </label>
                    <input
                        type="number"
                        min="1"
                        className="input input-bordered w-full"
                        value={quantity}
                        onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                    />
                </div>

                <div className="modal-action">
                    <button className="btn" onClick={onClose} disabled={isAdding}>
                        Cancelar
                    </button>
                    <button
                        className={`btn btn-primary ${isAdding ? 'loading' : ''}`}
                        onClick={handleAdd}
                        disabled={!selectedProduct || quantity <= 0 || isAdding}
                    >
                        Agregar
                    </button>
                </div>
            </div>
        </div>
    );
}
