'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { purchaseService } from '@/services/purchase.service';
import { Proveedor, Producto, DetalleCompraCreate } from '@/types/purchase';
import toast from 'react-hot-toast';

export default function NewPurchasePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [providers, setProviders] = useState<Proveedor[]>([]);
    const [products, setProducts] = useState<Producto[]>([]);

    // Form State
    const [idProveedor, setIdProveedor] = useState<number | ''>('');
    const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
    const [numeroFactura, setNumeroFactura] = useState('');
    const [observaciones, setObservaciones] = useState('');
    const [detalles, setDetalles] = useState<DetalleCompraCreate[]>([]);

    // Detail Line State
    const [selectedProduct, setSelectedProduct] = useState<number | ''>('');
    const [cantidad, setCantidad] = useState<number | ''>('');
    const [costoUnitario, setCostoUnitario] = useState<number | ''>('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [providersData, productsData] = await Promise.all([
                purchaseService.getProviders(),
                purchaseService.getProducts()
            ]);
            setProviders(providersData);
            setProducts(productsData);
        } catch (error) {
            console.error('Error loading data:', error);
            toast.error('Error al cargar datos iniciales');
        }
    };

    const handleAddDetail = () => {
        if (!selectedProduct || !cantidad || !costoUnitario) {
            toast.error('Completa los campos del producto');
            return;
        }

        const product = products.find(p => p.id_producto === Number(selectedProduct));
        if (!product) return;

        const newDetail: DetalleCompraCreate = {
            id_producto: Number(selectedProduct),
            cantidad: Number(cantidad),
            costo_unitario: Number(costoUnitario),
            subtotal: Number(cantidad) * Number(costoUnitario)
        };

        setDetalles([...detalles, newDetail]);

        // Reset detail inputs
        setSelectedProduct('');
        setCantidad('');
        setCostoUnitario('');
    };

    const handleRemoveDetail = (index: number) => {
        const newDetalles = [...detalles];
        newDetalles.splice(index, 1);
        setDetalles(newDetalles);
    };

    const calculateTotal = () => {
        return detalles.reduce((acc, curr) => acc + curr.subtotal, 0);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!idProveedor) {
            toast.error('Selecciona un proveedor');
            return;
        }
        if (detalles.length === 0) {
            toast.error('Agrega al menos un producto');
            return;
        }

        try {
            setLoading(true);
            await purchaseService.createPurchase({
                id_proveedor: Number(idProveedor),
                fecha: new Date(fecha).toISOString(),
                numero_factura: numeroFactura,
                total: calculateTotal(),
                observaciones,
                estado: 'activa',
                detalles
            });

            toast.success('Compra registrada correctamente');
            router.push('/dashboard/purchases');
        } catch (error) {
            console.error('Error creating purchase:', error);
            toast.error('Error al registrar la compra');
        } finally {
            setLoading(false);
        }
    };

    const getProductName = (id: number) => {
        return products.find(p => p.id_producto === id)?.nombre || 'Desconocido';
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/purchases" className="btn btn-circle btn-ghost">
                    <ArrowLeftIcon className="w-6 h-6" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-neutral">Nueva Compra</h1>
                    <p className="text-neutral/60">Registrar una nueva compra a proveedor</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Header Info */}
                <div className="glass-panel p-6 rounded-2xl space-y-4">
                    <h2 className="text-lg font-semibold text-primary">Información General</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="form-control">
                            <label className="label">Proveedor</label>
                            <select
                                className="select select-bordered w-full"
                                value={idProveedor}
                                onChange={(e) => setIdProveedor(Number(e.target.value))}
                                required
                            >
                                <option value="">Seleccionar...</option>
                                {providers.map(p => (
                                    <option key={p.id_proveedor} value={p.id_proveedor}>{p.nombre}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-control">
                            <label className="label">Fecha de Compra</label>
                            <input
                                type="date"
                                className="input input-bordered w-full"
                                value={fecha}
                                onChange={(e) => setFecha(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-control">
                            <label className="label">N° Factura</label>
                            <input
                                type="text"
                                className="input input-bordered w-full"
                                value={numeroFactura}
                                onChange={(e) => setNumeroFactura(e.target.value)}
                                required
                                placeholder="Ej: 12345"
                            />
                        </div>
                        <div className="form-control">
                            <label className="label">Observaciones</label>
                            <input
                                type="text"
                                className="input input-bordered w-full"
                                value={observaciones}
                                onChange={(e) => setObservaciones(e.target.value)}
                                placeholder="Opcional"
                            />
                        </div>
                    </div>
                </div>

                {/* Details */}
                <div className="glass-panel p-6 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-primary">Detalle de Productos</h2>
                        <div className="text-xl font-bold text-neutral">
                            Total: {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(calculateTotal())}
                        </div>
                    </div>

                    {/* Add Line Form */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-base-200/50 p-4 rounded-xl">
                        <div className="md:col-span-4 form-control">
                            <label className="label text-xs">Producto</label>
                            <select
                                className="select select-bordered select-sm w-full"
                                value={selectedProduct}
                                onChange={(e) => setSelectedProduct(Number(e.target.value))}
                            >
                                <option value="">Seleccionar producto...</option>
                                {products.map(p => (
                                    <option key={p.id_producto} value={p.id_producto}>
                                        {p.nombre} (Stock: {p.stock_actual})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="md:col-span-3 form-control">
                            <label className="label text-xs">Cantidad</label>
                            <input
                                type="number"
                                className="input input-bordered input-sm w-full"
                                value={cantidad}
                                onChange={(e) => setCantidad(Number(e.target.value))}
                                min="0.01"
                                step="0.01"
                                placeholder="0.00"
                            />
                        </div>
                        <div className="md:col-span-3 form-control">
                            <label className="label text-xs">Costo Unitario</label>
                            <input
                                type="number"
                                className="input input-bordered input-sm w-full"
                                value={costoUnitario}
                                onChange={(e) => setCostoUnitario(Number(e.target.value))}
                                min="0"
                                placeholder="$ 0"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <button
                                type="button"
                                onClick={handleAddDetail}
                                className="btn btn-primary btn-sm w-full text-white"
                            >
                                <PlusIcon className="w-4 h-4" /> Agregar
                            </button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="table w-full">
                            <thead>
                                <tr className="text-neutral/70">
                                    <th>Producto</th>
                                    <th className="text-right">Cantidad</th>
                                    <th className="text-right">Costo Unit.</th>
                                    <th className="text-right">Subtotal</th>
                                    <th className="w-10"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {detalles.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="text-center py-8 text-neutral/50">
                                            Agrega productos a la compra
                                        </td>
                                    </tr>
                                ) : (
                                    detalles.map((detalle, index) => (
                                        <tr key={index} className="hover:bg-base-200/30">
                                            <td className="font-medium">{getProductName(detalle.id_producto)}</td>
                                            <td className="text-right">{detalle.cantidad}</td>
                                            <td className="text-right">{new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(detalle.costo_unitario)}</td>
                                            <td className="text-right font-bold text-primary">{new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(detalle.subtotal)}</td>
                                            <td>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveDetail(index)}
                                                    className="btn btn-ghost btn-xs text-error"
                                                >
                                                    <TrashIcon className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="flex justify-end gap-4">
                    <Link href="/dashboard/purchases" className="btn btn-ghost">
                        Cancelar
                    </Link>
                    <button
                        type="submit"
                        className="btn btn-primary text-white px-8"
                        disabled={loading}
                    >
                        {loading ? <span className="loading loading-spinner"></span> : 'Registrar Compra'}
                    </button>
                </div>
            </form>
        </div>
    );
}
