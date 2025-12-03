import React from 'react';

interface FullScreenLoaderProps {
    message?: string;
}

export default function FullScreenLoader({ message = 'Cargando...' }: FullScreenLoaderProps) {
    return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-base-100/80 backdrop-blur-sm">
            <span className="loading loading-spinner loading-lg text-primary mb-4"></span>
            <p className="text-lg font-medium text-neutral animate-pulse">{message}</p>
        </div>
    );
}
