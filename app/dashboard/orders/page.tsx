'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { pedidoService } from '@/services/pedido.service';
import { Pedido, PedidoListResponse } from '@/types/pedido';
import OrdersTable from '@/components/orders/OrdersTable';
import { toast } from 'react-hot-toast';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import Pagination from '@/components/ui/Pagination';

export default function OrdersPage() {
    const [orders, setOrders] = useState<Pedido[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [meta, setMeta] = useState<PedidoListResponse['meta']>({
        page: 1,
        limit: 10,
        total: 0,
        total_pages: 0,
        sort: 'fecha',
        order: 'desc',
    });

    // Filters state
    const [filters, setFilters] = useState({
        estado: '',
        canal: '',
        cliente_id: '', // Input as string, convert to number for API
        fecha_desde: '',
        fecha_hasta: '',
    });

    const fetchOrders = useCallback(async () => {
        setIsLoading(true);
        try {
            const params: any = {
                page: meta.page,
                limit: meta.limit,
                sort: meta.sort,
                order: meta.order,
            };

            if (filters.estado) params.estado = filters.estado;
            if (filters.canal) params.canal = filters.canal;
            if (filters.cliente_id) params.id_cliente = parseInt(filters.cliente_id);
            if (filters.fecha_desde) params.fecha_desde = filters.fecha_desde;
            if (filters.fecha_hasta) params.fecha_hasta = filters.fecha_hasta;

            const response = await pedidoService.getOrders(params);
            setOrders(response.items);
            setMeta(response.meta);
        } catch (error) {
            console.error('Error fetching orders:', error);
            toast.error('Error al cargar pedidos');
        } finally {
            setIsLoading(false);
        }
    }, [meta.page, meta.limit, meta.sort, meta.order, filters]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
        // Reset to page 1 on filter change
        setMeta((prev) => ({ ...prev, page: 1 }));
    };

    const handlePageChange = (newPage: number) => {
        setMeta((prev) => ({ ...prev, page: newPage }));
    };

    return (
        <div className="container mx-auto p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-base-content">Pedidos</h1>
                <button
                    className="btn btn-primary text-white"
                    onClick={fetchOrders}
                >
                    Actualizar
                </button>
            </div>

            {/* Filters Section */}
            <div className="bg-base-100 p-4 rounded-lg shadow grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="form-control">
                    <label className="label">
                        <span className="label-text">Estado</span>
                    </label>
                    <select
                        name="estado"
                        className="select select-bordered w-full"
                        value={filters.estado}
                        onChange={handleFilterChange}
                    >
                        <option value="">Todos</option>
                        <option value="pendiente">Pendiente</option>
                        <option value="preparando">Preparando</option>
                        <option value="enviado">Enviado</option>
                        <option value="entregado">Entregado</option>
                        <option value="cancelado">Cancelado</option>
                        <option value="anulado">Anulado</option>
                    </select>
                </div>

                <div className="form-control">
                    <label className="label">
                        <span className="label-text">Canal</span>
                    </label>
                    <select
                        name="canal"
                        className="select select-bordered w-full"
                        value={filters.canal}
                        onChange={handleFilterChange}
                    >
                        <option value="">Todos</option>
                        <option value="web">Web</option>
                        <option value="whatsapp">WhatsApp</option>
                        <option value="presencial">Presencial</option>
                    </select>
                </div>

                <div className="form-control">
                    <label className="label">
                        <span className="label-text">ID Cliente</span>
                    </label>
                    <input
                        type="number"
                        name="cliente_id"
                        placeholder="ID Cliente"
                        className="input input-bordered w-full"
                        value={filters.cliente_id}
                        onChange={handleFilterChange}
                    />
                </div>

                <div className="form-control">
                    <label className="label">
                        <span className="label-text">Desde</span>
                    </label>
                    <input
                        type="date"
                        name="fecha_desde"
                        className="input input-bordered w-full"
                        value={filters.fecha_desde}
                        onChange={handleFilterChange}
                    />
                </div>

                <div className="form-control">
                    <label className="label">
                        <span className="label-text">Hasta</span>
                    </label>
                    <input
                        type="date"
                        name="fecha_hasta"
                        className="input input-bordered w-full"
                        value={filters.fecha_hasta}
                        onChange={handleFilterChange}
                    />
                </div>
            </div>

            {/* Orders Table */}
            <OrdersTable orders={orders} isLoading={isLoading} />

            {/* Pagination */}
            <Pagination
                currentPage={meta.page}
                totalPages={meta.total_pages || 1}
                onPageChange={handlePageChange}
                totalItems={meta.total}
                itemsPerPage={meta.limit}
            />
        </div>
    );
}
