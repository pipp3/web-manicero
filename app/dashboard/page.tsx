'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { reportsService } from '@/services/reports.service';
import { VentasReporte, ProductoTop } from '@/types/reports';
import SalesChart from '@/components/dashboard/SalesChart';
import TopProductsTable from '@/components/dashboard/TopProductsTable';
import FullScreenLoader from '@/components/ui/FullScreenLoader';

export default function DashboardPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [ventas, setVentas] = useState<VentasReporte[]>([]);
    const [topProductos, setTopProductos] = useState<ProductoTop[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [ventasData, productosData] = await Promise.all([
                    reportsService.getVentas(),
                    reportsService.getProductosMasVendidos(5)
                ]);

                setVentas(ventasData);
                setTopProductos(productosData);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return <FullScreenLoader />;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-primary">
                        Panel de Control
                    </h2>
                    <p className="text-neutral/70 mt-1">
                        Bienvenido de nuevo, {user?.nombre || user?.email}
                    </p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-neutral/60">Última actualización</p>
                    <p className="font-medium text-neutral">{new Date().toLocaleDateString()}</p>
                </div>
            </div>

            {/* Gráfico de Ventas - Ancho completo */}
            <SalesChart data={ventas} />

            {/* Resumen Rápido - Top Productos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TopProductsTable data={topProductos} />
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral/10 flex flex-col justify-center items-center text-center">
                    <h3 className="text-lg font-semibold text-primary mb-2">Ver más detalles</h3>
                    <p className="text-neutral/60 mb-4">
                        Accede a reportes detallados de márgenes, stock y ventas diarias.
                    </p>
                    <a href="/dashboard/reports" className="btn btn-primary text-white">
                        Ir a Reportes
                    </a>
                </div>
            </div>
        </div>
    );
}
