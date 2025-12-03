import React from 'react';
import { EyeIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

interface OrderActionsProps {
    orderId: number;
}

export default function OrderActions({ orderId }: OrderActionsProps) {
    return (
        <div className="flex gap-2">
            <Link
                href={`/dashboard/orders/${orderId}`}
                className="btn btn-square btn-sm btn-ghost"
                title="Ver Detalles"
            >
                <EyeIcon className="w-5 h-5 text-base-content/70" />
            </Link>
        </div>
    );
}
