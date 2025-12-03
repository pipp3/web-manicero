import React from 'react';

export const Footer: React.FC = () => {
    return (
        <footer className="footer footer-center p-4 bg-base-200 text-base-content mt-auto border-t border-primary/10">
            <aside>
                <p className="text-sm text-neutral/70">
                    © {new Date().getFullYear()} Web Manicero. Todos los derechos reservados.
                </p>
                <p className="text-xs text-neutral/50 mt-1">
                    Calidad y frescura en cada fruto.
                </p>
            </aside>
        </footer>
    );
};
