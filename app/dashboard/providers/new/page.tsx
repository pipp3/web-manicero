'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { providerService } from '@/services/provider.service';
import toast from 'react-hot-toast';

export default function NewProviderPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        nombre: '',
        rut: '',
        telefono: '',
        email: '',
        activo: true
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.nombre || !formData.rut) {
            toast.error('Nombre y RUT son obligatorios');
            return;
        }

        try {
            setLoading(true);
            await providerService.createProvider(formData);
            toast.success('Proveedor creado exitosamente');
            router.push('/dashboard/providers');
        } catch (error) {
            console.error('Error creating provider:', error);
            toast.error('Error al crear proveedor');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/providers" className="btn btn-circle btn-ghost">
                    <ArrowLeftIcon className="w-6 h-6" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-neutral">Nuevo Proveedor</h1>
                    <p className="text-neutral/60">Registrar un nuevo proveedor en el sistema</p>
                </div>
            </div>

            <div className="card bg-base-100 shadow-sm border border-base-200">
                <div className="card-body">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text font-medium">Nombre <span className="text-error">*</span></span>
                            </label>
                            <input
                                type="text"
                                placeholder="Ej. Distribuidora Los Andes"
                                className="input input-bordered w-full"
                                value={formData.nombre}
                                onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-control">
                            <label className="label">
                                <span className="label-text font-medium">RUT <span className="text-error">*</span></span>
                            </label>
                            <input
                                type="text"
                                placeholder="Ej. 76.123.456-K"
                                className="input input-bordered w-full"
                                value={formData.rut}
                                onChange={e => setFormData({ ...formData, rut: e.target.value })}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text font-medium">Teléfono</span>
                                </label>
                                <input
                                    type="tel"
                                    placeholder="+56 9 ..."
                                    className="input input-bordered w-full"
                                    value={formData.telefono}
                                    onChange={e => setFormData({ ...formData, telefono: e.target.value })}
                                />
                            </div>

                            <div className="form-control">
                                <label className="label">
                                    <span className="label-text font-medium">Email</span>
                                </label>
                                <input
                                    type="email"
                                    placeholder="contacto@proveedor.com"
                                    className="input input-bordered w-full"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="form-control">
                            <label className="label cursor-pointer justify-start gap-4">
                                <span className="label-text font-medium">Activo</span>
                                <input
                                    type="checkbox"
                                    className="toggle toggle-primary"
                                    checked={formData.activo}
                                    onChange={e => setFormData({ ...formData, activo: e.target.checked })}
                                />
                            </label>
                        </div>

                        <div className="card-actions justify-end mt-6">
                            <Link href="/dashboard/providers" className="btn btn-ghost">Cancelar</Link>
                            <button type="submit" className="btn btn-primary text-white" disabled={loading}>
                                {loading ? <span className="loading loading-spinner"></span> : 'Guardar Proveedor'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
