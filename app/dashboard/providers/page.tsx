'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { providerService } from '@/services/provider.service';
import { Proveedor } from '@/types/purchase';
import toast from 'react-hot-toast';

export default function ProvidersPage() {
    const [providers, setProviders] = useState<Proveedor[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadProviders();
    }, []);

    const loadProviders = async () => {
        try {
            setLoading(true);
            const data = await providerService.getProviders({ limit: 100 });
            setProviders(data);
        } catch (error) {
            console.error('Error loading providers:', error);
            toast.error('Error al cargar proveedores');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('¿Estás seguro de desactivar este proveedor?')) return;

        try {
            await providerService.deleteProvider(id);
            toast.success('Proveedor desactivado');
            loadProviders();
        } catch (error) {
            console.error('Error deleting provider:', error);
            toast.error('Error al desactivar proveedor');
        }
    };

    const filteredProviders = providers.filter(provider =>
        provider.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        provider.rut.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (provider.email && provider.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-neutral">Proveedores</h1>
                    <p className="text-neutral/60">Gestión de proveedores del sistema</p>
                </div>
                <Link href="/dashboard/providers/new" className="btn btn-primary gap-2 text-white">
                    <PlusIcon className="w-5 h-5" />
                    Nuevo Proveedor
                </Link>
            </div>

            <div className="card bg-base-100 shadow-sm border border-base-200">
                <div className="card-body p-0">
                    {/* Filters */}
                    <div className="p-4 border-b border-base-200 flex gap-4">
                        <div className="relative flex-1 max-w-md">
                            <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral/40" />
                            <input
                                type="text"
                                placeholder="Buscar por nombre, RUT o email..."
                                className="input input-bordered pl-10 w-full"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="table w-full">
                            <thead className="bg-base-50">
                                <tr>
                                    <th>Nombre</th>
                                    <th>RUT</th>
                                    <th>Contacto</th>
                                    <th>Estado</th>
                                    <th className="text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="text-center py-8">
                                            <span className="loading loading-spinner loading-lg text-primary"></span>
                                        </td>
                                    </tr>
                                ) : filteredProviders.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="text-center py-8 text-neutral/60">
                                            No se encontraron proveedores
                                        </td>
                                    </tr>
                                ) : (
                                    filteredProviders.map((provider) => (
                                        <tr key={provider.id_proveedor} className="hover:bg-base-50">
                                            <td className="font-medium">{provider.nombre}</td>
                                            <td className="font-mono text-sm">{provider.rut}</td>
                                            <td>
                                                <div className="text-sm">{provider.email}</div>
                                                <div className="text-xs text-neutral/50">{provider.telefono}</div>
                                            </td>
                                            <td>
                                                <div className={`badge ${provider.activo ? 'badge-success text-white' : 'badge-error text-white'}`}>
                                                    {provider.activo ? 'Activo' : 'Inactivo'}
                                                </div>
                                            </td>
                                            <td>
                                                <div className="flex justify-center gap-2">
                                                    <Link href={`/dashboard/providers/${provider.id_proveedor}`} className="btn btn-square btn-sm btn-ghost text-info">
                                                        <PencilIcon className="w-4 h-4" />
                                                    </Link>
                                                    <button onClick={() => handleDelete(provider.id_proveedor)} className="btn btn-square btn-sm btn-ghost text-error">
                                                        <TrashIcon className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
