'use client';

import { useConfigStore } from '@/store/config-store';
import { MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function WhatsappFloat() {
    const { whatsappNumber } = useConfigStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted || !whatsappNumber) return null;

    const message = encodeURIComponent("Hola, me interesa obtener más información.");
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${message}`;

    return (
        <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-6 right-6 z-[999] bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform duration-300 hover:shadow-[#25D366]/50 shadow-black/20 flex items-center justify-center animate-bounce-short group"
            aria-label="Contactar por WhatsApp"
        >
            <MessageCircle className="h-8 w-8" />
            <span className="absolute right-full mr-4 bg-white text-slate-800 text-sm px-3 py-1.5 rounded-xl font-bold shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap hidden sm:block">
                ¿Necesitas ayuda?
            </span>
        </a>
    );
}
