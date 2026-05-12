"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";
import { useConfigStore } from "@/store/config-store";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

import { CartProvider } from "@/context/cart-context";

export default function Providers({ children }: { children: React.ReactNode }) {
    const initialize = useAuthStore((state) => state.initialize);
    const fetchConfig = useConfigStore((state) => state.fetchConfig);

    useEffect(() => {
        initialize();
        fetchConfig();
    }, [initialize, fetchConfig]);

    // Interceptor global para fetch (manejo de 401)
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
            const response = await originalFetch(...args);
            
            // Si la respuesta es 401 (No autorizado) y no es el endpoint de login
            if (response.status === 401) {
                const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request).url || '';
                
                if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
                    const authState = useAuthStore.getState();
                    
                    // Solo actuar si realmente había un usuario/token logueado
                    // para evitar loops en páginas públicas
                    if (authState.token) {
                        toast.error("Tu sesión ha expirado", {
                            description: "Por favor, inicia sesión nuevamente para continuar."
                        });
                        
                        authState.logout();
                        
                        // Redirigir al login si no estamos ya ahí
                        if (window.location.pathname !== '/login') {
                            setTimeout(() => {
                                window.location.href = '/login?expired=true';
                            }, 1500); // Pequeño delay para que se vea el toast
                        }
                    }
                }
            }
            return response;
        };

        return () => {
            window.fetch = originalFetch;
        };
    }, []);

    return (
        <CartProvider>
            {children}
            <Toaster 
                position="bottom-left" 
                duration={3000} 
                theme="light"
                richColors
                closeButton
                style={{ zIndex: 99999 }}
                toastOptions={{
                    style: {
                        opacity: 1,
                        background: 'white',
                        border: '2px solid #e2e8f0',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                        fontSize: '16px',
                        fontWeight: 'bold',
                        padding: '20px',
                        borderRadius: '16px',
                    },
                    className: 'my-toast-class',
                }}
            />
        </CartProvider>
    );
}
