'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    ArrowLeftIcon,
    TrashIcon,
    CubeIcon,
    CurrencyDollarIcon,
    PlusIcon,
    XMarkIcon
} from '@heroicons/react/24/outline';
import { productService } from '@/services/product.service';
import { providerService } from '@/services/provider.service';
import { Producto, PrecioEscala } from '@/types/inventory';
import { Proveedor } from '@/types/purchase';
import toast from 'react-hot-toast';

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const resolvedParams = use(params);
    const productId = parseInt(resolvedParams.id);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [product, setProduct] = useState<Producto | null>(null);
    const [providers, setProviders] = useState<Proveedor[]>([]);
    const [scales, setScales] = useState<PrecioEscala[]>([]);

    // Stock Adjustment State
    const [showStockModal, setShowStockModal] = useState(false);
    const [stockForm, setStockForm] = useState({
        cantidad: '',
        tipo: 'ENTRADA' as 'ENTRADA' | 'SALIDA',
        motivo: ''
    });

    // Scale (Format) State
    const [newFormat, setNewFormat] = useState('');

    useEffect(() => {
        loadData();
    }, [productId]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [productData, providersData, scalesData] = await Promise.all([
                productService.getProduct(productId),
                providerService.getProviders({ activo: true }),
                productService.getScales(productId)
            ]);
            setProduct(productData.producto);
            setProviders(providersData);
            setScales(scalesData);
        } catch (error) {
            console.error('Error loading data:', error);
            toast.error('Error al cargar datos del producto');
            router.push('/dashboard/inventory');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!product) return;

        try {
            setSaving(true);
            await productService.updateProduct(productId, {
                nombre: product.nombre,
                descripcion: product.descripcion,
                categoria: product.categoria,
                precio_unitario: product.precio_unitario,
                precio_por_mayor: product.precio_por_mayor,
                costo_unitario: product.costo_unitario,
                id_proveedor: product.id_proveedor,
                activo: product.activo
            });
            toast.success('Producto actualizado');
        } catch (error) {
            console.error('Error updating product:', error);
            toast.error('Error al actualizar producto');
        } finally {
            setSaving(false);
        }
    };

    const handleStockAdjustment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!stockForm.cantidad || !stockForm.motivo) {
            toast.error('Completa todos los campos');
            return;
        }

        try {
            await productService.adjustStock(productId, {
                cantidad: Number(stockForm.cantidad),
                tipo: stockForm.tipo,
                motivo: stockForm.motivo
            });
            toast.success('Stock ajustado correctamente');
            setShowStockModal(false);
            setStockForm({ cantidad: '', tipo: 'ENTRADA', motivo: '' });
            loadData(); // Reload to see new stock
        } catch (error) {
            console.error('Error adjusting stock:', error);
            toast.error('Error al ajustar stock');
        }
    };

    const handleAddFormat = async () => {
        if (!newFormat) return;

        try {
            await productService.createScale(productId, {
                id_producto: productId,
                cantidad_minima: Number(newFormat)
            });
            toast.success('Formato agregado');
            setNewFormat('');
            const updatedScales = await productService.getScales(productId);
            setScales(updatedScales);
        } catch (error) {
            console.error('Error adding format:', error);
            toast.error('Error al agregar formato (posible duplicado)');
        }
    };

    const handleDeleteFormat = async (scaleId: number) => {
        if (!confirm('¿Eliminar este formato?')) return;

        try {
            await productService.deleteScale(scaleId);
            toast.success('Formato eliminado');
            const updatedScales = await productService.getScales(productId);
            setScales(updatedScales);
        } catch (error) {
            console.error('Error deleting format:', error);
            toast.error('Error al eliminar formato');
        }
    };

    if (loading || !product) {
        return <div className="flex justify-center p-8"><span className="loading loading-spinner loading-lg text-secondary"></span></div>;
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/inventory" className="btn btn-circle btn-ghost">
                        <ArrowLeftIcon className="w-6 h-6" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-neutral">{product.nombre}</h1>
                        <div className="flex items-center gap-2 text-sm text-neutral/60">
                            <span className="badge badge-ghost badge-sm">{product.categoria}</span>
                            <span>•</span>
                            <span>Stock: <span className={product.stock_actual > 0 ? 'text-success font-bold' : 'text-error font-bold'}>{product.stock_actual}</span></span>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowStockModal(true)}
                        className="btn btn-secondary text-white gap-2"
                    >
                        <CubeIcon className="w-5 h-5" />
                        Ajustar Stock
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Info Form */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="card bg-base-100 shadow-sm border border-base-200">
                        <div className="card-body">
                            <h2 className="card-title text-lg mb-4">Información del Producto</h2>
                            <form onSubmit={handleUpdateProduct} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="form-control">
                                        <label className="label">Nombre</label>
                                        <input
                                            type="text"
                                            className="input input-bordered"
                                            value={product.nombre}
                                            onChange={e => setProduct({ ...product, nombre: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="form-control">
                                        <label className="label">Categoría</label>
                                        <select
                                            className="select select-bordered"
                                            value={product.categoria}
                                            onChange={e => setProduct({ ...product, categoria: e.target.value })}
                                        >
                                            <option value="Frutos Secos">Frutos Secos</option>
                                            <option value="Semillas">Semillas</option>
                                            <option value="Confites">Confites</option>
                                            <option value="Harinas">Harinas</option>
                                            <option value="Otros">Otros</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-control">
                                    <label className="label">Descripción</label>
                                    <textarea
                                        className="textarea textarea-bordered h-20"
                                        value={product.descripcion || ''}
                                        onChange={e => setProduct({ ...product, descripcion: e.target.value })}
                                    ></textarea>
                                </div>

                                <div className="form-control">
                                    <label className="label">Proveedor</label>
                                    <select
                                        className="select select-bordered"
                                        value={product.id_proveedor}
                                        onChange={e => setProduct({ ...product, id_proveedor: Number(e.target.value) })}
                                        required
                                    >
                                        {providers.map(p => (
                                            <option key={p.id_proveedor} value={p.id_proveedor}>{p.nombre}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="form-control">
                                        <label className="label">Costo Unitario</label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral/50">$</span>
                                            <input
                                                type="number"
                                                className="input input-bordered pl-8 w-full"
                                                value={product.costo_unitario || ''}
                                                onChange={e => setProduct({ ...product, costo_unitario: Number(e.target.value) })}
                                                min="0"
                                            />
                                        </div>
                                    </div>
                                    <div className="form-control">
                                        <label className="label">Precio Unitario</label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral/50">$</span>
                                            <input
                                                type="number"
                                                className="input input-bordered pl-8 w-full"
                                                value={product.precio_unitario}
                                                onChange={e => setProduct({ ...product, precio_unitario: Number(e.target.value) })}
                                                min="0"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="form-control">
                                        <label className="label">Precio Mayorista (&gt;5)</label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral/50">$</span>
                                            <input
                                                type="number"
                                                className="input input-bordered pl-8 w-full"
                                                value={product.precio_por_mayor}
                                                onChange={e => setProduct({ ...product, precio_por_mayor: Number(e.target.value) })}
                                                min="0"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="form-control">
                                    <label className="label cursor-pointer justify-start gap-4">
                                        <span className="label-text">Activo</span>
                                        <input
                                            type="checkbox"
                                            className="toggle toggle-success"
                                            checked={product.activo}
                                            onChange={e => setProduct({ ...product, activo: e.target.checked })}
                                        />
                                    </label>
                                </div>

                                <div className="card-actions justify-end mt-4">
                                    <button type="submit" className="btn btn-primary text-white" disabled={saving}>
                                        {saving ? <span className="loading loading-spinner"></span> : 'Guardar Cambios'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info: Formats */}
                <div className="space-y-6">
                    <div className="card bg-base-100 shadow-sm border border-base-200">
                        <div className="card-body p-5">
                            <h2 className="card-title text-base flex items-center gap-2">
                                <CurrencyDollarIcon className="w-5 h-5 text-secondary" />
                                Formatos de Venta
                            </h2>
                            <p className="text-xs text-neutral/60 mb-4">
                                Define los formatos (gramajes/unidades) en los que se vende este producto.
                            </p>

                            <div className="space-y-2">
                                {scales.map(scale => (
                                    <div key={scale.id_escala} className="flex items-center justify-between bg-base-200/50 p-2 rounded-lg">
                                        <span className="font-medium text-sm">Formato: {scale.cantidad_minima}</span>
                                        <button
                                            onClick={() => handleDeleteFormat(scale.id_escala)}
                                            className="btn btn-ghost btn-xs text-error"
                                        >
                                            <XMarkIcon className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                                {scales.length === 0 && (
                                    <div className="text-center py-4 text-xs text-neutral/40 italic">
                                        Sin formatos definidos
                                    </div>
                                )}
                            </div>

                            <div className="divider my-2"></div>

                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    placeholder="Ej. 500"
                                    className="input input-bordered input-sm w-full"
                                    value={newFormat}
                                    onChange={e => setNewFormat(e.target.value)}
                                />
                                <button
                                    onClick={handleAddFormat}
                                    className="btn btn-secondary btn-sm btn-square text-white"
                                    disabled={!newFormat}
                                >
                                    <PlusIcon className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stock Adjustment Modal */}
            {showStockModal && (
                <div className="modal modal-open">
                    <div className="modal-box">
                        <h3 className="font-bold text-lg mb-4">Ajuste de Stock Manual</h3>
                        <form onSubmit={handleStockAdjustment} className="space-y-4">
                            <div className="form-control">
                                <label className="label">Tipo de Movimiento</label>
                                <div className="flex gap-4">
                                    <label className="label cursor-pointer gap-2">
                                        <input
                                            type="radio"
                                            name="tipo"
                                            className="radio radio-success"
                                            checked={stockForm.tipo === 'ENTRADA'}
                                            onChange={() => setStockForm({ ...stockForm, tipo: 'ENTRADA' })}
                                        />
                                        <span className="label-text">Entrada (+)</span>
                                    </label>
                                    <label className="label cursor-pointer gap-2">
                                        <input
                                            type="radio"
                                            name="tipo"
                                            className="radio radio-error"
                                            checked={stockForm.tipo === 'SALIDA'}
                                            onChange={() => setStockForm({ ...stockForm, tipo: 'SALIDA' })}
                                        />
                                        <span className="label-text">Salida (-)</span>
                                    </label>
                                </div>
                            </div>

                            <div className="form-control">
                                <label className="label">Cantidad</label>
                                <input
                                    type="number"
                                    className="input input-bordered w-full"
                                    value={stockForm.cantidad}
                                    onChange={e => setStockForm({ ...stockForm, cantidad: e.target.value })}
                                    min="1"
                                    required
                                />
                            </div>

                            <div className="form-control">
                                <label className="label">Motivo</label>
                                <input
                                    type="text"
                                    placeholder="Ej. Corrección de inventario, merma, etc."
                                    className="input input-bordered w-full"
                                    value={stockForm.motivo}
                                    onChange={e => setStockForm({ ...stockForm, motivo: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="modal-action">
                                <button type="button" className="btn" onClick={() => setShowStockModal(false)}>Cancelar</button>
                                <button type="submit" className="btn btn-primary text-white">Confirmar Ajuste</button>
                            </div>
                        </form>
                    </div>
                    <div className="modal-backdrop" onClick={() => setShowStockModal(false)}></div>
                </div>
            )}
        </div>
    );
}
