'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { userService, UserFilters } from '@/services/user.service';
import { User } from '@/types/auth';
import ConfirmationModal from '@/components/ui/ConfirmationModal';
import { MagnifyingGlassIcon, PencilSquareIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';
import Pagination from '@/components/ui/Pagination';

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(0);
    const [totalUsers, setTotalUsers] = useState(0);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await userService.getUsers({
                skip: page * 10,
                limit: 10
            });
            setUsers(data);
            setTotalUsers(data.length > 0 ? (page + 1) * 10 + (data.length === 10 ? 10 : 0) : 0);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!searchTerm) {
            fetchUsers();
        }
    }, [page]);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchTerm) {
                const search = async () => {
                    setLoading(true);
                    try {
                        const data = await userService.searchUsers(searchTerm);
                        setUsers(data);
                    } catch (error) {
                        console.error('Error searching users:', error);
                    } finally {
                        setLoading(false);
                    }
                };
                search();
            } else {
                // If search is cleared, fetch current page
                fetchUsers();
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

const handleDeleteClick = (user: User) => {
        setUserToDelete(user);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!userToDelete) return;
        try {
            await userService.deleteUser(userToDelete.id_usuario);
            setUsers(users.filter(u => u.id_usuario !== userToDelete.id_usuario));
            toast.success('Usuario eliminado correctamente');
            setDeleteModalOpen(false);
            setUserToDelete(null);
        } catch (error) {
            console.error('Error deleting user:', error);
            toast.error('Error al eliminar el usuario');
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-3xl font-bold text-neutral">Gestión de Usuarios</h1>
                <Link href="/dashboard/users/new" className="btn btn-primary gap-2 text-white">
                    <PlusIcon className="w-5 h-5" />
                    Nuevo Usuario
                </Link>
            </div>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-base-200">
                <div className="relative w-full">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-base-content/50" />
                    <input
                        type="text"
                        placeholder="Buscar por nombre o email..."
                        className="input input-bordered w-full pl-10"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            if (e.target.value) setPage(0); // Reset page on search
                        }}
                    />
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl shadow-sm border border-base-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="table w-full">
                        <thead className="bg-base-100">
                            <tr>
                                <th>#</th>
                                <th>Nombre</th>
                                <th>Email</th>
                                <th>Rol</th>
                                <th>Estado</th>
                                <th className="text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-8">
                                        <span className="loading loading-spinner loading-lg text-primary"></span>
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-8 text-base-content/60">
                                        No se encontraron usuarios
                                    </td>
                                </tr>
                            ) : (
                                users.map((user, index) => (
                                    <tr key={user.id_usuario} className="hover:bg-base-100/50 transition-colors">
                                        <td className="font-medium text-neutral/70">
                                            {searchTerm ? index + 1 : (page * 10) + index + 1}
                                        </td>
                                        <td className="font-medium">{user.nombre}</td>
                                        <td>{user.email}</td>
                                        <td>
                                            <div className="badge badge-ghost">{user.rol}</div>
                                        </td>
                                        <td>
                                            {user.activo ? (
                                                <div className="badge badge-success gap-1 text-white">
                                                    Activo
                                                </div>
                                            ) : (
                                                <div className="badge badge-error gap-1 text-white">
                                                    Inactivo
                                                </div>
                                            )}
                                        </td>
                                        <td className="text-right space-x-2">
                                            <Link
                                                href={`/dashboard/users/${user.id_usuario}/edit`}
                                                className="btn btn-sm btn-ghost btn-square text-info hover:bg-info/10"
                                                title="Editar"
                                            >
                                                <PencilSquareIcon className="w-5 h-5" />
                                            </Link>
                                            <button
                                                onClick={() => handleDeleteClick(user)}
                                                className="btn btn-sm btn-ghost btn-square text-error hover:bg-error/10"
                                                title="Eliminar"
                                            >
                                                <TrashIcon className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination - Hide if searching */}
                {!searchTerm && totalUsers > 0 && (
                    <Pagination
                        currentPage={page + 1}
                        totalPages={Math.ceil(totalUsers / 10)}
                        onPageChange={(newPage) => setPage(newPage - 1)}
                        totalItems={totalUsers}
                        itemsPerPage={10}
                    />
                )}
            </div>

            <ConfirmationModal
                isOpen={deleteModalOpen}
                title="Eliminar Usuario"
                message={`¿Estás seguro que deseas eliminar al usuario ${userToDelete?.nombre}? Esta acción no se puede deshacer.`}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteModalOpen(false)}
                confirmText="Eliminar"
                isDanger={true}
            />
        </div>
    );
}
