'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { User } from '@/types/auth';
import { userService } from '@/services/user.service';
import { authService } from '@/services/auth.service';
import { toast } from 'react-hot-toast';
import { MagnifyingGlassIcon, UserPlusIcon, CheckCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';

/**
 * CustomerLookup Component
 * Single Responsibility: Handle customer search and creation for orders
 *
 * Features:
 * - Live search customers while typing
 * - Autocomplete dropdown with results
 * - Select customer from list
 * - Auto-create customer if not found
 * - Display selected customer info
 * - Clear selection
 */

interface CustomerLookupProps {
    onCustomerSelected: (customer: User | null) => void;
    selectedCustomer: User | null;
}

export default function CustomerLookup({ onCustomerSelected, selectedCustomer }: CustomerLookupProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<User[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    /**
     * Normalize text for search: remove accents, extra spaces, convert to lowercase
     */
    const normalizeText = (text: string): string => {
        return text
            .toLowerCase()
            .normalize('NFD') // Descompone caracteres con acentos
            .replace(/[\u0300-\u036f]/g, '') // Elimina los acentos
            .replace(/\s+/g, ' ') // Reemplaza múltiples espacios por uno solo
            .trim(); // Elimina espacios al inicio y final
    };

    /**
     * Perform live search for customers
     * The backend search already handles case-insensitive matching,
     * but we normalize the query for better results
     */
    const performSearch = useCallback(async (query: string) => {
        setIsSearching(true);
        try {
            // Normalize query for better matching
            const normalizedQuery = normalizeText(query);
            const results = await userService.searchUsers(normalizedQuery, 10);
            setSearchResults(results);
            setShowDropdown(results.length > 0);
        } catch (error: any) {
            console.error('Error searching customers:', error);
            setSearchResults([]);
            setShowDropdown(false);
        } finally {
            setIsSearching(false);
        }
    }, []);

    /**
     * Debounced live search effect
     * Triggers search when user stops typing for 300ms
     */
    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            if (searchQuery.trim().length >= 2) {
                performSearch(searchQuery);
            } else {
                setSearchResults([]);
                setShowDropdown(false);
            }
        }, 300);

        return () => clearTimeout(delayDebounce);
    }, [searchQuery, performSearch]);

    /**
     * Close dropdown when clicking outside
     */
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    /**
     * Handle selecting a customer from dropdown
     */
    const handleSelectCustomer = (customer: User) => {
        onCustomerSelected(customer);
        setSearchQuery('');
        setSearchResults([]);
        setShowDropdown(false);
        toast.success(`Cliente seleccionado: ${customer.nombre}`);
    };

    /**
     * Create new customer with minimal info
     */
    const handleCreateCustomer = async (email: string) => {
        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            toast.error('Por favor ingresa un email válido');
            return;
        }

        setIsCreating(true);
        try {
            // Extract name from email (before @)
            const defaultName = email.split('@')[0];

            // Prompt for customer name
            const customerName = window.prompt(
                'Ingresa el nombre del cliente:',
                defaultName
            );

            if (!customerName) {
                toast.error('Nombre de cliente requerido');
                setIsCreating(false);
                return;
            }

            // Create new customer using register endpoint
            const newCustomer = await authService.register({
                email: email,
                nombre: customerName,
                telefono: email, // Using email as phone if backend requires it
                rol: 'cliente',
                password: Math.random().toString(36).slice(-8), // Generate random password
            });

            onCustomerSelected(newCustomer);
            setSearchQuery('');
            setSearchResults([]);
            setShowDropdown(false);
            toast.success(`Cliente creado: ${newCustomer.nombre}`);
        } catch (error: any) {
            console.error('Error creating customer:', error);
            toast.error(error.response?.data?.detail || 'Error al crear cliente');
        } finally {
            setIsCreating(false);
        }
    };

    /**
     * Handle Enter key press
     * If no results found, offer to create new customer
     */
    const handleKeyPress = async (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            // Check if there are results
            if (searchResults.length > 0) {
                // Select first result
                handleSelectCustomer(searchResults[0]);
            } else {
                // No results - offer to create
                const shouldCreate = window.confirm(
                    `No se encontró un cliente con "${searchQuery}".\n\n¿Deseas crear un nuevo cliente?`
                );

                if (shouldCreate) {
                    await handleCreateCustomer(searchQuery);
                }
            }
        }
    };

    /**
     * Clear selected customer
     */
    const handleClear = () => {
        setSearchQuery('');
        setSearchResults([]);
        setShowDropdown(false);
        onCustomerSelected(null);
    };

    return (
        <div className="card bg-base-100 shadow-sm border border-base-300">
            <div className="card-body p-4">
                <h3 className="card-title text-lg mb-3">Cliente</h3>

                {!selectedCustomer ? (
                    <div className="space-y-3">
                        <div className="form-control relative" ref={dropdownRef}>
                            <label className="label">
                                <span className="label-text">Buscar cliente</span>
                                {isSearching && (
                                    <span className="label-text-alt">
                                        <span className="loading loading-spinner loading-xs"></span>
                                    </span>
                                )}
                            </label>
                            <div className="relative">
                                <input
                                    ref={inputRef}
                                    type="text"
                                    placeholder="Escribe nombre o email..."
                                    className="input input-bordered w-full pr-10"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                                    disabled={isCreating}
                                    autoComplete="off"
                                />
                                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                    <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
                                </div>
                            </div>

                            <label className="label">
                                <span className="label-text-alt text-info">
                                    Mínimo 2 caracteres. Presiona Enter para seleccionar el primero.
                                </span>
                            </label>

                            {/* Dropdown with search results */}
                            {showDropdown && searchResults.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-base-100 border border-base-300 rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto">
                                    <ul className="menu p-2">
                                        {searchResults.map((user) => (
                                            <li key={user.id_usuario}>
                                                <button
                                                    onClick={() => handleSelectCustomer(user)}
                                                    className="flex flex-col items-start hover:bg-base-200 transition-colors"
                                                >
                                                    <div className="font-semibold">{user.nombre}</div>
                                                    <div className="text-sm opacity-70">{user.email}</div>
                                                    {user.telefono && (
                                                        <div className="text-xs opacity-60">{user.telefono}</div>
                                                    )}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* No results message */}
                            {!isSearching && searchQuery.trim().length >= 2 && searchResults.length === 0 && (
                                <div className="alert alert-warning mt-2">
                                    <div className="flex-1">
                                        <span>No se encontraron clientes. Presiona Enter para crear uno nuevo.</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {isCreating && (
                            <div className="alert alert-info">
                                <UserPlusIcon className="w-5 h-5" />
                                <span>Creando nuevo cliente...</span>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-3">
                        <div className="alert alert-success">
                            <CheckCircleIcon className="w-5 h-5" />
                            <div className="flex-1">
                                <div className="font-semibold">{selectedCustomer.nombre}</div>
                                <div className="text-sm opacity-80">{selectedCustomer.email}</div>
                                {selectedCustomer.telefono && (
                                    <div className="text-sm opacity-80">{selectedCustomer.telefono}</div>
                                )}
                            </div>
                        </div>

                        <button
                            className="btn btn-sm btn-ghost w-full"
                            onClick={handleClear}
                        >
                            <XMarkIcon className="w-4 h-4 mr-1" />
                            Cambiar cliente
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
