import React, { useState, useEffect } from 'react';
import { productService } from '@/services/product.service';
import { Producto } from '@/types/inventory';
import { toast } from 'react-hot-toast';

interface EditDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    detail: {
        id_detalle: number;
        id_producto: number;
        nombre_producto: string;
        cantidad: number;
    } | null;
    onUpdate: (idDetalle: number, data: { cantidad: number; id_producto?: number }) => Promise<void>;
}

export default function EditDetailModal({ isOpen, onClose, detail, onUpdate }: EditDetailModalProps) {
    const [quantity, setQuantity] = useState(1);
    const [isChangingProduct, setIsChangingProduct] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [products, setProducts] = useState<Producto[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        if (detail) {
            setQuantity(detail.cantidad);
            setIsChangingProduct(false);
            setSelectedProduct(null);
            setSearchTerm('');
        }
    }, [detail]);

    // Debounced search
    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (isChangingProduct && searchTerm.length >= 2) {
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
    }, [searchTerm, isChangingProduct]);

    const handleUpdate = async () => {
        if (!detail) return;
        if (quantity <= 0) {
            toast.error('La cantidad debe ser mayor a 0');
            return;
        }

        setIsUpdating(true);
        try {
            const updateData: any = { cantidad: quantity };
            if (isChangingProduct && selectedProduct) {
                updateData.id_producto = selectedProduct.id_producto;
            }

            await onUpdate(detail.id_detalle, updateData);
            onClose();
        } catch (error) {
            console.error('Error updating detail:', error);
        } finally {
            setIsUpdating(false);
        }
    };

    if (!isOpen || !detail) return null;

    return (
        <div className="modal modal-open">
            <div className="modal-box">
                <h3 className="font-bold text-lg mb-4">Editar Detalle</h3>

                <div className="form-control w-full mb-4">
                    <label className="label cursor-pointer justify-start gap-4">
                        <span className="label-text font-semibold">Producto Actual:</span>
                        <span>{detail.nombre_producto}</span>
                    </label>
                </div>

                <div className="form-control w-full mb-4">
                    <label className="label cursor-pointer justify-start gap-2">
                        <input
                            type="checkbox"
                            className="checkbox checkbox-sm"
                            checked={isChangingProduct}
                            onChange={(e) => setIsChangingProduct(e.target.checked)}
                        />
                        <span className="label-text">Cambiar producto</span>
                    </label>
                </div>

                {isChangingProduct && (
                    <div className="form-control w-full mb-4">
                        <input
                            type="text"
                            placeholder="Buscar nuevo producto..."
                            className="input input-bordered w-full"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            autoFocus
                        />

                        {/* Search Results */}
                        {products.length > 0 && !selectedProduct && (
                            <ul className="menu bg-base-200 w-full rounded-box max-h-48 overflow-y-auto mt-2">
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

                        {selectedProduct && (
                            <div className="bg-base-200 p-2 rounded mt-2 text-sm">
                                Nuevo: <strong>{selectedProduct.nombre}</strong>
                                <button
                                    className="btn btn-xs btn-ghost ml-2 text-error"
                                    onClick={() => {
                                        setSelectedProduct(null);
                                        setSearchTerm('');
                                    }}
                                >
                                    X
                                </button>
                            </div>
                        )}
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
                    <button className="btn" onClick={onClose} disabled={isUpdating}>
                        Cancelar
                    </button>
                    <button
                        className={`btn btn-primary ${isUpdating ? 'loading' : ''}`}
                        onClick={handleUpdate}
                        disabled={quantity <= 0 || isUpdating || (isChangingProduct && !selectedProduct)}
                    >
                        Guardar Cambios
                    </button>
                </div>
            </div>
        </div>
    );
}
