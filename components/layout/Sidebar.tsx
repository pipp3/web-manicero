'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    HomeIcon,
    ArchiveBoxIcon,
    CurrencyDollarIcon,
    UsersIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ArrowLeftOnRectangleIcon,
    ShoppingBagIcon,
    TruckIcon,
    ChartBarIcon,
    ClipboardDocumentListIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '@/contexts/AuthContext';

interface SidebarProps {
    isOpen: boolean;
    toggleSidebar: () => void;
}

export default function Sidebar({ isOpen, toggleSidebar }: SidebarProps) {
    const pathname = usePathname();
    const { logout } = useAuth();

    const navItems = [
        { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, color: 'text-primary', bgColor: 'bg-primary/10', borderColor: 'border-primary' },
        { name: 'Compras', href: '/dashboard/purchases', icon: ShoppingBagIcon, color: 'text-success', bgColor: 'bg-success/10', borderColor: 'border-success' },
        { name: 'Proveedores', href: '/dashboard/providers', icon: TruckIcon, color: 'text-warning', bgColor: 'bg-warning/10', borderColor: 'border-warning' },
        { name: 'Inventario', href: '/dashboard/inventory', icon: ArchiveBoxIcon, color: 'text-secondary', bgColor: 'bg-secondary/10', borderColor: 'border-secondary' },
        { name: 'Ventas', href: '/dashboard/sales', icon: CurrencyDollarIcon, color: 'text-accent', bgColor: 'bg-accent/10', borderColor: 'border-accent' },
        { name: 'Pedidos', href: '/dashboard/orders', icon: ClipboardDocumentListIcon, color: 'text-pink-500', bgColor: 'bg-pink-100', borderColor: 'border-pink-500' },
        { name: 'Reportes', href: '/dashboard/reports', icon: ChartBarIcon, color: 'text-purple-600', bgColor: 'bg-purple-100', borderColor: 'border-purple-600' },
        { name: 'Usuarios', href: '/dashboard/users', icon: UsersIcon, color: 'text-info', bgColor: 'bg-info/10', borderColor: 'border-info' },
    ];

    return (
        <aside
            className={`
                relative h-[calc(100vh-2rem)] m-4 rounded-2xl glass-panel border border-white/20 transition-all duration-300 ease-in-out flex flex-col
                ${isOpen ? 'w-64' : 'w-20'}
            `}
        >
            {/* Header / Logo */}
            <div className="h-20 px-4 flex items-center justify-between border-b border-white/10">
                <Link href="/dashboard" className={`flex items-center gap-3 transition-all duration-300 hover:opacity-80 ${isOpen ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'}`}>
                    <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold shadow-lg">
                        M
                    </div>
                    <span className="font-bold text-lg text-neutral whitespace-nowrap">El Manicero Lucas</span>
                </Link>

                {!isOpen && (
                    <Link href="/dashboard" className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold shadow-lg mx-auto hover:opacity-80 transition-opacity">
                        M
                    </Link>
                )}
            </div>

            {/* Toggle Button - Flotante y siempre visible */}
            <button
                onClick={toggleSidebar}
                className="absolute -right-3 top-20 z-10 w-6 h-6 bg-white border-2 border-primary/30 rounded-full flex items-center justify-center text-primary hover:text-primary-hover hover:border-primary/50 shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110"
                aria-label={isOpen ? "Comprimir sidebar" : "Expandir sidebar"}
            >
                {isOpen ? (
                    <ChevronLeftIcon className="w-3.5 h-3.5" />
                ) : (
                    <ChevronRightIcon className="w-3.5 h-3.5" />
                )}
            </button>

            {/* Navigation - Sin scrollbar visible */}
            <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto scrollbar-none">
                <style jsx>{`
                    nav::-webkit-scrollbar {
                        display: none;
                    }
                    nav {
                        -ms-overflow-style: none;
                        scrollbar-width: none;
                    }
                `}</style>

                {navItems.map((item) => {
                    const isActive = pathname.startsWith(item.href) && (item.href !== '/dashboard' || pathname === '/dashboard');
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`
                                w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                                ${isActive
                                    ? `${item.bgColor} border-l-4 ${item.borderColor} pl-2 shadow-sm`
                                    : 'hover:bg-white/50 border-l-4 border-transparent'
                                }
                            `}
                        >
                            <div className={`flex-shrink-0 ${!isOpen && 'mx-auto'}`}>
                                <item.icon
                                    className={`
                                        w-5 h-5 transition-all duration-200
                                        ${isActive
                                            ? `${item.color} scale-110`
                                            : 'text-neutral/50 group-hover:text-neutral/80 group-hover:scale-105'
                                        }
                                    `}
                                />
                            </div>

                            <span className={`
                                whitespace-nowrap transition-all duration-300 font-medium text-sm
                                ${isOpen ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'}
                                ${isActive ? 'text-neutral' : 'text-neutral/70 group-hover:text-neutral'}
                            `}>
                                {item.name}
                            </span>

                            {/* Active indicator dot cuando está colapsado */}
                            {isActive && !isOpen && (
                                <div className={`absolute -right-1 w-1.5 h-1.5 rounded-full ${item.color.replace('text-', 'bg-')}`} />
                            )}

                            {/* Tooltip for collapsed state */}
                            {!isOpen && (
                                <div className="absolute left-full ml-6 px-3 py-2 bg-neutral text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 whitespace-nowrap z-50 shadow-xl group-hover:ml-8">
                                    {item.name}
                                    <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-2 h-2 bg-neutral rotate-45" />
                                </div>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer / Logout */}
            <div className="p-3 border-t border-white/10">
                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 hover:bg-error/10 group relative"
                >
                    <div className={`flex-shrink-0 ${!isOpen && 'mx-auto'}`}>
                        <ArrowLeftOnRectangleIcon className="w-5 h-5 text-error/70 group-hover:text-error transition-all duration-200 group-hover:scale-105" />
                    </div>

                    <span className={`
                        whitespace-nowrap transition-all duration-300 font-medium text-sm text-error/70 group-hover:text-error
                        ${isOpen ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'}
                    `}>
                        Cerrar Sesión
                    </span>

                    {!isOpen && (
                        <div className="absolute left-full ml-6 px-3 py-2 bg-error text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 whitespace-nowrap z-50 shadow-xl group-hover:ml-8">
                            Cerrar Sesión
                            <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-2 h-2 bg-error rotate-45" />
                        </div>
                    )}
                </button>
            </div>
        </aside>
    );
}