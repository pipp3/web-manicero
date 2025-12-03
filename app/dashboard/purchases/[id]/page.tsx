'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeftIcon, PlusIcon, PencilIcon, TrashIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { purchaseService } from '@/services/purchase.service';
import { Compra, DetalleCompra, Proveedor, Producto } from '@/types/purchase';
import toast from 'react-hot-toast';

export default function PurchaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const resolvedParams = use(params);
    const purchaseId = parseInt(resolvedParams.id);

    const [purchase, setPurchase] = useState<Compra | null>(null);
    const [loading, setLoading] = useState(true);
    const [providers, setProviders] = useState<Proveedor[]>([]);
    const [products, setProducts] = useState<any[]>([]); // Using any for now as product type might vary

    // Edit Header State
    const [isEditingHeader, setIsEditingHeader] = useState(false);
    const [headerForm, setHeaderForm] = useState({
        id_proveedor: 0,
        numero_factura: '',
        observaciones: '',
        fecha: ''
    });

    // Add Detail State
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newDetail, setNewDetail] = useState({
        id_producto: 0,
        cantidad: 1,
        costo_unitario: 0
    });

    // Edit Detail State
    const [editingDetailId, setEditingDetailId] = useState<number | null>(null);
    const [editDetailForm, setEditDetailForm] = useState({
        cantidad: 0,
        costo_unitario: 0
    });

    useEffect(() => {
        loadData();
    }, [purchaseId]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [purchaseData, providersData, productsData] = await Promise.all([
                purchaseService.getPurchase(purchaseId),
                purchaseService.getProviders(),
                purchaseService.getProducts()
            ]);

            setPurchase(purchaseData);
            setProviders(providersData);
            setProducts(productsData);

            // Initialize header form
            setHeaderForm({
                id_proveedor: purchaseData.id_proveedor,
                numero_factura: purchaseData.numero_factura,
                observaciones: purchaseData.observaciones || '',
                fecha: new Date(purchaseData.fecha).toISOString().split('T')[0]
            });

        } catch (error) {
            console.error('Error loading purchase:', error);
            toast.error('Error al cargar la compra');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateHeader = async () => {
        try {
            await purchaseService.updatePurchase(purchaseId, {
                ...headerForm
            });
            toast.success('Cabecera actualizada');
            setIsEditingHeader(false);
            loadData(); // Reload to get fresh data
        } catch (error) {
            console.error('Error updating header:', error);
            toast.error('Error al actualizar la cabecera');
        }
    };

    const handleAddDetail = async () => {
        if (!newDetail.id_producto || newDetail.cantidad <= 0 || newDetail.costo_unitario < 0) {
            toast.error('Datos inválidos');
            return;
        }

        try {
            await purchaseService.createDetail(purchaseId, {
                id_producto: newDetail.id_producto,
                cantidad: newDetail.cantidad,
                costo_unitario: newDetail.costo_unitario,
                subtotal: newDetail.cantidad * newDetail.costo_unitario
            });
            toast.success('Producto agregado');
            setIsAddModalOpen(false);
            setNewDetail({ id_producto: 0, cantidad: 1, costo_unitario: 0 });
            loadData();
        } catch (error) {
            console.error('Error adding detail:', error);
            toast.error('Error al agregar producto');
        }
    };

    const handleUpdateDetail = async (id_detalle: number) => {
        try {
            await purchaseService.updateDetail(id_detalle, {
                cantidad: editDetailForm.cantidad,
                costo_unitario: editDetailForm.costo_unitario,
                subtotal: editDetailForm.cantidad * editDetailForm.costo_unitario
            });
            toast.success('Detalle actualizado');
            setEditingDetailId(null);
            loadData();
        } catch (error) {
            console.error('Error updating detail:', error);
            toast.error('Error al actualizar detalle');
        }
    };

    const handleDeleteDetail = async (id_detalle: number) => {
        if (!confirm('¿Estás seguro de eliminar este producto? Esto reversará el inventario.')) return;

        try {
            await purchaseService.deleteDetail(id_detalle);
            toast.success('Producto eliminado');
            loadData();
        } catch (error) {
            console.error('Error deleting detail:', error);
            toast.error('Error al eliminar producto');
        }
    };

    const startEditingDetail = (detail: DetalleCompra) => {
        setEditingDetailId(detail.id_detalle);
        setEditDetailForm({
            cantidad: Number(detail.cantidad),
            costo_unitario: Number(detail.costo_unitario)
        });
    };

    if (loading) {
        return <div className="flex justify-center p-8"><span className="loading loading-spinner loading-lg text-primary"></span></div>;
    }

    if (!purchase) {
        return <div className="p-8 text-center">Compra no encontrada</div>;
    }

    return (
        <div className="space-y-6 max-w-6xl mx-auto pb-20">
            {/* Header Navigation */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard/purchases" className="btn btn-circle btn-ghost">
                    <ArrowLeftIcon className="w-6 h-6" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-neutral">Detalle de Compra #{purchase.id_compra}</h1>
                    <p className="text-neutral/60">
                        Estado: <span className={`badge ${purchase.estado === 'registrada' ? 'badge-success text-white' : 'badge-error text-white'}`}>{purchase.estado}</span>
                    </p>
                </div>
            </div>

            {/* Header Card */}
            <div className="card bg-base-100 shadow-sm border border-base-200">
                <div className="card-body">
                    <div className="flex justify-between items-start mb-4">
                        <h2 className="card-title text-lg">Información General</h2>
                        {!isEditingHeader && purchase.estado === 'registrada' && (
                            <button onClick={() => setIsEditingHeader(true)} className="btn btn-ghost btn-sm text-primary">
                                <PencilIcon className="w-4 h-4 mr-1" /> Editar
                            </button>
                        )}
                    </div>

                    {isEditingHeader ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="form-control">
                                <label className="label">Proveedor</label>
                                <select
                                    className="select select-bordered"
                                    value={headerForm.id_proveedor}
                                    onChange={e => setHeaderForm({ ...headerForm, id_proveedor: Number(e.target.value) })}
                                >
                                    {providers.map(p => (
                                        <option key={p.id_proveedor} value={p.id_proveedor}>{p.nombre}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-control">
                                <label className="label">N° Factura</label>
                                <input
                                    type="text"
                                    className="input input-bordered"
                                    value={headerForm.numero_factura}
                                    onChange={e => setHeaderForm({ ...headerForm, numero_factura: e.target.value })}
                                />
                            </div>
                            <div className="form-control">
                                <label className="label">Fecha</label>
                                <input
                                    type="date"
                                    className="input input-bordered"
                                    value={headerForm.fecha}
                                    onChange={e => setHeaderForm({ ...headerForm, fecha: e.target.value })}
                                />
                            </div>
                            <div className="form-control">
                                <label className="label">Observaciones</label>
                                <input
                                    type="text"
                                    className="input input-bordered"
                                    value={headerForm.observaciones}
                                    onChange={e => setHeaderForm({ ...headerForm, observaciones: e.target.value })}
                                />
                            </div>
                            <div className="col-span-full flex justify-end gap-2 mt-4">
                                <button onClick={() => setIsEditingHeader(false)} className="btn btn-ghost">Cancelar</button>
                                <button onClick={handleUpdateHeader} className="btn btn-primary text-white">Guardar Cambios</button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div>
                                <p className="text-sm text-neutral/60">Proveedor</p>
                                <p className="font-medium">{purchase.proveedor?.nombre || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-neutral/60">N° Factura</p>
                                <p className="font-medium">{purchase.numero_factura}</p>
                            </div>
                            <div>
                                <p className="text-sm text-neutral/60">Fecha</p>
                                <p className="font-medium">{new Date(purchase.fecha).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <p className="text-sm text-neutral/60">Observaciones</p>
                                <p className="font-medium">{purchase.observaciones || '-'}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Details Table */}
            <div className="card bg-base-100 shadow-sm border border-base-200">
                <div className="card-body p-0">
                    <div className="p-4 border-b border-base-200 flex justify-between items-center">
                        <h2 className="card-title text-lg">Productos</h2>
                        {purchase.estado === 'registrada' && (
                            <button onClick={() => setIsAddModalOpen(true)} className="btn btn-primary btn-sm gap-2 text-white">
                                <PlusIcon className="w-4 h-4" /> Agregar Producto
                            </button>
                        )}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="table w-full">
                            <thead className="bg-base-100">
                                <tr>
                                    <th>Producto</th>
                                    <th className="text-right">Costo Unit.</th>
                                    <th className="text-center">Cantidad</th>
                                    <th className="text-right">Subtotal</th>
                                    <th className="text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {purchase.detalles?.map((detail) => (
                                    <tr key={detail.id_detalle} className="hover:bg-base-50">
                                        <td>
                                            <div className="font-medium">{detail.producto?.nombre}</div>
                                            <div className="text-xs text-neutral/50">ID: {detail.id_producto}</div>
                                        </td>

                                        {editingDetailId === detail.id_detalle ? (
                                            <>
                                                <td className="text-right">
                                                    <input
                                                        type="number"
                                                        className="input input-bordered input-sm w-24 text-right"
                                                        value={editDetailForm.costo_unitario}
                                                        onChange={e => setEditDetailForm({ ...editDetailForm, costo_unitario: Number(e.target.value) })}
                                                    />
                                                </td>
                                                <td className="text-center">
                                                    <input
                                                        type="number"
                                                        className="input input-bordered input-sm w-20 text-center"
                                                        value={editDetailForm.cantidad}
                                                        onChange={e => setEditDetailForm({ ...editDetailForm, cantidad: Number(e.target.value) })}
                                                    />
                                                </td>
                                                <td className="text-right font-medium">
                                                    ${(editDetailForm.cantidad * editDetailForm.costo_unitario).toLocaleString()}
                                                </td>
                                                <td className="text-center">
                                                    <div className="flex justify-center gap-1">
                                                        <button onClick={() => handleUpdateDetail(detail.id_detalle)} className="btn btn-square btn-xs btn-success text-white">
                                                            <CheckIcon className="w-4 h-4" />
                                                        </button>
                                                        <button onClick={() => setEditingDetailId(null)} className="btn btn-square btn-xs btn-ghost">
                                                            <XMarkIcon className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td className="text-right">
                                                    ${Number(detail.costo_unitario).toLocaleString()}
                                                </td>
                                                <td className="text-center font-medium">
                                                    {Number(detail.cantidad)}
                                                </td>
                                                <td className="text-right font-bold">
                                                    ${Number(detail.subtotal).toLocaleString()}
                                                </td>
                                                <td className="text-center">
                                                    {purchase.estado === 'registrada' && (
                                                        <div className="flex justify-center gap-1">
                                                            <button onClick={() => startEditingDetail(detail)} className="btn btn-square btn-sm btn-ghost text-info">
                                                                <PencilIcon className="w-4 h-4" />
                                                            </button>
                                                            <button onClick={() => handleDeleteDetail(detail.id_detalle)} className="btn btn-square btn-sm btn-ghost text-error">
                                                                <TrashIcon className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))}
                                <tr className="bg-base-100 font-bold text-lg">
                                    <td colSpan={3} className="text-right">Total:</td>
                                    <td className="text-right text-primary">
                                        ${Number(purchase.total).toLocaleString()}
                                    </td>
                                    <td></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Add Product Modal */}
            {isAddModalOpen && (
                <div className="modal modal-open">
                    <div className="modal-box">
                        <h3 className="font-bold text-lg mb-4 text-base-content">Agregar Producto</h3>
                        <div className="space-y-4">
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text font-medium text-base-content">Producto</span>
                                </label>
                                <select
                                    className="select select-bordered w-full text-base-content"
                                    value={newDetail.id_producto}
                                    onChange={e => {
                                        const prod = products.find(p => p.id_producto === Number(e.target.value));
                                        setNewDetail({
                                            ...newDetail,
                                            id_producto: Number(e.target.value),
                                            costo_unitario: prod ? prod.precio_unitario : 0 // Default to price
                                        });
                                    }}
                                >
                                    <option value={0}>Seleccione un producto...</option>
                                    {products.map(p => (
                                        <option key={p.id_producto} value={p.id_producto}>
                                            {p.nombre} (Stock: {p.stock_actual})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-medium text-base-content">Cantidad</span>
                                    </label>
                                    <input
                                        type="number"
                                        className="input input-bordered text-base-content"
                                        min="1"
                                        value={newDetail.cantidad}
                                        onChange={e => setNewDetail({ ...newDetail, cantidad: Number(e.target.value) })}
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text font-medium text-base-content">Costo Unitario</span>
                                    </label>
                                    <input
                                        type="number"
                                        className="input input-bordered text-base-content"
                                        min="0"
                                        value={newDetail.costo_unitario}
                                        onChange={e => setNewDetail({ ...newDetail, costo_unitario: Number(e.target.value) })}
                                    />
                                </div>
                            </div>
                            <div className="text-right font-bold text-lg text-base-content">
                                Subtotal: ${(newDetail.cantidad * newDetail.costo_unitario).toLocaleString()}
                            </div>
                        </div>
                        <div className="modal-action">
                            <button onClick={() => setIsAddModalOpen(false)} className="btn">Cancelar</button>
                            <button onClick={handleAddDetail} className="btn btn-primary text-white">Agregar</button>
                        </div>
                    </div>
                    <form method="dialog" className="modal-backdrop">
                        <button onClick={() => setIsAddModalOpen(false)}>close</button>
                    </form>
                </div>
            )}
        </div>
    );
}
