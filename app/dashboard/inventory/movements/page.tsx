'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    ArrowLeftIcon,
    MagnifyingGlassIcon,
    FunnelIcon,
    EyeIcon
} from '@heroicons/react/24/outline';
import { movementService } from '@/services/movement.service';
import { MovimientoInventario } from '@/types/inventory-movements';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function MovementsPage() {
    const [movements, setMovements] = useState<MovimientoInventario[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [filterType, setFilterType] = useState<string>('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        loadMovements();
    }, [filterType, startDate, endDate]);

    const loadMovements = async () => {
        try {
            setLoading(true);
            const data = await movementService.getMovements({
                tipo: filterType as any || undefined,
                fecha_inicio: startDate || undefined,
                fecha_fin: endDate || undefined,
                limit: 50 // Default limit
            });
            setMovements(data);
        } catch (error) {
            console.error('Error loading movements:', error);
            toast.error('Error al cargar movimientos');
        } finally {
            setLoading(false);
        }
    };

    const getBadgeColor = (type: string) => {
        switch (type) {
            case 'ENTRADA': return 'badge-success badge-outline';
            case 'SALIDA': return 'badge-error badge-outline';
            case 'AJUSTE': return 'badge-warning badge-outline';
            default: return 'badge-ghost';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/inventory" className="btn btn-circle btn-ghost">
                    <ArrowLeftIcon className="w-6 h-6" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-neutral">Movimientos de Inventario</h1>
                    <p className="text-neutral/60">Historial de cambios en el stock</p>
                </div>
            </div>

            <div className="card bg-base-100 shadow-sm border border-base-200">
                <div className="card-body p-4">
                    {/* Filters */}
                    <div className="flex flex-wrap gap-4 mb-6 items-end">
                        <div className="form-control w-full max-w-xs">
                            <label className="label">
                                <span className="label-text">Tipo de Movimiento</span>
                            </label>
                            <select
                                className="select select-bordered"
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                            >
                                <option value="">Todos</option>
                                <option value="ENTRADA">Entrada</option>
                                <option value="SALIDA">Salida</option>
                                <option value="AJUSTE">Ajuste</option>
                            </select>
                        </div>

                        <div className="form-control w-full max-w-xs">
                            <label className="label">
                                <span className="label-text">Fecha Inicio</span>
                            </label>
                            <input
                                type="date"
                                className="input input-bordered"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </div>

                        <div className="form-control w-full max-w-xs">
                            <label className="label">
                                <span className="label-text">Fecha Fin</span>
                            </label>
                            <input
                                type="date"
                                className="input input-bordered"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="table w-full">
                            <thead>
                                <tr className="bg-base-200/50 text-neutral/70">
                                    <th>Fecha</th>
                                    <th>Producto</th>
                                    <th className="text-center">Tipo</th>
                                    <th className="text-right">Cantidad</th>
                                    <th>Motivo</th>
                                    <th>Referencia</th>
                                    <th className="text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={7} className="text-center py-8">
                                            <span className="loading loading-spinner loading-lg text-secondary"></span>
                                        </td>
                                    </tr>
                                ) : movements.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="text-center py-8 text-neutral/50">
                                            No se encontraron movimientos
                                        </td>
                                    </tr>
                                ) : (
                                    movements.map((mov) => (
                                        <tr key={mov.id_movimiento} className="hover:bg-base-200/30 transition-colors">
                                            <td className="font-mono text-xs">
                                                {format(new Date(mov.fecha), 'dd/MM/yyyy HH:mm', { locale: es })}
                                            </td>
                                            <td className="font-medium">
                                                {mov.producto_nombre || `ID: ${mov.id_producto}`}
                                            </td>
                                            <td className="text-center">
                                                <div className={`badge ${getBadgeColor(mov.tipo)}`}>
                                                    {mov.tipo}
                                                </div>
                                            </td>
                                            <td className={`text-right font-bold ${mov.tipo === 'ENTRADA' || (mov.tipo === 'AJUSTE' && mov.cantidad > 0) ? 'text-success' : 'text-error'}`}>
                                                {mov.cantidad > 0 ? '+' : ''}{mov.cantidad}
                                            </td>
                                            <td className="max-w-[200px] truncate" title={mov.motivo}>
                                                {mov.motivo}
                                            </td>
                                            <td className="text-xs text-neutral/60">
                                                {mov.referencia || '-'}
                                            </td>
                                            <td className="text-center">
                                                <Link
                                                    href={`/dashboard/inventory/movements/${mov.id_movimiento}`}
                                                    className="btn btn-square btn-ghost btn-sm text-info"
                                                    title="Ver Detalle"
                                                >
                                                    <EyeIcon className="w-4 h-4" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
