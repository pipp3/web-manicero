'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Bars3Icon } from '@heroicons/react/24/outline';

interface HeaderProps {
    toggleSidebar: () => void;
}

export default function Header({ toggleSidebar }: HeaderProps) {
    const { user } = useAuth();
    const [currentTime, setCurrentTime] = useState<Date | null>(null);

    useEffect(() => {
        setCurrentTime(new Date());
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // Format date: "Lunes, 22 de Noviembre"
    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('es-ES', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
        }).format(date);
    };

    // Format time: "14:30"
    const formatTime = (date: Date) => {
        return new Intl.DateTimeFormat('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
        }).format(date);
    };

    return (
        <header className="h-20 px-8 flex items-center justify-between glass-panel border-b border-white/20 sticky top-0 z-10">
            <div className="flex items-center gap-4">
                <button
                    onClick={toggleSidebar}
                    className="lg:hidden p-2 hover:bg-white/20 rounded-lg transition-colors text-primary"
                >
                    <Bars3Icon className="w-6 h-6" />
                </button>

                <div>
                    <h1 className="text-2xl font-bold text-primary tracking-tight">
                        Bienvenido, <span className="text-neutral">{user?.nombre || 'Usuario'}</span>
                    </h1>
                    <p className="text-sm text-neutral/60 hidden sm:block">
                        Panel de Control
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-6">
                {currentTime && (
                    <div className="text-right hidden sm:block">
                        <p className="text-lg font-bold text-primary leading-none">
                            {formatTime(currentTime)}
                        </p>
                        <p className="text-xs text-neutral/60 capitalize">
                            {formatDate(currentTime)}
                        </p>
                    </div>
                )}

                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                    <span className="font-bold text-primary">
                        {user?.nombre?.charAt(0).toUpperCase() || 'U'}
                    </span>
                </div>
            </div>
        </header>
    );
}
