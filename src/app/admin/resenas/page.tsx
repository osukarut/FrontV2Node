'use client';

import { MessageSquare, Clock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function ResenasPage() {
    return (
        <div className="max-w-4xl mx-auto py-20 px-6 text-center animate-in fade-in zoom-in duration-700">
            <div className="w-24 h-24 bg-blue-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner border border-blue-100">
                <MessageSquare className="h-12 w-12 text-blue-500" />
            </div>

            <Badge variant="outline" className="mb-4 px-4 py-1 text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50/50">
                Módulo en Roadmap
            </Badge>

            <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight uppercase italic">
                Gestión de Reseñas
            </h1>

            <p className="text-slate-500 text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                Estamos preparando un sistema avanzado de feedback para tus clientes.
                Podrás moderar comentarios, responder reseñas y destacar testimonios en la tienda principal.
            </p>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { title: "Moderación", desc: "Aprueba o rechaza comentarios", icon: ShieldCheck },
                    { title: "Respuestas", desc: "Interactúa con tus compradores", icon: MessageSquare },
                    { title: "Historial", desc: "Línea de tiempo de satisfacción", icon: Clock }
                ].map((item, i) => (
                    <div key={i} className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
                        <item.icon className="h-6 w-6 text-blue-400 mx-auto mb-4" />
                        <h3 className="font-bold text-slate-800 uppercase text-xs tracking-wider mb-2">{item.title}</h3>
                        <p className="text-[10px] text-slate-400 font-medium">{item.desc}</p>
                    </div>
                ))}
            </div>

            <div className="mt-12 p-8 bg-slate-900 rounded-[3rem] text-white flex flex-col items-center">
                <span className="text-blue-400 font-black text-[10px] uppercase tracking-[0.3em] mb-2">Próximamente</span>
                <p className="text-sm text-slate-400 font-medium max-w-sm">
                    Esta funcionalidad se activará automáticamente al completar la integración con el motor de base de datos.
                </p>
            </div>
        </div>
    );
}
