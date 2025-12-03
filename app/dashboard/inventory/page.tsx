'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    PlusIcon,
    MagnifyingGlassIcon,
    PencilSquareIcon,
    TrashIcon,
    ArchiveBoxIcon,
    ClockIcon,
    CheckIcon,
    XMarkIcon
} from '@heroicons/react/24/outline';
import { productService } from '@/services/product.service';
import { Producto } from '@/types/inventory';
import Pagination from '@/components/ui/Pagination';
import toast from 'react-hot-toast';

export default function InventoryPage() {
    const [products, setProducts] = useState<Producto[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const itemsPerPage = 10;

    // Stock Editing State
    const [editingStockId, setEditingStockId] = useState<number | null>(null);
    const [tempStockValue, setTempStockValue] = useState<number>(0);
    const [stockAdjustmentReason, setStockAdjustmentReason] = useState('');

    useEffect(() => {
        loadProducts();
    }, [currentPage]); // Reload when page changes

    const loadProducts = async () => {
        try {
            setLoading(true);
            const offset = (currentPage - 1) * itemsPerPage;

            const data = await productService.getProducts({
                limit: itemsPerPage,
                offset,
                nombre: searchTerm || undefined
            });

            setProducts(data.items);
            setTotalItems(data.meta.total);
        } catch (error) {
            console.error('Error loading products:', error);
            toast.error('Error al cargar inventario');
        } finally {
            setLoading(false);
        }
    };

    // Trigger search when searchTerm changes
    useEffect(() => {
        setCurrentPage(1); // Reset to page 1 on search
        loadProducts();
    }, [searchTerm]);

    const handleDelete = async (id: number) => {
        if (!confirm('¿Estás seguro de desactivar este producto?')) return;

        try {
            await productService.deleteProduct(id);
            toast.success('Producto desactivado');
            loadProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
            toast.error('Error al desactivar producto');
        }
    };

    const handleStockClick = (product: Producto) => {
        setEditingStockId(product.id_producto);
        setTempStockValue(product.stock_actual);
        setStockAdjustmentReason('');
    };

    const handleStockSave = async (product: Producto) => {
        if (tempStockValue === product.stock_actual) {
            setEditingStockId(null);
            return;
        }
        if (!stockAdjustmentReason.trim()) {
            toast.error('Debe proporcionar un motivo');
            return;
        }

        const diff = tempStockValue - product.stock_actual;
        const type = diff > 0 ? 'ENTRADA' : 'SALIDA';
        const quantity = Math.abs(diff);

        try {
            await productService.adjustStock(product.id_producto, {
                cantidad: quantity,
                tipo: type,
                motivo: stockAdjustmentReason
            });
            toast.success('Stock actualizado');
            setEditingStockId(null);
            loadProducts();
        } catch (error) {
            console.error('Error updating stock:', error);
            toast.error('Error al actualizar stock');
        }
    };

    const handleCancelEdit = () => {
        setEditingStockId(null);
        setTempStockValue(0);
        setStockAdjustmentReason('');
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(amount);
    };

    const totalPages = Math.ceil(totalItems / itemsPerPage);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-neutral flex items-center gap-2">
                        <ArchiveBoxIcon className="w-8 h-8 text-secondary" />
                        Inventario
                    </h1>
                    <p className="text-neutral/60">Gestión de productos y stock</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/dashboard/inventory/movements" className="btn btn-outline gap-2">
                        <ClockIcon className="w-5 h-5" />
                        Movimientos
                    </Link>
                    <Link href="/dashboard/inventory/new" className="btn btn-secondary text-white gap-2">
                        <PlusIcon className="w-5 h-5" />
                        Nuevo Producto
                    </Link>
                </div>
            </div>

            <div className="card bg-base-100 shadow-sm border border-base-200">
                <div className="card-body p-4">
                    {/* Search Bar */}
                    <div className="relative max-w-md mb-6">
                        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral/40" />
                        <input
                            type="text"
                            placeholder="Buscar por nombre..."
                            className="input input-bordered w-full pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="table w-full">
                            <thead>
                                <tr className="bg-base-200/50 text-neutral/70">
                                    <th>Producto</th>
                                    <th>Proveedor</th>
                                    <th>Categoría</th>
                                    <th className="text-right">Costo Unit.</th>
                                    <th className="text-right">Precio Unit.</th>
                                    <th className="text-center">Stock</th>
                                    <th className="text-center">Estado</th>
                                    <th className="text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={8} className="text-center py-8">
                                            <span className="loading loading-spinner loading-lg text-secondary"></span>
                                        </td>
                                    </tr>
                                ) : products.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="text-center py-8 text-neutral/50">
                                            No se encontraron productos
                                        </td>
                                    </tr>
                                ) : (
                                    products.map((product) => (
                                        <tr key={product.id_producto} className="hover:bg-base-200/30 transition-colors">
                                            <td>
                                                <div className="font-bold text-neutral">{product.nombre}</div>
                                                {product.descripcion && (
                                                    <div className="text-xs text-neutral/50 truncate max-w-[200px]">
                                                        {product.descripcion}
                                                    </div>
                                                )}
                                            </td>
                                            <td>
                                                {product.proveedor ? (
                                                    <span className="text-sm text-neutral/80">{product.proveedor.nombre}</span>
                                                ) : (
                                                    <span className="text-xs italic text-neutral/40">Sin proveedor</span>
                                                )}
                                            </td>
                                            <td>
                                                <span className="badge badge-ghost badge-sm">{product.categoria}</span>
                                            </td>
                                            <td className="text-right text-neutral/60 font-mono text-xs">
                                                {formatCurrency(product.costo_unitario || 0)}
                                            </td>
                                            <td className="text-right font-medium">
                                                {formatCurrency(product.precio_unitario)}
                                            </td>
                                            <td className="text-center min-w-[200px]">
                                                {editingStockId === product.id_producto ? (
                                                    <div className="flex flex-col gap-2 p-2 bg-base-100 rounded-lg shadow-lg border border-base-200 absolute z-10 w-64 -ml-20">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs font-bold">Nuevo Stock</span>
                                                            <button onClick={handleCancelEdit} className="btn btn-xs btn-circle btn-ghost">
                                                                <XMarkIcon className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                        <input
                                                            type="number"
                                                            className="input input-sm input-bordered w-full"
                                                            value={tempStockValue}
                                                            onChange={(e) => setTempStockValue(Number(e.target.value))}
                                                            autoFocus
                                                        />
                                                        <input
                                                            type="text"
                                                            className="input input-sm input-bordered w-full"
                                                            placeholder="Motivo del ajuste..."
                                                            value={stockAdjustmentReason}
                                                            onChange={(e) => setStockAdjustmentReason(e.target.value)}
                                                        />
                                                        <button
                                                            onClick={() => handleStockSave(product)}
                                                            className="btn btn-sm btn-primary w-full"
                                                            disabled={!stockAdjustmentReason.trim()}
                                                        >
                                                            <CheckIcon className="w-4 h-4 mr-1" />
                                                            Guardar
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div
                                                        onClick={() => handleStockClick(product)}
                                                        className={`badge cursor-pointer hover:scale-105 transition-transform ${product.stock_actual > 10 ? 'badge-success badge-outline' : product.stock_actual > 0 ? 'badge-warning badge-outline' : 'badge-error badge-outline'}`}
                                                        title="Clic para ajustar stock"
                                                    >
                                                        {product.stock_actual}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="text-center">
                                                {product.activo ? (
                                                    <span className="text-xs text-success font-bold bg-success/10 px-2 py-1 rounded-full">Activo</span>
                                                ) : (
                                                    <span className="text-xs text-error font-bold bg-error/10 px-2 py-1 rounded-full">Inactivo</span>
                                                )}
                                            </td>
                                            <td className="text-center">
                                                <div className="flex justify-center gap-1">
                                                    <Link
                                                        href={`/dashboard/inventory/${product.id_producto}`}
                                                        className="btn btn-square btn-ghost btn-sm text-info hover:bg-info/10"
                                                        title="Editar / Ver Detalle"
                                                    >
                                                        <PencilSquareIcon className="w-4 h-4" />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(product.id_producto)}
                                                        className="btn btn-square btn-ghost btn-sm text-error hover:bg-error/10"
                                                        title="Desactivar"
                                                    >
                                                        <TrashIcon className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        totalItems={totalItems}
                        itemsPerPage={itemsPerPage}
                    />
                </div>
            </div>
        </div>
    );
}
