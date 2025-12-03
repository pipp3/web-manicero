'use client';

import { useState, useEffect } from 'react';
import { ProductoStockBajo } from '@/types/reports';
import { reportsService } from '@/services/reports.service';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

export default function LowStockList() {
    const [data, setData] = useState<ProductoStockBajo[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await reportsService.getStockBajo(10); // Top 10 critical
                setData(result.data);
            } catch (error) {
                console.error('Error fetching low stock data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div className="h-48 animate-pulse bg-neutral/5 rounded-2xl"></div>;

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-error/20">
            <div className="flex items-center gap-2 mb-4 text-error">
                <ExclamationTriangleIcon className="w-6 h-6" />
                <h3 className="text-lg font-semibold">Stock Crítico</h3>
            </div>

            <div className="space-y-3">
                {data.length === 0 ? (
                    <p className="text-neutral/60 text-center py-4">No hay productos con stock bajo.</p>
                ) : (
                    data.map((item) => (
                        <div key={item.id_producto} className="flex justify-between items-center p-3 bg-error/5 rounded-xl border border-error/10">
                            <span className="font-medium text-neutral">{item.nombre}</span>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-neutral/60">Min: {item.stock_minimo}</span>
                                <span className="px-2 py-1 bg-white rounded-lg text-error font-bold shadow-sm border border-error/10">
                                    {item.stock_actual}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
