import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    isLoading = false,
    className = '',
    disabled,
    ...props
}) => {
    const baseStyles = "btn w-full transition-all duration-300 font-semibold tracking-wide";

    const variants = {
        primary: "btn-primary text-white hover:brightness-90",
        secondary: "btn-secondary text-neutral",
        outline: "btn-outline border-primary text-primary hover:bg-primary hover:text-white",
        ghost: "btn-ghost text-neutral hover:bg-base-200"
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${className}`}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading && <span className="loading loading-spinner"></span>}
            {children}
        </button>
    );
};
