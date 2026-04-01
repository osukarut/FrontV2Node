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
                duration={5000} 
                theme="light"
                toastOptions={{
                    className: 'bg-white opacity-100 text-slate-900 border border-slate-200 shadow-[0_20px_50px_rgba(0,0,0,0.2)] font-bold rounded-2xl p-4',
                }}
            />
        </CartProvider>
    );
}
