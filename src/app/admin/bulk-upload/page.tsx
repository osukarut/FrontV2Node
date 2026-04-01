'use client';

import { useAuthStore } from '@/store/auth-store';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function BulkUploadRedirect() {
    const router = useRouter();
    
    useEffect(() => {
        // Redirigimos a productos con el flag de bulk abierto (si implementamos el query param)
        // Por ahora redirigimos a productos, ya que el botón de carga masiva está ahí.
        router.push('/admin/productos?open_bulk=true');
    }, [router]);

    return (
        <div className="p-8 text-center flex flex-col items-center justify-center h-[60vh]">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-slate-500 font-medium font-bold italic uppercase tracking-widest text-[10px]">Redirigiendo a Herramientas de Inventario...</p>
        </div>
    );
}
