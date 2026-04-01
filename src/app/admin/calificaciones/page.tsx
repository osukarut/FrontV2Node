'use client';

import { Star, BarChart3, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function CalificacionesPage() {
    return (
        <div className="max-w-4xl mx-auto py-20 px-6 text-center animate-in fade-in zoom-in duration-700">
            <div className="w-24 h-24 bg-amber-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner border border-amber-100">
                <Star className="h-12 w-12 text-amber-500 fill-amber-500" />
            </div>

            <Badge variant="outline" className="mb-4 px-4 py-1 text-[10px] font-black uppercase tracking-widest text-amber-600 bg-amber-50/50">
                Módulo en Roadmap
            </Badge>

            <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight uppercase italic">
                Sistema de Calificaciones
            </h1>

            <p className="text-slate-500 text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                Visualiza el rendimiento de tus productos a través de la lente de tus clientes.
                Analiza métricas de satisfacción y mejora la calidad de tu catálogo.
            </p>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { title: "Estrellas", desc: "Promedios por producto", icon: Star },
                    { title: "Métricas", desc: "Análisis de satisfacción global", icon: BarChart3 },
                    { title: "Reconocimientos", desc: "Destaca productos estrellas", icon: Award }
                ].map((item, i) => (
                    <div key={i} className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
                        <item.icon className="h-6 w-6 text-amber-400 mx-auto mb-4" />
                        <h3 className="font-bold text-slate-800 uppercase text-xs tracking-wider mb-2">{item.title}</h3>
                        <p className="text-[10px] text-slate-400 font-medium">{item.desc}</p>
                    </div>
                ))}
            </div>

            <div className="mt-12 p-8 bg-slate-900 rounded-[3rem] text-white flex flex-col items-center">
                <span className="text-amber-400 font-black text-[10px] uppercase tracking-[0.3em] mb-2">Desarrollo en curso</span>
                <p className="text-sm text-slate-400 font-medium max-w-sm">
                    Estamos diseñando los algoritmos de promedio y verificación de compra para asegurar calificaciones reales.
                </p>
            </div>
        </div>
    );
}
