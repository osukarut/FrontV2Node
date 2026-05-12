'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Cpu, Zap, Search, LayoutDashboard, User, ShieldCheck, Bell, LogOut, Package, UserCircle, X, Activity, Terminal } from 'lucide-react';
import { CartSheet } from '@/components/checkout/CartSheet';
import { useAuthStore } from '@/store/auth-store';
import { useConfigStore } from '@/store/config-store';

export function HeaderVektor() {
    const { user, token, logout, initialize, hasPermission } = useAuthStore();

    const { siteName, fetchConfig } = useConfigStore();

    const [isNotifMenuOpen, setIsNotifMenuOpen] = useState(false);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [unreadCount, setUnreadCount] = useState<number>(0);
    const [isLoadingNotifs, setIsLoadingNotifs] = useState(false);
    const [hasNotifications, setHasNotifications] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    useEffect(() => {
        initialize();
        fetchConfig();
    }, [initialize, fetchConfig]);

    useEffect(() => {
        if (!token || !user) return;
        const fetchUnread = async () => {
            try {
                const resCount = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/notifications/unread-count`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (resCount.ok) {
                    const data = await resCount.json();
                    setUnreadCount(data.count);
                    setHasNotifications(data.has_notifications);
                }
            } catch (error) { }
        };
        fetchUnread();
        const interval = setInterval(fetchUnread, 60000);
        return () => clearInterval(interval);
    }, [token, user]);

    const loadNotifList = useCallback(async () => {
        if (!token) return;
        setIsLoadingNotifs(true);
        try {
            const resList = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/notifications/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (resList.ok) {
                const list = await resList.json();
                setNotifications(list.slice(0, 8));
            }
        } catch (error) { } finally {
            setIsLoadingNotifs(false);
        }
    }, [token]);

    useEffect(() => {
        if (isNotifMenuOpen) loadNotifList();
    }, [isNotifMenuOpen, loadNotifList]);

    const markAsRead = async (id: number) => {
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/notifications/${id}/read`, {
                method: "PUT",
                headers: { "Authorization": `Bearer ${token}` }
            });
            setUnreadCount(prev => Math.max(0, prev - 1));
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
        } catch (e) { }
    };

    return (
        <header className="w-full bg-[#0a0a0c] border-b border-blue-900/30 sticky top-0 z-50">
            <div className="container mx-auto px-6 h-20 flex items-center justify-between">
                {/* Logo Estilo Tech */}
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-400 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
                        <Cpu className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-xl font-black tracking-tight text-white uppercase italic">
                        {siteName}<span className="text-blue-500">.vkr</span>
                    </span>
                </Link>

                {/* Navegación Futurista */}
                <nav className="hidden lg:flex items-center gap-12 bg-white/5 px-8 py-3 rounded-2xl border border-white/10 backdrop-blur-md">
                    {['Hardware', 'Gaming', 'AI Core', 'Mobile'].map(item => (
                        <Link
                            key={item}
                            href="/shop"
                            className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-blue-400 transition-all flex items-center gap-2"
                        >
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            {item}
                        </Link>
                    ))}
                </nav>

                {/* Acciones Tech */}
                <div className="flex items-center gap-6">
                    {/* Search Vektor Style */}
                    <div className="hidden md:flex items-center bg-white/5 border border-white/10 rounded-xl px-4 py-2 group focus-within:border-blue-500/50 transition-all">
                        <Search className="h-4 w-4 text-slate-500 group-focus-within:text-blue-400" />
                        <input
                            type="text"
                            placeholder="System_Search..."
                            className="bg-transparent border-none text-[10px] font-mono uppercase text-blue-100 placeholder:text-slate-600 focus:ring-0 w-32"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    window.location.href = `/shop?q=${encodeURIComponent(e.currentTarget.value)}`;
                                }
                            }}
                        />
                    </div>

                    <div className="hidden xl:flex items-center gap-4 px-4 py-2 bg-blue-500/10 rounded-full border border-blue-500/20">
                        <Zap className="h-4 w-4 text-blue-500 fill-blue-500" />
                        <span className="text-[10px] font-black text-blue-400 uppercase tracking-tighter">Status_OK</span>
                    </div>

                    {/* Notifications Vektor */}
                    {user && hasNotifications && (
                        <div className="relative">
                            <button onClick={() => setIsNotifMenuOpen(!isNotifMenuOpen)} className="text-slate-400 hover:text-blue-400 transition-colors relative p-2 bg-white/5 rounded-lg border border-white/10">
                                <Bell className="h-5 w-5" />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-[#0a0a0c]">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>
                            {isNotifMenuOpen && (
                                <>
                                    <div className="fixed inset-0 z-[100]" onClick={() => setIsNotifMenuOpen(false)} />
                                    <div className="absolute right-0 mt-4 w-80 bg-[#0f0f12] border border-blue-900/40 shadow-[0_0_50px_rgba(37,99,235,0.2)] z-[101] animate-in fade-in zoom-in-95">
                                        <div className="p-4 border-b border-blue-900/40 bg-blue-900/10 flex items-center justify-between">
                                            <span className="text-[9px] font-black uppercase tracking-[0.3em] text-blue-400 flex items-center gap-2">
                                                <Terminal className="h-3 w-3" /> System_Logs
                                            </span>
                                            <Activity className="h-3 w-3 text-blue-500 animate-pulse" />
                                        </div>
                                        <div className="max-h-80 overflow-y-auto overflow-x-hidden p-2 space-y-1">
                                            {isLoadingNotifs ? (
                                                <div className="p-10 text-center font-mono text-[10px] text-blue-900 uppercase">Fetching_Data...</div>
                                            ) : notifications.length === 0 ? (
                                                <div className="p-6 text-center font-mono text-xs text-slate-700">No_Logs_Found</div>
                                            ) : (
                                                notifications.map(n => (
                                                    <Link
                                                        href={n.link || "/profile?tab=notifications"}
                                                        key={n.id}
                                                        onClick={() => { !n.is_read && markAsRead(n.id); setIsNotifMenuOpen(false); }}
                                                        className={`block p-3 border border-transparent hover:border-blue-500/30 hover:bg-blue-500/5 transition-all ${!n.is_read ? 'bg-blue-500/10' : ''}`}
                                                    >
                                                        <div className="flex items-start gap-3">
                                                            <div className={`mt-1 h-1.5 w-1.5 rounded-full ${!n.is_read ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]' : 'bg-slate-700'}`} />
                                                            <div>
                                                                <p className={`text-[11px] font-black uppercase tracking-tight ${!n.is_read ? 'text-blue-400' : 'text-slate-400'}`}>{n.title}</p>
                                                                <p className="text-[10px] text-slate-600 mt-0.5 line-clamp-1 font-mono tracking-tighter italic">{n.message}</p>
                                                            </div>
                                                        </div>
                                                    </Link>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    <CartSheet />

                    {user ? (
                        <div className="relative">
                            <button
                                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                className="flex items-center gap-3 p-2 bg-blue-600/10 border border-blue-600/20 rounded-lg hover:bg-blue-600 hover:text-white transition-all group"
                            >
                                <User className="h-5 w-5 text-blue-400 group-hover:text-white" />
                                <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">
                                    {user.full_name.split(' ')[0]}
                                </span>
                            </button>
                            {isUserMenuOpen && (
                                <>
                                    <div className="fixed inset-0 z-[100]" onClick={() => setIsUserMenuOpen(false)} />
                                    <div className="absolute right-0 mt-4 w-56 bg-[#0f0f12] border border-blue-900/40 shadow-2xl z-[101] p-2 rounded-xl">
                                        <Link href="/profile" className="flex items-center gap-3 p-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                                            <UserCircle className="h-4 w-4 text-blue-500" /> Profile_Core
                                        </Link>
                                        <Link href="/profile?tab=orders" className="flex items-center gap-3 p-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                                            <Package className="h-4 w-4 text-cyan-400" /> Orders_Hist
                                        </Link>
                                        {hasPermission('dashboard:view') && (
                                            <Link href="/admin" className="flex items-center gap-3 p-3 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 hover:bg-emerald-500/10 transition-all border-t border-white/5 mt-2">
                                                <LayoutDashboard className="h-4 w-4" /> Root_Terminal
                                            </Link>
                                        )}
                                        <div className="border-t border-white/5 my-2" />
                                        <button onClick={() => { logout(); setIsUserMenuOpen(false); }} className="flex items-center gap-3 w-full p-3 text-[10px] font-black uppercase tracking-[0.2em] text-red-500 hover:bg-red-500/10 transition-all">
                                            <LogOut className="h-4 w-4" /> Shutdown_Session
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-widest rounded-xl px-6 shadow-lg shadow-blue-600/20">
                            <Link href="/login">Auth_Sys</Link>
                        </Button>
                    )}
                </div>
            </div>
        </header>
    );
}
