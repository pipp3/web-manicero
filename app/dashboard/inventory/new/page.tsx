'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { productService } from '@/services/product.service';
import { providerService } from '@/services/provider.service';
import { Proveedor } from '@/types/purchase';
import toast from 'react-hot-toast';

export default function NewProductPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [providers, setProviders] = useState<Proveedor[]>([]);

    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        categoria: '',
        precio_unitario: '',
        precio_por_mayor: '',
        costo_unitario: '',
        stock_actual: '',
        id_proveedor: '',
        activo: true
    });

    useEffect(() => {
        loadProviders();
    }, []);

    const loadProviders = async () => {
        try {
            const data = await providerService.getProviders({ activo: true });
            setProviders(data);
        } catch (error) {
            console.error('Error loading providers:', error);
            toast.error('Error al cargar proveedores');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.nombre || !formData.precio_unitario || !formData.id_proveedor) {
            toast.error('Completa los campos obligatorios');
            return;
        }

        try {
            setLoading(true);
            await productService.createProduct({
                nombre: formData.nombre,
                descripcion: formData.descripcion,
                categoria: formData.categoria || 'General',
                precio_unitario: Number(formData.precio_unitario),
                precio_por_mayor: Number(formData.precio_por_mayor) || 0,
                costo_unitario: Number(formData.costo_unitario) || 0,
                stock_actual: Number(formData.stock_actual) || 0,
                id_proveedor: Number(formData.id_proveedor),
                activo: formData.activo
            });
            toast.success('Producto creado exitosamente');
            router.push('/dashboard/inventory');
        } catch (error) {
            console.error('Error creating product:', error);
            toast.error('Error al crear producto');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/inventory" className="btn btn-circle btn-ghost">
                    <ArrowLeftIcon className="w-6 h-6" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-neutral">Nuevo Producto</h1>
                    <p className="text-neutral/60">Registrar un nuevo producto en el inventario</p>
                </div>
            </div>

            <div className="card bg-base-100 shadow-sm border border-base-200">
                <div className="card-body">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Basic Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="form-control md:col-span-2">
                                <label className="label font-medium">Nombre del Producto <span className="text-error">*</span></label>
                                <input
                                    type="text"
                                    placeholder="Ej. Maní Confitado 500g"
                                    className="input input-bordered w-full"
                                    value={formData.nombre}
                                    onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-control md:col-span-2">
                                <label className="label font-medium">Descripción</label>
                                <textarea
                                    className="textarea textarea-bordered h-24"
                                    placeholder="Detalles del producto..."
                                    value={formData.descripcion}
                                    onChange={e => setFormData({ ...formData, descripcion: e.target.value })}
                                ></textarea>
                            </div>

                            <div className="form-control">
                                <label className="label font-medium">Categoría</label>
                                <select
                                    className="select select-bordered w-full"
                                    value={formData.categoria}
                                    onChange={e => setFormData({ ...formData, categoria: e.target.value })}
                                >
                                    <option value="">Seleccionar...</option>
                                    <option value="Frutos Secos">Frutos Secos</option>
                                    <option value="Semillas">Semillas</option>
                                    <option value="Confites">Confites</option>
                                    <option value="Harinas">Harinas</option>
                                    <option value="Otros">Otros</option>
                                </select>
                            </div>

                            <div className="form-control">
                                <label className="label font-medium">Proveedor <span className="text-error">*</span></label>
                                <select
                                    className="select select-bordered w-full"
                                    value={formData.id_proveedor}
                                    onChange={e => setFormData({ ...formData, id_proveedor: e.target.value })}
                                    required
                                >
                                    <option value="">Seleccionar...</option>
                                    {providers.map(p => (
                                        <option key={p.id_proveedor} value={p.id_proveedor}>{p.nombre}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="divider">Precios e Inventario</div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div className="form-control">
                                <label className="label font-medium">Costo Unitario</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral/50">$</span>
                                    <input
                                        type="number"
                                        className="input input-bordered w-full pl-8"
                                        value={formData.costo_unitario}
                                        onChange={e => setFormData({ ...formData, costo_unitario: e.target.value })}
                                        min="0"
                                    />
                                </div>
                            </div>

                            <div className="form-control">
                                <label className="label font-medium">Precio Unitario <span className="text-error">*</span></label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral/50">$</span>
                                    <input
                                        type="number"
                                        className="input input-bordered w-full pl-8"
                                        value={formData.precio_unitario}
                                        onChange={e => setFormData({ ...formData, precio_unitario: e.target.value })}
                                        min="0"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-control">
                                <label className="label font-medium">
                                    Precio Mayorista
                                    <div className="tooltip tooltip-right" data-tip="Aplica automáticamente sobre 5 unidades">
                                        <span className="badge badge-xs badge-info ml-2">?</span>
                                    </div>
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral/50">$</span>
                                    <input
                                        type="number"
                                        className="input input-bordered w-full pl-8"
                                        value={formData.precio_por_mayor}
                                        onChange={e => setFormData({ ...formData, precio_por_mayor: e.target.value })}
                                        min="0"
                                    />
                                </div>
                            </div>

                            <div className="form-control">
                                <label className="label font-medium">Stock Inicial</label>
                                <input
                                    type="number"
                                    className="input input-bordered w-full"
                                    value={formData.stock_actual}
                                    onChange={e => setFormData({ ...formData, stock_actual: e.target.value })}
                                    min="0"
                                />
                            </div>
                        </div>

                        <div className="form-control">
                            <label className="label cursor-pointer justify-start gap-4">
                                <span className="label-text font-medium">Producto Activo</span>
                                <input
                                    type="checkbox"
                                    className="toggle toggle-success"
                                    checked={formData.activo}
                                    onChange={e => setFormData({ ...formData, activo: e.target.checked })}
                                />
                            </label>
                        </div>

                        <div className="card-actions justify-end mt-8">
                            <Link href="/dashboard/inventory" className="btn btn-ghost">Cancelar</Link>
                            <button type="submit" className="btn btn-secondary text-white" disabled={loading}>
                                {loading ? <span className="loading loading-spinner"></span> : 'Guardar Producto'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
