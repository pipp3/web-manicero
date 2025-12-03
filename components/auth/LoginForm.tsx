'use client';

import React, { useState } from 'react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { EyeIcon, EyeSlashIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';

export default function LoginForm() {
    const { login } = useAuth();
    const [backendError, setBackendError] = useState('');
    const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Clear field error when user types
        if (fieldErrors[e.target.name as keyof typeof fieldErrors]) {
            setFieldErrors({
                ...fieldErrors,
                [e.target.name]: undefined
            });
        }
    };

    const validateForm = () => {
        const errors: { email?: string; password?: string } = {};

        if (!formData.email) {
            errors.email = 'El correo electrónico es requerido';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            errors.email = 'Ingresa un correo electrónico válido';
        }

        if (!formData.password) {
            errors.password = 'La contraseña es requerida';
        } else if (formData.password.length < 8) {
            errors.password = 'La contraseña debe tener al menos 8 caracteres';
        }

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBackendError('');

        if (!validateForm()) return;

        try {
            await login(formData.email, formData.password);
        } catch (err: any) {
            console.error(err);

            // Prioritize the detail message from the backend response
            const errorMessage = err.response?.data?.detail ||
                err.message ||
                'Ocurrió un error al iniciar sesión. Por favor intenta nuevamente.';

            setBackendError(errorMessage);
        }
    };

    return (
        <div className="w-full max-w-md p-8 space-y-6 glass-panel rounded-2xl">
            <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold text-primary tracking-tight">Bienvenido</h2>
                <p className="text-neutral/60">Ingresa a tu cuenta para continuar</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                    <Input
                        label="Correo Electrónico"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="ejemplo@correo.com"
                        error={fieldErrors.email}
                    />
                    <Input
                        label="Contraseña"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="••••••••"
                        error={fieldErrors.password}
                        endContent={
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="text-neutral/50 hover:text-primary transition-colors focus:outline-none"
                            >
                                {showPassword ? (
                                    <EyeSlashIcon className="h-5 w-5" />
                                ) : (
                                    <EyeIcon className="h-5 w-5" />
                                )}
                            </button>
                        }
                    />
                </div>

                {backendError && (
                    <div role="alert" className="alert alert-error text-sm py-2">
                        <ExclamationCircleIcon className="h-5 w-5" />
                        <span>{backendError}</span>
                    </div>
                )}

                <div className="pt-2">
                    <Button type="submit" className="w-full">
                        Iniciar Sesión
                    </Button>
                </div>
            </form>

            <div className="text-center text-sm text-neutral/50">
                <p>Web Manicero - Sistema de Gestión</p>
            </div>
        </div>
    );
}
