"use client";

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, Clock, ExternalLink, CheckCheck, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function AdminNotificationsPage() {
    const { token, user } = useAuthStore();
    const [notifications, setNotifications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [markingAll, setMarkingAll] = useState(false);

    // Pagination
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const LIMIT = 20;

    const fetchHistory = async (pageToFetch: number = 1) => {
        if (!token) return;
        setLoading(true);
        try {
            const skip = (pageToFetch - 1) * LIMIT;
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/notifications/?skip=${skip}&limit=${LIMIT}`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const list = await res.json();
                setNotifications(list);
                setHasMore(list.length === LIMIT);
                setPage(pageToFetch);
            }
        } catch (e) {
            toast.error("Error al cargar notificaciones");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory(1);
    }, [token]);

    const handleMarkAllRead = async () => {
        setMarkingAll(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/notifications/read-all`, {
                method: "PUT",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                toast.success("Todas las notificaciones marcadas como leídas");
                setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            }
        } catch (e) {
            toast.error("Error al marcar como leídas");
        } finally {
            setMarkingAll(false);
        }
    };

    const handleMarkRead = async (id: number) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/notifications/${id}/read`, {
                method: "PUT",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
            }
        } catch (e) { }
    };

    const getRoleLink = (n: any) => {
        if (user?.role === 'repartidor' || user?.role === 'admin' || user?.role === 'webmaster') {
            const match = n.message.match(/#(\d+)/);
            if (match && n.title.includes("Envío")) return `/admin/envios?open_order=${match[1]}`;
            if (match && n.title.includes("Venta")) return `/admin/pedidos?search=${match[1]}`;
        }
        return n.link || "#";
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-100/50">
                        <Bell className="h-7 w-7 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Centro de Notificaciones</h1>
                        <p className="text-slate-500 mt-1">Historial de alertas del sistema para tu rol de <span className="font-bold text-blue-600 uppercase">{user?.role}</span></p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button
                        variant="outline"
                        onClick={handleMarkAllRead}
                        disabled={markingAll || loading || notifications.every(n => n.is_read)}
                        className="rounded-2xl h-12 border-slate-200 hover:bg-slate-50 font-bold transition-all active:scale-95"
                    >
                        {markingAll ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <CheckCheck className="mr-2 h-4 w-4 text-blue-600" />}
                        Marcar Todo como Leído
                    </Button>
                </div>
            </div>

            <Card className="border-none shadow-2xl shadow-slate-200/50 overflow-hidden rounded-[2.5rem] bg-white">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8 pb-6">
                    <CardTitle className="text-xl font-bold text-slate-800 flex items-center justify-between">
                        Historial de Eventos
                        <span className="text-xs bg-white px-3 py-1.5 rounded-full border border-slate-200 text-slate-500 font-medium">Mostrando {notifications.length} registros</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y divide-slate-100">
                        {loading && page === 1 ? (
                            <div className="p-20 text-center"><Loader2 className="animate-spin h-10 w-10 mx-auto text-blue-600" /></div>
                        ) : notifications.length === 0 ? (
                            <div className="p-20 text-center space-y-4">
                                <div className="p-4 bg-slate-50 rounded-full w-fit mx-auto">
                                    <Bell className="h-10 w-10 text-slate-300" />
                                </div>
                                <p className="text-slate-400 font-medium">No hay notificaciones registradas para tu cuenta.</p>
                            </div>
                        ) : (
                            notifications.map((n) => (
                                <div
                                    key={n.id}
                                    onMouseEnter={() => !n.is_read && handleMarkRead(n.id)}
                                    className={`flex items-start gap-5 p-7 transition-all hover:bg-slate-50/80 group ${!n.is_read ? 'bg-blue-50/30' : ''}`}
                                >
                                    <div className={`mt-1.5 h-3.5 w-3.5 rounded-full flex-shrink-0 border-2 border-white shadow-sm transition-all ${!n.is_read ? 'animate-pulse scale-110' : 'opacity-20'} ${n.type === 'error' ? 'bg-red-500' : n.type === 'success' ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                                    <div className="flex-1 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <h4 className={`text-base font-bold transition-colors ${!n.is_read ? 'text-slate-900' : 'text-slate-600'}`}>{n.title}</h4>
                                            <div className="flex items-center text-xs text-slate-400 font-medium bg-white px-2 py-1 rounded-lg border border-slate-100">
                                                <Clock className="mr-1.5 h-3 w-3" />
                                                {new Date(n.created_at).toLocaleString('es-MX', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                        <p className="text-sm text-slate-500 leading-relaxed max-w-4xl">
                                            {n.message}
                                        </p>
                                        {(n.link || n.message.includes("#")) && (
                                            <div className="pt-3">
                                                <Link
                                                    href={getRoleLink(n)}
                                                    className="inline-flex items-center text-xs font-bold text-blue-600 bg-blue-50/50 hover:bg-blue-100 px-4 py-2 rounded-xl transition-all border border-blue-50"
                                                >
                                                    Gestionar ahora <ExternalLink className="ml-2 w-3.5 h-3.5" />
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </CardContent>

                {/* Paginación */}
                {!loading && (notifications.length > 0 || page > 1) && (
                    <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
                        <div className="text-sm text-slate-500 font-medium">
                            Página <span className="font-bold text-slate-900">{page}</span>
                        </div>
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page === 1}
                                onClick={() => fetchHistory(page - 1)}
                                className="rounded-2xl px-6 h-10 border-slate-200 hover:bg-white font-bold transition-all shadow-sm"
                            >
                                Anterior
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!hasMore}
                                onClick={() => fetchHistory(page + 1)}
                                className="rounded-2xl px-6 h-10 border-slate-200 hover:bg-white font-bold transition-all shadow-sm"
                            >
                                Siguiente
                            </Button>
                        </div>
                    </div>
                )}
            </Card>
        </div>
    );
}
