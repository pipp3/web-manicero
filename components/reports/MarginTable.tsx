'use client';

import { useState, useEffect } from 'react';
import { MargenProducto } from '@/types/reports';
import { formatCurrency } from '@/lib/formatters';
import { reportsService } from '@/services/reports.service';
import Pagination from '@/components/ui/Pagination';
import { Input } from '@/components/ui/Input';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function MarginTable() {
    const [data, setData] = useState<MargenProducto[]>([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const limit = 10;

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const offset = (page - 1) * limit;
                const result = await reportsService.getMargenProductos(limit, offset, search);
                setData(result.data);
                setTotal(result.total);
            } catch (error) {
                console.error('Error fetching margin data:', error);
            } finally {
                setLoading(false);
            }
        };

        const timeoutId = setTimeout(fetchData, 500);
        return () => clearTimeout(timeoutId);
    }, [page, search]);

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral/10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h3 className="text-lg font-semibold text-primary">Análisis de Márgenes</h3>
                <div className="w-full sm:w-64">
                    <Input
                        label="Buscar"
                        placeholder="Buscar producto..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        endContent={<MagnifyingGlassIcon className="w-5 h-5 text-neutral/50" />}
                    />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="table w-full">
                    <thead>
                        <tr className="text-neutral/60 border-b border-neutral/10">
                            <th className="font-medium">Producto</th>
                            <th className="font-medium text-right">Precio</th>
                            <th className="font-medium text-right">Costo</th>
                            <th className="font-medium text-right">Margen ($)</th>
                            <th className="font-medium text-right">Margen (%)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            Array.from({ length: 5 }).map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="h-12 bg-neutral/5 rounded col-span-5"></td>
                                </tr>
                            ))
                        ) : (
                            data.map((item) => (
                                <tr key={item.id_producto} className="border-b border-neutral/5 hover:bg-neutral/5 transition-colors">
                                    <td className="font-medium text-neutral">{item.nombre}</td>
                                    <td className="text-right text-neutral/80">{formatCurrency(item.precio_unitario)}</td>
                                    <td className="text-right text-neutral/80">{formatCurrency(item.costo_unitario)}</td>
                                    <td className="text-right font-medium text-success">
                                        {formatCurrency(item.margen_clp)}
                                    </td>
                                    <td className="text-right font-medium">
                                        <span className={`
                                            px-2 py-1 rounded-full text-xs
                                            ${item.margen_porcentaje >= 30 ? 'bg-success/10 text-success' :
                                                item.margen_porcentaje >= 15 ? 'bg-warning/10 text-warning' :
                                                    'bg-error/10 text-error'}
                                        `}>
                                            {item.margen_porcentaje.toFixed(1)}%
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="mt-4">
                <Pagination
                    currentPage={page}
                    totalPages={Math.ceil(total / limit)}
                    onPageChange={setPage}
                />
            </div>
        </div>
    );
}
