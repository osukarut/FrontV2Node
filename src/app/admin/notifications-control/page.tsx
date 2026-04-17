'use client';

import { useAuthStore } from '@/store/auth-store';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bell, ShieldCheck, User, Truck, UserCheck, Briefcase, Eye, EyeOff, RefreshCw, ChevronDown, ChevronUp, Boxes, Star, MessageSquare, AlertCircle, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

interface NotificationConfig {
    id: number;
    role: string;
    notification_type: string;
    is_enabled: boolean;
}

const ROLE_LABELS: Record<string, { label: string, icon: any, color: string, bgColor: string }> = {
    webmaster: { label: 'Webmaster / Dueño', icon: ShieldCheck, color: 'text-indigo-600', bgColor: 'bg-indigo-50' },
    admin: { label: 'Administrador', icon: ShieldCheck, color: 'text-blue-600', bgColor: 'bg-blue-50' },
    empleado: { label: 'Empleado Almacén', icon: Briefcase, color: 'text-emerald-600', bgColor: 'bg-emerald-50' },
    repartidor: { label: 'Repartidor Central', icon: Truck, color: 'text-orange-600', bgColor: 'bg-orange-50' },
    cliente: { label: 'Comprador (Cliente)', icon: User, color: 'text-slate-600', bgColor: 'bg-slate-50' },
    marketing: { label: 'Marketing & CRM', icon: Star, color: 'text-pink-600', bgColor: 'bg-pink-50' }
};

const getRoleInfo = (role: string) => {
    return ROLE_LABELS[role.toLowerCase()] || { 
        label: role.charAt(0).toUpperCase() + role.slice(1), 
        icon: User, 
        color: 'text-slate-500',
        bgColor: 'bg-slate-50'
    };
};

