import { ClienteTop } from '@/types/reports';
import { formatCurrency } from '@/lib/formatters';

interface TopClientsTableProps {
    data: ClienteTop[];
}

export default function TopClientsTable({ data }: TopClientsTableProps) {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral/10">
            <h3 className="text-lg font-semibold text-primary mb-4">Mejores Clientes</h3>
            <div className="overflow-x-auto">
                <table className="table w-full">
                    <thead>
                        <tr className="text-neutral/60 border-b border-neutral/10">
                            <th className="font-medium">Cliente</th>
                            <th className="font-medium text-right">Pedidos</th>
                            <th className="font-medium text-right">Total Compras</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((item) => (
                            <tr key={item.id_cliente} className="border-b border-neutral/5 hover:bg-neutral/5 transition-colors">
                                <td className="font-medium text-neutral">
                                    <div className="flex flex-col">
                                        <span>{item.nombre}</span>
                                        <span className="text-xs text-neutral/50 font-normal">{item.email}</span>
                                    </div>
                                </td>
                                <td className="text-right text-neutral/80">{item.cantidad_pedidos}</td>
                                <td className="text-right font-medium text-success">
                                    {formatCurrency(item.total_compras)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
