'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useConfigStore } from '@/store/config-store';
import { toast } from 'sonner';
import { Save, Layout, Smartphone, Monitor, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import Link from 'next/link';

export default function WidgetsPage() {
    const { token } = useAuthStore();
    const { widgets, socialLinks, fetchConfig } = useConfigStore();
    const [localWidgets, setLocalWidgets] = useState<any[]>([]);
    const [localLinks, setLocalLinks] = useState<any[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setLocalWidgets(widgets);
        setLocalLinks(socialLinks);
    }, [widgets, socialLinks]);

    const handleToggle = async (id: number, currentStatus: boolean) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/widgets/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ is_active: !currentStatus })
            });

            if (res.ok) {
                toast.success('Estado del widget actualizado');
                await fetchConfig();
            } else {
                toast.error('Error al actualizar el estado');
            }
        } catch (error) {
            toast.error('Error de conexión');
        }
    };

    const handleSaveSocialLink = async (link: any) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/social-links/${link.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(link)
            });

            if (res.ok) {
                toast.success(`${link.name} actualizado`);
                await fetchConfig();
            }
        } catch (error) {
            toast.error('Error al guardar red social');
        }
    };

    const handleSaveSettings = async (id: number, settings: any) => {
        setIsSaving(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/widgets/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ settings: JSON.stringify(settings) })
            });

            if (res.ok) {
                toast.success('Configuración guardada correctamente');
                await fetchConfig();
            } else {
                toast.error('Error al guardar configuración');
            }
        } catch (error) {
            toast.error('Error de conexión');
        } finally {
            setIsSaving(false);
        }
    };

    const updateLocalSetting = (widgetId: number, key: string, value: any) => {
        setLocalWidgets(prev => prev.map(w => {
            if (w.id === widgetId) {
                let currentSettings = {};
                try {
                    currentSettings = w.settings ? JSON.parse(w.settings) : {};
                } catch (e) { }
                const newSettings = { ...currentSettings, [key]: value };
                return { ...w, settings: JSON.stringify(newSettings) };
            }
            return w;
        }));
    };

    const updateLocalLink = (id: number, updates: any) => {
        setLocalLinks(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Gestión de Widgets</h1>
                    <p className="text-slate-500 mt-2">Personaliza la interacción flotante y botones de acción rápida de tu tienda.</p>
                </div>
                <div className="flex gap-2 bg-white p-1 rounded-xl shadow-sm border border-slate-200">
                    <div className="px-4 py-2 text-xs font-bold uppercase text-slate-400">Estado Global</div>
                    <div className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Sistema Online
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
                {localWidgets.map((widget) => {
                    let settings = { position: 'right', theme: 'glass', show_on_mobile: true };
                    try {
                        if (widget.settings) settings = JSON.parse(widget.settings);
                    } catch (e) { }

                    return (
                        <div key={widget.id} className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden flex flex-col h-full">
                            <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-2xl shadow-inner transition-colors ${widget.is_active ? 'bg-primary/10 text-primary' : 'bg-slate-200 text-slate-500'}`}>
                                        <Layout className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-xl text-slate-800">{widget.name}</h3>
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-200 text-slate-800 mt-1">
                                            Modo: {widget.type === 'floating_social' ? 'Flotante' : 'Estático'}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    <Switch
                                        checked={widget.is_active}
                                        onCheckedChange={() => handleToggle(widget.id, widget.is_active)}
                                        className="scale-110"
                                    />
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${widget.is_active ? 'text-green-500' : 'text-slate-400'}`}>
                                        {widget.is_active ? 'Habilitado' : 'Deshabilitado'}
                                    </span>
                                </div>
                            </div>

                            <div className="p-8 space-y-8 flex-1">
                                <p className="text-sm text-slate-500 leading-relaxed leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100 italic">
                                    &ldquo;{widget.description}&rdquo;
                                </p>

                                {widget.type === 'floating_social' && (
                                    <>
                                        {/* Redes Sociales Individuales */}
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Iconos Activos ({localLinks.filter(l => l.is_active).length})</h4>
                                                <Link href="/admin/footer" className="text-xs font-bold text-primary hover:underline">Ver configuración extendida</Link>
                                            </div>

                                            <div className="grid grid-cols-1 gap-3">
                                                {localLinks.map((link) => (
                                                    <div key={link.id} className="group p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-primary/30 transition-all">
                                                        <div className="flex items-center gap-4 mb-3">
                                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-all ${link.is_active ? 'bg-white shadow-sm border border-slate-200 text-primary' : 'bg-slate-200 text-slate-400'}`}>
                                                                {link.name.charAt(0)}
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="text-sm font-bold text-slate-800">{link.name}</p>
                                                                <input
                                                                    type="text"
                                                                    value={link.url || ''}
                                                                    onChange={(e) => updateLocalLink(link.id, { url: e.target.value })}
                                                                    onBlur={() => handleSaveSocialLink(link)}
                                                                    placeholder="URL de la red social..."
                                                                    className="w-full mt-1 bg-transparent text-xs text-slate-500 outline-none focus:text-primary border-b border-transparent focus:border-primary/30 pb-1"
                                                                />
                                                            </div>
                                                            <Switch
                                                                checked={link.is_active}
                                                                onCheckedChange={(val) => {
                                                                    updateLocalLink(link.id, { is_active: val });
                                                                    handleSaveSocialLink({ ...link, is_active: val });
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                ))}
                                                {localLinks.length === 0 && (
                                                    <div className="text-center p-6 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs">
                                                        No hay redes sociales configuradas.
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-6 pt-6 border-t border-slate-100">
                                            <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Personalización Visual</h4>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Alineación</label>
                                                    <select
                                                        value={settings.position}
                                                        onChange={(e) => updateLocalSetting(widget.id, 'position', e.target.value)}
                                                        className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary/5 outline-none transition-all"
                                                    >
                                                        <option value="right">Derecha</option>
                                                        <option value="left">Izquierda</option>
                                                    </select>
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Estilo de Fondo</label>
                                                    <select
                                                        value={settings.theme}
                                                        onChange={(e) => updateLocalSetting(widget.id, 'theme', e.target.value)}
                                                        className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-primary/5 outline-none transition-all"
                                                    >
                                                        <option value="glass">Cristal Moderno</option>
                                                        <option value="dark">Negro Sólido</option>
                                                        <option value="light">Blanco Minimalista</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between p-4 bg-slate-900 rounded-2xl border border-slate-800 shadow-lg shadow-slate-900/20 group">
                                                <div className="flex items-center gap-4 text-white">
                                                    <div className="p-2 bg-white/10 rounded-lg group-hover:scale-110 transition-transform">
                                                        <Smartphone className="h-5 w-5" />
                                                    </div>
                                                    <div>
                                                        <span className="text-sm font-bold block">Visibilidad Móvil</span>
                                                        <span className="text-[10px] text-slate-400">Mostrar iconos en celulares</span>
                                                    </div>
                                                </div>
                                                <Switch
                                                    checked={settings.show_on_mobile}
                                                    onCheckedChange={(val) => updateLocalSetting(widget.id, 'show_on_mobile', val)}
                                                    className="data-[state=checked]:bg-blue-500"
                                                />
                                            </div>

                                            <Button
                                                onClick={() => handleSaveSettings(widget.id, settings)}
                                                disabled={isSaving}
                                                className="w-full h-14 bg-primary hover:bg-primary-dark text-white font-black rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-primary/25 hover:-translate-y-0.5 active:translate-y-0 transition-all"
                                            >
                                                {isSaving ? 'Guardando cambios...' : <><Save className="h-5 w-5" /> ACTUALIZAR CONFIGURACIÓN</>}
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )
                })}

                <div className="group border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center p-16 text-slate-300 hover:border-primary/50 hover:bg-slate-50 transition-all min-h-[400px]">
                    <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary/10 group-hover:text-primary group-hover:rotate-12 transition-all duration-500">
                        <Layout className="h-10 w-10" />
                    </div>
                    <p className="font-black text-xl text-slate-400 group-hover:text-slate-600 transition-colors">Próximos Widgets</p>
                    <div className="flex flex-wrap justify-center gap-2 mt-4 max-w-[280px]">
                        {['WhatsApp Direct', 'Newsletter Slider', 'Flash Offers'].map(tag => (
                            <span key={tag} className="px-3 py-1 bg-slate-100 text-[10px] font-bold uppercase rounded-lg">{tag}</span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
