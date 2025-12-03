'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { userService, UserCreate } from '@/services/user.service';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

export default function NewUserPage() {
    const router = useRouter();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState<UserCreate>({
        nombre: '',
        email: '',
        telefono: '',
        rol: '',
        direccion: '',
        comuna: '',
        ciudad: '',
        activo: true,
        password: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            await userService.createUser(formData);
            toast.success('Usuario creado correctamente');
            router.push('/dashboard/users');
            router.refresh();
        } catch (err: any) {
            console.error('Error creating user:', err);
            const errorMessage = err.response?.data?.detail || 'Error al crear el usuario. Verifique los datos.';
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
        }));
    };

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/users" className="btn btn-circle btn-ghost">
                    <ArrowLeftIcon className="w-6 h-6" />
                </Link>
                <h1 className="text-3xl font-bold text-neutral">Nuevo Usuario</h1>
            </div>

            {error && (
                <div className="alert alert-error shadow-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <span>{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm border border-base-200 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Nombre */}
                    <div className="form-control w-full">
                        <label className="label">
                            <span className="label-text font-medium">Nombre Completo</span>
                        </label>
                        <input
                            type="text"
                            name="nombre"
                            value={formData.nombre}
                            onChange={handleChange}
                            className="input input-bordered w-full focus:input-primary"
                            required
                        />
                    </div>

                    {/* Email */}
                    <div className="form-control w-full">
                        <label className="label">
                            <span className="label-text font-medium">Email</span>
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="input input-bordered w-full focus:input-primary"
                            required
                        />
                    </div>

                    {/* Password */}
                    <div className="form-control w-full">
                        <label className="label">
                            <span className="label-text font-medium">Contraseña</span>
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="input input-bordered w-full focus:input-primary"
                            required
                            minLength={8}
                        />
                    </div>

                    {/* Teléfono */}
                    <div className="form-control w-full">
                        <label className="label">
                            <span className="label-text font-medium">Teléfono</span>
                        </label>
                        <input
                            type="tel"
                            name="telefono"
                            value={formData.telefono}
                            onChange={handleChange}
                            className="input input-bordered w-full focus:input-primary"
                            required
                        />
                    </div>

                    {/* Rol */}
                    <div className="form-control w-full">
                        <label className="label">
                            <span className="label-text font-medium">Rol</span>
                        </label>
                        <select
                            name="rol"
                            value={formData.rol}
                            onChange={handleChange}
                            className="select select-bordered w-full focus:select-primary"
                            required
                        >
                            <option value="" disabled>Seleccione un rol</option>
                            <option value="admin">Administrador</option>
                            <option value="vendedor">Vendedor</option>
                            <option value="bodeguero">Bodeguero</option>
                        </select>
                    </div>

                    {/* Dirección */}
                    <div className="form-control w-full">
                        <label className="label">
                            <span className="label-text font-medium">Dirección</span>
                        </label>
                        <input
                            type="text"
                            name="direccion"
                            value={formData.direccion}
                            onChange={handleChange}
                            className="input input-bordered w-full focus:input-primary"
                        />
                    </div>

                    {/* Comuna */}
                    <div className="form-control w-full">
                        <label className="label">
                            <span className="label-text font-medium">Comuna</span>
                        </label>
                        <input
                            type="text"
                            name="comuna"
                            value={formData.comuna}
                            onChange={handleChange}
                            className="input input-bordered w-full focus:input-primary"
                        />
                    </div>

                    {/* Ciudad */}
                    <div className="form-control w-full">
                        <label className="label">
                            <span className="label-text font-medium">Ciudad</span>
                        </label>
                        <input
                            type="text"
                            name="ciudad"
                            value={formData.ciudad}
                            onChange={handleChange}
                            className="input input-bordered w-full focus:input-primary"
                        />
                    </div>

                    {/* Estado */}
                    <div className="form-control w-full">
                        <label className="label cursor-pointer justify-start gap-4">
                            <span className="label-text font-medium">Usuario Activo</span>
                            <input
                                type="checkbox"
                                name="activo"
                                checked={formData.activo}
                                onChange={handleChange}
                                className="toggle toggle-success"
                            />
                        </label>
                    </div>
                </div>

                <div className="divider"></div>

                <div className="flex justify-end gap-4">
                    <Link href="/dashboard/users" className="btn btn-ghost">
                        Cancelar
                    </Link>
                    <button
                        type="submit"
                        className={`btn btn-primary min-w-[120px] ${saving ? 'loading' : ''} text-white`}
                        disabled={saving}
                    >
                        {saving ? 'Guardando...' : 'Crear Usuario'}
                    </button>
                </div>
            </form>
        </div>
    );
}
