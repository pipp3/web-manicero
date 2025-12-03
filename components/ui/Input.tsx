import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
}

export const Input: React.FC<InputProps & { endContent?: React.ReactNode }> = ({ label, error, className = '', endContent, ...props }) => {
    return (
        <div className="form-control w-full">
            <label className="label">
                <span className="label-text text-neutral font-medium">{label}</span>
            </label>
            <div className="relative">
                <input
                    className={`input input-bordered w-full focus:input-primary bg-white/50 transition-all duration-300 ${error ? 'input-error' : ''
                        } ${className} ${endContent ? 'pr-10' : ''}`}
                    {...props}
                />
                {endContent && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        {endContent}
                    </div>
                )}
            </div>
            {error && (
                <label className="label">
                    <span className="label-text-alt text-error">{error}</span>
                </label>
            )}
        </div>
    );
};
