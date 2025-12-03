'use client';

import MarginTable from '@/components/reports/MarginTable';
import LowStockList from '@/components/reports/LowStockList';
import DailySalesChart from '@/components/reports/DailySalesChart';
import SalesChart from '@/components/dashboard/SalesChart';
import { reportsService } from '@/services/reports.service';
import { useEffect, useState } from 'react';
import { VentasReporte } from '@/types/reports';

export default function ReportsPage() {
    const [salesData, setSalesData] = useState<VentasReporte[]>([]);

    useEffect(() => {
        const fetchSales = async () => {
            try {
                const data = await reportsService.getVentas();
                setSalesData(data);
            } catch (error) {
                console.error('Error fetching sales data:', error);
            }
        };
        fetchSales();
    }, []);

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold text-primary">Reportes y Análisis</h2>
                <p className="text-neutral/70 mt-1">
                    Visualiza el rendimiento detallado de tu negocio.
                </p>
            </div>

            {/* Gráficos de Ventas */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SalesChart data={salesData} />
                <DailySalesChart />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Tabla de Márgenes - Ocupa 2 columnas */}
                <div className="lg:col-span-2">
                    <MarginTable />
                </div>

                {/* Lista de Stock Bajo - Ocupa 1 columna */}
                <div className="lg:col-span-1">
                    <LowStockList />
                </div>
            </div>
        </div>
    );
}
