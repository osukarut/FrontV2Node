'use client';

import { useEffect, useState } from 'react';
import { Palette, Check, Sparkles, Layout, Sun, Moon, Zap, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useConfigStore, ThemeConfig } from '@/store/config-store';
import { useAuthStore } from '@/store/auth-store';

export default function ThemePage() {
    const { token } = useAuthStore();
    const { theme: activeTheme, fetchConfig } = useConfigStore();

    const [themes, setThemes] = useState<ThemeConfig[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);

    // Cargar temas disponibles
    const loadThemes = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/themes/`);
            if (res.ok) {
                const data = await res.json();
                setThemes(data);
                // Si no hay temas, podríamos estar en una DB limpia
                // La base de datos está vacía, pero el backend ahora maneja el seeding
            }
        } catch (error) {
            console.error("Error loading themes", error);
        } finally {
            setIsLoading(false);
        }
    };


    useEffect(() => {
        loadThemes();
    }, []);

    useEffect(() => {
        if (activeTheme) setSelectedId(activeTheme.id);
    }, [activeTheme]);

    const handleApplyTheme = async () => {
        if (!selectedId || !token) return;
        setIsSaving(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/themes/${selectedId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ is_active: true })
            });

            if (res.ok) {
                toast.success("Theme aplicado globalmente con éxito", {
                    description: "La tienda ahora luce la nueva generación de diseño.",
                    icon: <Sparkles className="h-4 w-4 text-amber-500" />
                });
                // Recargar configuración global para aplicar variables CSS
                await fetchConfig();
                loadThemes();
            } else {
                toast.error("Error al aplicar el theme");
            }
        } catch (error) {
            toast.error("Error de conexión");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="h-[60vh] flex flex-col items-center justify-center">
                <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
                <p className="mt-4 text-slate-500 font-bold uppercase tracking-widest text-xs">Cargando Motores de Diseño...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Header de la sección */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -z-10 -translate-y-1/2 translate-x-1/2 opacity-50" />

                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-indigo-600 rounded-lg text-white shadow-lg shadow-indigo-100">
                            <Palette className="h-5 w-5" />
                        </div>
                        <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter italic">Personalización de Theme</h2>
                    </div>
                    <p className="text-slate-500 font-medium max-w-lg">Control visual de la plataforma Biosäni. Selecciona la experiencia de usuario que definirá la marca.</p>
                </div>

                <Button
                    onClick={handleApplyTheme}
                    disabled={isSaving || !selectedId || selectedId === activeTheme?.id}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-black uppercase tracking-widest px-10 rounded-2xl h-14 shadow-xl shadow-indigo-100 transition-all hover:scale-105 active:scale-95"
                >
                    {isSaving ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Zap className="h-5 w-5 mr-2" />}
                    {selectedId === activeTheme?.id ? "Tema Actual" : "Aplicar Cambios"}
                </Button>
            </div>

            {/* Selector de Temas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {themes.map((theme) => (
                    <div
                        key={theme.id}
                        onClick={() => setSelectedId(theme.id)}
                        className={`group relative bg-white border-2 rounded-[3rem] p-8 cursor-pointer transition-all duration-500 hover:shadow-2xl hover:shadow-slate-200/50 ${selectedId === theme.id ? 'border-indigo-600 ring-8 ring-indigo-50' : 'border-slate-100 hover:border-slate-300'}`}
                    >
                        {activeTheme?.id === theme.id && (
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full shadow-lg z-20">
                                Activo en Producción
                            </div>
                        )}

                        <div className="flex flex-col h-full">
                            {/* Preview Abstracto */}
                            <div className={`w-full h-40 rounded-[2rem] mb-8 relative overflow-hidden shadow-inner flex items-center justify-center`} style={{ backgroundColor: theme.background_color || '#f8fafc' }}>
                                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `linear-gradient(135deg, ${theme.primary_color} 0%, transparent 100%)` }} />
                                <div className="w-24 h-24 rounded-full blur-2xl opacity-40 animate-pulse" style={{ backgroundColor: theme.primary_color || '#2563eb' }} />
                                <div className="relative z-10 flex flex-col gap-3 w-full px-6">
                                    <div className="h-3 w-2/3 rounded-full bg-slate-200" style={{ backgroundColor: theme.secondary_color + '20' }} />
                                    <div className="h-10 w-full rounded-2xl border-2 border-slate-100 bg-white shadow-sm flex items-center px-3 gap-2">
                                        <div className="w-4 h-4 rounded-md" style={{ backgroundColor: theme.primary_color || '#2563eb' }} />
                                        <div className="h-2 w-12 rounded-full bg-slate-100" />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between mb-3">
                                <h3 className="font-black text-slate-900 uppercase text-xl tracking-tighter italic group-hover:text-indigo-600 transition-colors">
                                    {theme.name}
                                </h3>
                                {selectedId === theme.id && <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-lg"><Check className="h-5 w-5" /></div>}
                            </div>

                            <p className="text-sm text-slate-500 font-medium leading-relaxed mb-8">
                                {theme.slug === 'athena' ? 'Estética editorial de alta gama para moda y tendencias.' :
                                    theme.slug === 'vektor' ? 'Interfaz futurista de alto rendimiento para tecnología.' :
                                        theme.slug === 'biosani-modern' ? 'Vanguardia digital y minimalismo zen.' :
                                            'Profesionalismo médico y confianza institucional.'}
                            </p>

                            <div className="mt-auto grid grid-cols-2 gap-4 pt-6 border-t border-slate-50">
                                <div className="flex flex-col gap-1.5">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Colores</span>
                                    <div className="flex gap-2">
                                        <div className="w-5 h-5 rounded-lg border border-white shadow-sm" style={{ backgroundColor: theme.primary_color || '#2563eb' }} title="Principal" />
                                        <div className="w-5 h-5 rounded-lg border border-white shadow-sm" style={{ backgroundColor: theme.accent_color || '#3b82f6' }} title="Acento" />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1.5 items-end">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">UI Style</span>
                                    <Badge className="bg-slate-50 text-slate-500 font-black text-[9px] border-none">
                                        Radius: {theme.border_radius}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Panel de Vista Previa - Live Config Preview */}
            <div className="bg-slate-900 rounded-[4rem] p-12 text-white relative overflow-hidden shadow-2xl border border-white/5">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] -z-0 translate-x-1/2 -translate-y-1/2" />

                <div className="relative z-10 flex flex-col md:flex-row items-center gap-12 max-w-5xl mx-auto">
                    <div className="flex-1 space-y-6 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs font-black uppercase tracking-[0.3em] text-indigo-400">
                            <Sparkles className="h-4 w-4" />
                            Render Engine V2
                        </div>
                        <h3 className="text-5xl font-black uppercase tracking-tight italic leading-none">Generación <br /><span className="text-indigo-400">Multi-Plantilla</span></h3>
                        <p className="text-slate-400 font-medium text-lg leading-relaxed">
                            Al seleccionar un nuevo tema, no solo cambias el color; el sistema descarga e inyecta la disposición de elementos (Slots) óptima para ese estilo de marca.
                        </p>
                    </div>

                    <div className="w-full md:w-80 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-6 space-y-4 shadow-2xl">
                        <div className="h-4 w-20 rounded-full bg-white/10" />
                        <div className="h-24 w-full rounded-2xl bg-white/5 border border-white/5 animate-pulse" />
                        <div className="flex gap-2">
                            <div className="h-8 w-8 rounded-full bg-indigo-500" />
                            <div className="flex-1 h-8 rounded-xl bg-white/10" />
                        </div>
                        <div className="h-2 w-full rounded-full bg-white/5" />
                        <div className="h-2 w-2/3 rounded-full bg-white/5" />
                    </div>
                </div>
            </div>
        </div>
    );
}
