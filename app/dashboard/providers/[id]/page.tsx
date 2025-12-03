'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeftIcon, TrashIcon } from '@heroicons/react/24/outline';
import { providerService } from '@/services/provider.service';
import toast from 'react-hot-toast';

export default function EditProviderPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const resolvedParams = use(params);
    const providerId = parseInt(resolvedParams.id);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        nombre: '',
        rut: '',
        telefono: '',
        email: '',
        activo: true
    });

    useEffect(() => {
        loadProvider();
    }, [providerId]);

    const loadProvider = async () => {
        try {
            setLoading(true);
            const data = await providerService.getProvider(providerId);
            setFormData({
                nombre: data.nombre,
                rut: data.rut,
                telefono: data.telefono || '',
                email: data.email || '',
                activo: data.activo
            });
        } catch (error) {
            console.error('Error loading provider:', error);
            toast.error('Error al cargar proveedor');
            router.push('/dashboard/providers');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.nombre || !formData.rut) {
            toast.error('Nombre y RUT son obligatorios');
            return;
        }

        try {
            setSaving(true);
            await providerService.updateProvider(providerId, formData);
            toast.success('Proveedor actualizado');
            router.push('/dashboard/providers');
        } catch (error) {
            console.error('Error updating provider:', error);
            toast.error('Error al actualizar proveedor');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('¿Estás seguro de desactivar este proveedor?')) return;

        try {
            await providerService.deleteProvider(providerId);
            toast.success('Proveedor desactivado');
            router.push('/dashboard/providers');
        } catch (error) {
            console.error('Error deleting provider:', error);
            toast.error('Error al desactivar proveedor');
        }
    };

    if (loading) {
        return <div className="flex justify-center p-8"><span className="loading loading-spinner loading-lg text-primary"></span></div>;
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/providers" className="btn btn-circle btn-ghost">
                        <ArrowLeftIcon className="w-6 h-6" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-neutral">Editar Proveedor</h1>
                        <p className="text-neutral/60">Modificar datos del proveedor #{providerId}</p>
                    </div>
                </div>
                <button onClick={handleDelete} className="btn btn-error btn-outline gap-2 text-white">
                    <TrashIcon className="w-5 h-5" />
                    Desactivar
                </button>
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
                            <button type="submit" className="btn btn-primary text-white" disabled={saving}>
                                {saving ? <span className="loading loading-spinner"></span> : 'Guardar Cambios'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