export default function NotificationControlPage() {
    const { user, token } = useAuthStore();
    const router = useRouter();
    const [configs, setConfigs] = useState<NotificationConfig[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState<number | null>(null);
    const [expandedRoles, setExpandedRoles] = useState<Record<string, boolean>>({});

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
                // Expandir el primer rol por defecto
                if (data.length > 0) {
                    setExpandedRoles({ [data[0].role]: true });
                }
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
                toast.success("Estado actualizado");
            }
        } catch (error) {
            toast.error("Error al actualizar");
        } finally {
            setSaving(null);
        }
    };

    const toggleExpand = (role: string) => {
        setExpandedRoles(prev => ({
            ...prev,
            [role]: !prev[role]
        }));
    };

    if (loading) {
        return (
            <div className="flex h-[70vh] items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <RefreshCw className="h-10 w-10 animate-spin text-blue-600" />
                    <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Sincronizando configuraciones...</p>
                </div>
            </div>
        );
    }

    const groupedConfigs = configs.reduce((acc, curr) => {
        if (!acc[curr.role]) acc[curr.role] = [];
        acc[curr.role].push(curr);
        return acc;
    }, {} as Record<string, NotificationConfig[]>);

    const roles = Object.keys(groupedConfigs).sort((a, b) => {
        const order = ['webmaster', 'admin', 'empleado', 'repartidor', 'marketing', 'cliente'];
        return order.indexOf(a) - order.indexOf(b);
    });

    return (
        <div className="max-w-4xl mx-auto space-y-10 py-6 px-4 pb-24">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
                <div className="flex items-center gap-5">
                    <div className="p-4 bg-slate-900 rounded-[2rem] shadow-xl shadow-slate-200">
                        <Bell className="h-8 w-8 text-white animate-pulse" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic">
                            Control Hub
                        </h1>
                        <p className="text-slate-400 font-bold uppercase text-[11px] tracking-widest mt-1">Notificaciones Dinámicas por Rol</p>
                    </div>
                </div>
                <div className="bg-white border-2 border-slate-100 px-6 py-3 rounded-2xl flex items-center gap-3 shadow-sm">
                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></div>
                    <span className="text-slate-800 text-xs font-black uppercase tracking-tight">Consola de Webmaster</span>
                </div>
            </header>

            <div className="space-y-4">
                {roles.map(role => {
                    const info = getRoleInfo(role);
                    const RoleIcon = info.icon;
                    const isExpanded = expandedRoles[role];
                    const activeCount = groupedConfigs[role].filter(c => c.is_enabled).length;
                    const totalCount = groupedConfigs[role].length;

                    return (
                        <div key={role} className={`group bg-white rounded-[2rem] border-2 transition-all duration-300 overflow-hidden ${isExpanded ? 'border-blue-100 shadow-2xl' : 'border-slate-50 shadow-sm hover:border-slate-200 hover:shadow-lg'}`}>
                            {/* Card Header (Toggle Button) */}
                            <button 
                                onClick={() => toggleExpand(role)}
                                className="w-full p-6 md:p-8 flex items-center justify-between text-left transition-colors"
                            >
                                <div className="flex items-center gap-6">
                                    <div className={`p-4 rounded-2xl ${info.bgColor} ${info.color} group-hover:scale-110 transition-transform`}>
                                        <RoleIcon className="h-7 w-7" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black text-slate-900 tracking-tight">{info.label}</h2>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">{role}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="hidden sm:flex flex-col items-end">
                                        <span className="text-xs font-black text-slate-800 leading-none">{activeCount} / {totalCount}</span>
                                        <span className="text-[9px] text-slate-300 font-black uppercase tracking-widest mt-1">Activas</span>
                                    </div>
                                    <div className={`p-2 rounded-full transition-all ${isExpanded ? 'bg-slate-900 text-white rotate-180' : 'bg-slate-100 text-slate-400'}`}>
                                        <ChevronDown className="h-5 w-5" />
                                    </div>
                                </div>
                            </button>

                            {/* Collapsible Content */}
                            {isExpanded && (
                                <div className="px-6 md:px-8 pb-8 animate-in slide-in-from-top-4 duration-300">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-slate-50">
                                        {groupedConfigs[role].map(config => (
                                            <div key={config.id} 
                                                className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${config.is_enabled ? 'bg-white border-slate-100 shadow-sm' : 'bg-slate-50/50 border-transparent opacity-60'}`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-2 h-2 rounded-full shadow-lg ${config.is_enabled ? 'bg-blue-500 shadow-blue-200 animate-pulse' : 'bg-slate-300'}`} />
                                                    <span className={`text-[11px] font-black uppercase tracking-tight ${config.is_enabled ? 'text-slate-700' : 'text-slate-400'}`}>
                                                        {config.notification_type}
                                                    </span>
                                                </div>
                                                <button
                                                    onClick={() => toggleConfig(config.id, config.is_enabled)}
                                                    disabled={saving === config.id}
                                                    className={`p-2 rounded-xl transition-all ${config.is_enabled 
                                                        ? 'bg-blue-600 text-white hover:rotate-12 shadow-lg shadow-blue-200' 
                                                        : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}
                                                >
                                                    {saving === config.id ? (
                                                        <RefreshCw className="h-4 w-4 animate-spin" />
                                                    ) : config.is_enabled ? (
                                                        <Eye className="h-4 w-4" />
                                                    ) : (
                                                        <EyeOff className="h-4 w-4" />
                                                    )}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <footer className="relative bg-slate-950 rounded-[2.5rem] p-10 overflow-hidden shadow-2xl">
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
                    <div className="flex items-center gap-6">
                        <div className="p-4 rounded-3xl bg-blue-600 shadow-2xl shadow-blue-500/20">
                            <ShieldCheck className="h-8 w-8 text-white" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-white italic tracking-tighter underline decoration-blue-500 decoration-4">Integridad del Staff</h3>
                            <p className="text-slate-400 text-xs font-bold leading-relaxed mt-2 max-w-md">
                                Cualquier cambio realizado aquí es inmediato. Recuerda que la visibilidad de notificaciones es clave para la eficiencia de cada departamento.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                    <Boxes className="w-64 h-64 text-white transform rotate-12" />
                </div>
            </footer>
        </div>
    );
}
