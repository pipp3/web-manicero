'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { PlusIcon, EyeIcon, PencilIcon, XMarkIcon, ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import { purchaseService } from '@/services/purchase.service';
import { Compra } from '@/types/purchase';
import toast from 'react-hot-toast';

export default function PurchasesPage() {
    const [purchases, setPurchases] = useState<Compra[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortConfig, setSortConfig] = useState<{ key: keyof Compra; direction: 'asc' | 'desc' } | null>(null);
    const [isVoidModalOpen, setIsVoidModalOpen] = useState(false);
    const [selectedPurchaseId, setSelectedPurchaseId] = useState<number | null>(null);

    const sortedPurchases = useMemo(() => {
        let sortableItems = [...purchases];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                let aValue: any = a[sortConfig.key];
                let bValue: any = b[sortConfig.key];

                if (sortConfig.key === 'fecha') {
                    aValue = new Date(a.fecha).getTime();
                    bValue = new Date(b.fecha).getTime();
                }

                // Handle potential undefined, null or object values safely
                if (aValue == null || bValue == null) {
                    return 0;
                }

                if (typeof aValue === 'object' || typeof bValue === 'object') {
                    return 0; // Skip sorting for objects like 'proveedor' for now
                }

                // Safe comparison for primitives (string, number)
                if (aValue < bValue) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (aValue > bValue) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [purchases, sortConfig]);

    const requestSort = (key: keyof Compra) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    useEffect(() => {
        loadPurchases();
    }, []);

    const loadPurchases = async () => {
        try {
            setLoading(true);
            const data = await purchaseService.getPurchases();
            setPurchases(data);
        } catch (error) {
            console.error('Error loading purchases:', error);
            toast.error('Error al cargar las compras');
        } finally {
            setLoading(false);
        }
    };

    const openVoidModal = (id: number) => {
        setSelectedPurchaseId(id);
        setIsVoidModalOpen(true);
    };

    const closeVoidModal = () => {
        setIsVoidModalOpen(false);
        setSelectedPurchaseId(null);
    };

    const confirmVoidPurchase = async () => {
        if (!selectedPurchaseId) return;

        try {
            await purchaseService.voidPurchase(selectedPurchaseId);
            toast.success('Compra anulada correctamente');
            loadPurchases();
            closeVoidModal();
        } catch (error) {
            console.error('Error voiding purchase:', error);
            toast.error('Error al anular la compra');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-neutral">Compras a Proveedores</h1>
                    <p className="text-neutral/60">Gestiona las compras y el abastecimiento de inventario</p>
                </div>
                <Link
                    href="/dashboard/purchases/new"
                    className="btn btn-primary text-white gap-2"
                >
                    <PlusIcon className="w-5 h-5" />
                    Nueva Compra
                </Link>
            </div>

            <div className="glass-panel rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="table w-full">
                        <thead>
                            <tr className="bg-base-200/50 text-neutral/70">
                                <th>ID</th>
                                <th
                                    className="cursor-pointer hover:bg-base-200 transition-colors"
                                    onClick={() => requestSort('fecha')}
                                >
                                    <div className="flex items-center gap-2">
                                        Fecha
                                        {sortConfig?.key === 'fecha' && (
                                            sortConfig.direction === 'asc'
                                                ? <ChevronUpIcon className="w-4 h-4" />
                                                : <ChevronDownIcon className="w-4 h-4" />
                                        )}
                                    </div>
                                </th>
                                <th>Proveedor</th>
                                <th>Factura</th>
                                <th>Total</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-8">
                                        <span className="loading loading-spinner loading-lg text-primary"></span>
                                    </td>
                                </tr>
                            ) : purchases.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-8 text-neutral/50">
                                        No hay compras registradas
                                    </td>
                                </tr>
                            ) : (
                                sortedPurchases.map((purchase) => (
                                    <tr key={purchase.id_compra} className="hover:bg-base-200/30 transition-colors">
                                        <td className="font-medium">#{purchase.id_compra}</td>
                                        <td>{new Date(purchase.fecha).toLocaleDateString()}</td>
                                        <td>{purchase.proveedor?.nombre || 'N/A'}</td>
                                        <td>{purchase.numero_factura}</td>
                                        <td className="font-bold text-primary">
                                            {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(purchase.total)}
                                        </td>
                                        <td>
                                            <span className={`badge ${purchase.estado === 'registrada' ? 'badge-success text-white' :
                                                purchase.estado === 'anulada' ? 'badge-error text-white' : 'badge-ghost'
                                                }`}>
                                                {purchase.estado}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={`/dashboard/purchases/${purchase.id_compra}`}
                                                    className="btn btn-sm btn-ghost btn-square text-info"
                                                    title="Ver Detalle"
                                                >
                                                    <EyeIcon className="w-5 h-5" />
                                                </Link>
                                                {purchase.estado === 'registrada' && (
                                                    <button
                                                        onClick={() => openVoidModal(purchase.id_compra)}
                                                        className="btn btn-sm btn-ghost btn-square text-error"
                                                        title="Anular Compra"
                                                    >
                                                        <XMarkIcon className="w-5 h-5" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Confirmation Modal */}
            {isVoidModalOpen && (
                <div className="modal modal-open">
                    <div className="modal-box">
                        <h3 className="font-bold text-lg text-error">Anular Compra</h3>
                        <p className="py-4">¿Estás seguro de que deseas anular esta compra? Esta acción no se puede deshacer.</p>
                        <div className="modal-action">
                            <button className="btn" onClick={closeVoidModal}>Cancelar</button>
                            <button className="btn btn-error text-white" onClick={confirmVoidPurchase}>Confirmar Anulación</button>
                        </div>
                    </div>
                    <form method="dialog" className="modal-backdrop">
                        <button onClick={closeVoidModal}>close</button>
                    </form>
                </div>
            )}
        </div>
    );
}
