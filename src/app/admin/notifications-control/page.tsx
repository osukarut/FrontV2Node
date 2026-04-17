'use client';

import { useAuthStore } from '@/store/auth-store';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bell, ShieldCheck, User, Truck, UserCheck, Briefcase, Eye, EyeOff, Save, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface NotificationConfig {
    id: number;
    role: string;
    notification_type: string;
    is_enabled: boolean;
}

const ROLE_LABELS: Record<string, { label: string, icon: any, color: string }> = {
    webmaster: { label: 'Webmaster', icon: ShieldCheck, color: 'text-purple-600' },
    admin: { label: 'Administrador', icon: ShieldCheck, color: 'text-blue-600' },
    empleado: { label: 'Empleado', icon: Briefcase, color: 'text-emerald-600' },
    repartidor: { label: 'Repartidor', icon: Truck, color: 'text-orange-600' },
    customer: { label: 'Cliente', icon: User, color: 'text-slate-600' }
};

const getRoleInfo = (role: string) => {
    return ROLE_LABELS[role] || { 
        label: role.charAt(0).toUpperCase() + role.slice(1), 
        icon: User, 
        color: 'text-slate-500' 
    };
};

export default function NotificationControlPage() {
    const { user, token } = useAuthStore();
    const router = useRouter();
    const [configs, setConfigs] = useState<NotificationConfig[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState<number | null>(null);

    useEffect(() => {
        if (user && user.role !== 'webmaster') {
            router.push('/admin');
            return;
        }
        fetchConfigs();
    }, [user, router]);

    const fetchConfigs = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/notifications/configs`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setConfigs(data);
            } else {
                toast.error("Error al cargar configuraciones");
            }
        } catch (error) {
            toast.error("Error de conexión");
        } finally {
            setLoading(false);
        }
    };

    const toggleConfig = async (id: number, currentStatus: boolean) => {
        setSaving(id);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/notifications/configs/${id}`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ is_enabled: !currentStatus })
            });

            if (res.ok) {
                setConfigs(prev => prev.map(c => c.id === id ? { ...c, is_enabled: !currentStatus } : c));
                toast.success("Configuración actualizada");
            } else {
                toast.error("No se pudo actualizar");
            }
        } catch (error) {
            toast.error("Error de conexión");
        } finally {
            setSaving(null);
        }
    };

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        );
    }

    // Agrupar por rol
    const groupedConfigs = configs.reduce((acc, curr) => {
        if (!acc[curr.role]) acc[curr.role] = [];
        acc[curr.role].push(curr);
        return acc;
    }, {} as Record<string, NotificationConfig[]>);

    // Obtener todos los roles presentes en la configuración
    const roles = Object.keys(groupedConfigs).sort((a, b) => {
        // Prioridad: webmaster, luego admin, luego los demás
        if (a === 'webmaster') return -1;
        if (b === 'webmaster') return 1;
        if (a === 'admin') return -1;
        if (b === 'admin') return 1;
        return a.localeCompare(b);
    });

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <Bell className="h-8 w-8 text-blue-600" />
                        CONTROL DE NOTIFICACIONES
                    </h1>
                    <p className="text-slate-500 font-medium">Gestiona qué alertas son visibles para cada rol del sistema.</p>
                </div>
                <div className="bg-blue-50 border border-blue-100 px-4 py-2 rounded-xl flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-blue-600" />
                    <span className="text-blue-800 text-sm font-bold">Modo Webmaster Activo</span>
                </div>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {roles.map(role => {
                    const info = getRoleInfo(role);
                    const RoleIcon = info.icon;
                    return (
                        <section key={role} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                            <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-2xl bg-white shadow-sm ${info.color}`}>
                                        <RoleIcon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-black text-slate-900 uppercase tracking-wide">{info.label}</h2>
                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Permisos de Visibilidad</p>
                                    </div>
                                </div>
                                <span className="bg-white px-3 py-1 rounded-full text-[10px] font-black border border-slate-200 text-slate-400 uppercase">
                                    {groupedConfigs[role].length} Tipos
                                </span>
                            </div>

                            <div className="divide-y divide-slate-50">
                                {groupedConfigs[role].map(config => (
                                    <div key={config.id} className="py-2 px-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-1.5 h-1.5 rounded-full ${config.is_enabled ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : 'bg-slate-300'}`} />
                                            <span className={`text-xs font-bold ${config.is_enabled ? 'text-slate-700' : 'text-slate-400 line-through'}`}>
                                                {config.notification_type}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => toggleConfig(config.id, config.is_enabled)}
                                            disabled={saving === config.id}
                                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${config.is_enabled
                                                    ? 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                                                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                                } ${saving === config.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            {saving === config.id ? (
                                                <RefreshCw className="h-3 w-3 animate-spin" />
                                            ) : config.is_enabled ? (
                                                <Eye className="h-3 w-3" />
                                            ) : (
                                                <EyeOff className="h-3 w-3" />
                                            )}
                                            {config.is_enabled ? 'VISIBLE' : 'OCULTO'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>
                    );
                })}
            </div>

            <footer className="bg-slate-900 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 rounded-2xl bg-blue-500/20 text-blue-400">
                        <UserCheck className="h-8 w-8" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold">Privacidad y Enfoque</h3>
                        <p className="text-slate-400 text-sm">Los cambios afectan la visibilidad en tiempo real sin borrar el historial.</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-2">Estado del Sistema</p>
                    <div className="flex items-center gap-2 text-emerald-400 font-black text-sm">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        SINCRONIZADO CON BASE DE DATOS
                    </div>
                </div>
            </footer>
        </div>
    );
}
