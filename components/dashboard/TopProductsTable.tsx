import { ProductoTop } from '@/types/reports';
import { formatCurrency } from '@/lib/formatters';

interface TopProductsTableProps {
    data: ProductoTop[];
}

export default function TopProductsTable({ data }: TopProductsTableProps) {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral/10">
            <h3 className="text-lg font-semibold text-primary mb-4">Productos Más Vendidos</h3>
            <div className="overflow-x-auto">
                <table className="table w-full">
                    <thead>
                        <tr className="text-neutral/60 border-b border-neutral/10">
                            <th className="font-medium">Producto</th>
                            <th className="font-medium text-right">Cantidad</th>
                            <th className="font-medium text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((item) => (
                            <tr key={item.id_producto} className="border-b border-neutral/5 hover:bg-neutral/5 transition-colors">
                                <td className="font-medium text-neutral">{item.nombre}</td>
                                <td className="text-right text-neutral/80">{item.cantidad_vendida}</td>
                                <td className="text-right font-medium text-primary">
                                    {formatCurrency(item.total_vendido)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
