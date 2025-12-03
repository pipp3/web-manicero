'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
    ArrowLeftIcon,
    CalendarIcon,
    CubeIcon,
    DocumentTextIcon,
    TagIcon,
    UserIcon
} from '@heroicons/react/24/outline';
import { movementService } from '@/services/movement.service';
import { MovimientoInventario } from '@/types/inventory-movements';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function MovementDetailPage() {
    const params = useParams();
    const [movement, setMovement] = useState<MovimientoInventario | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params.id) {
            loadMovement(Number(params.id));
        }
    }, [params.id]);

    const loadMovement = async (id: number) => {
        try {
            setLoading(true);
            const data = await movementService.getMovement(id);
            setMovement(data);
        } catch (error) {
            console.error('Error loading movement:', error);
            toast.error('Error al cargar detalle del movimiento');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <span className="loading loading-spinner loading-lg text-secondary"></span>
            </div>
        );
    }

    if (!movement) {
        return (
            <div className="alert alert-error">
                <span>Movimiento no encontrado</span>
                <Link href="/dashboard/inventory/movements" className="btn btn-sm">Volver</Link>
            </div>
        );
    }

    const getBadgeColor = (type: string) => {
        switch (type) {
            case 'ENTRADA': return 'badge-success badge-outline';
            case 'SALIDA': return 'badge-error badge-outline';
            case 'AJUSTE': return 'badge-warning badge-outline';
            default: return 'badge-ghost';
        }
    };

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/inventory/movements" className="btn btn-circle btn-ghost">
                    <ArrowLeftIcon className="w-6 h-6" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-neutral">Detalle de Movimiento</h1>
                    <p className="text-neutral/60">ID: {movement.id_movimiento}</p>
                </div>
            </div>

            <div className="card bg-base-100 shadow-xl border border-base-200">
                <div className="card-body">
                    <div className="flex justify-between items-start mb-6">
                        <div className={`badge ${getBadgeColor(movement.tipo)} badge-lg`}>
                            {movement.tipo}
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-neutral/60">Fecha</p>
                            <p className="font-mono font-bold">
                                {format(new Date(movement.fecha), 'dd MMMM yyyy, HH:mm', { locale: es })}
                            </p>
                        </div>
                    </div>

                    <div className="divider"></div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Product Info */}
                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-secondary/10 rounded-lg text-secondary">
                                <CubeIcon className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-neutral/60">Producto</p>
                                <p className="text-lg font-bold text-neutral">{movement.producto_nombre}</p>
                                <p className="text-xs text-neutral/40">ID: {movement.id_producto}</p>
                            </div>
                        </div>

                        {/* Quantity Info */}
                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                <TagIcon className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-neutral/60">Cantidad</p>
                                <p className={`text-2xl font-bold ${movement.tipo === 'ENTRADA' || (movement.tipo === 'AJUSTE' && movement.cantidad > 0) ? 'text-success' : 'text-error'}`}>
                                    {movement.cantidad > 0 ? '+' : ''}{movement.cantidad}
                                </p>
                            </div>
                        </div>

                        {/* Reason */}
                        <div className="flex items-start gap-3 md:col-span-2">
                            <div className="p-2 bg-neutral/5 rounded-lg text-neutral">
                                <DocumentTextIcon className="w-6 h-6" />
                            </div>
                            <div className="w-full">
                                <p className="text-sm font-medium text-neutral/60">Motivo</p>
                                <div className="bg-base-200 p-3 rounded-lg mt-1 text-neutral/80">
                                    {movement.motivo}
                                </div>
                            </div>
                        </div>

                        {/* Reference */}
                        {movement.referencia && (
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-info/10 rounded-lg text-info">
                                    <TagIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-neutral/60">Referencia</p>
                                    <p className="text-base font-medium">{movement.referencia}</p>
                                </div>
                            </div>
                        )}

                        {/* User (if available) */}
                        {movement.usuario_nombre && (
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-warning/10 rounded-lg text-warning">
                                    <UserIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-neutral/60">Usuario</p>
                                    <p className="text-base font-medium">{movement.usuario_nombre}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
