"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";
import { Toaster } from "@/components/ui/sonner";

import { CartProvider } from "@/context/cart-context";

export default function Providers({ children }: { children: React.ReactNode }) {
    const initialize = useAuthStore((state) => state.initialize);
    const { fetchConfig } = require("@/store/config-store").useConfigStore();

    useEffect(() => {
        initialize();
        fetchConfig();
    }, [initialize, fetchConfig]);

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
