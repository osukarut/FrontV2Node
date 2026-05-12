'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ShoppingBag, Heart, Search, Menu, User, Sparkles, Bell, X, LogOut, LayoutDashboard, UserCircle, Package } from 'lucide-react';
import { CartSheet } from '@/components/checkout/CartSheet';
import { useAuthStore } from '@/store/auth-store';
import { useConfigStore } from '@/store/config-store';
import { useWishlistStore } from "@/store/wishlist-store";

export function HeaderAthena() {
    const { user, token, logout, initialize, hasPermission } = useAuthStore();
    const { siteName, fetchConfig } = useConfigStore();
    const { items: wishlistItems } = useWishlistStore();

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

    // Polling ligero (Solo conteo)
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
        <header className="w-full bg-white border-b border-pink-50 sticky top-0 z-50">
            <div className="container mx-auto px-6 h-20 flex items-center justify-between">
                <button className="lg:hidden p-2"><Menu className="h-6 w-6 text-slate-900" /></button>

                {/* Logo Centralizado (Estilo Fashion) */}
                <div className="hidden lg:flex items-center gap-8 flex-1">
                    <nav className="flex items-center gap-6">
                        <Link href="/shop" className="text-xs font-bold uppercase tracking-[0.2em] text-slate-900 hover:text-pink-600 transition-colors">New In</Link>
                        <Link href="/shop" className="text-xs font-bold uppercase tracking-[0.2em] text-slate-900 hover:text-pink-600 transition-colors">Clothing</Link>
                        <Link href="/shop" className="text-xs font-bold uppercase tracking-[0.2em] text-slate-900 hover:text-pink-600 transition-colors">Sale</Link>
                    </nav>
                </div>

                <Link href="/" className="flex-shrink-0 text-3xl font-serif italic tracking-tighter text-slate-900 mx-auto lg:mx-0">
                    {siteName}
                </Link>

                <div className="flex items-center justify-end gap-5 flex-1">
                    {/* Search Athena Style */}
                    <div className="hidden md:flex items-center border-b border-slate-200 pb-1">
                        <Search className="h-4 w-4 text-slate-400 mr-2" />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="bg-transparent border-none text-xs font-bold uppercase tracking-widest focus:ring-0 w-24 focus:w-40 transition-all placeholder:text-slate-300"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    window.location.href = `/shop?q=${encodeURIComponent(e.currentTarget.value)}`;
                                }
                            }}
                        />
                    </div>

                    <Link href="/wishlist" className="hidden sm:block text-slate-900 hover:text-pink-600 transition-colors relative">
                        <Heart className="h-5 w-5" />
                        {wishlistItems.length > 0 && (
                            <span className="absolute -top-1 -right-1 w-2 h-2 bg-pink-500 rounded-full" />
                        )}
                    </Link>

                    {/* Notifications Athena */}
                    {user && hasNotifications && (
                        <div className="relative">
                            <button onClick={() => setIsNotifMenuOpen(!isNotifMenuOpen)} className="text-slate-900 hover:text-pink-600 transition-colors relative">
                                <Bell className="h-5 w-5" />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-pink-600 text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>
                            {isNotifMenuOpen && (
                                <>
                                    <div className="fixed inset-0 z-[100]" onClick={() => setIsNotifMenuOpen(false)} />
                                    <div className="absolute right-0 mt-4 w-80 bg-white border border-pink-50 shadow-2xl z-[101] animate-in fade-in slide-in-from-top-2">
                                        <div className="p-4 border-b border-pink-50 bg-pink-50/30">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Notifications</span>
                                        </div>
                                        <div className="max-h-64 overflow-y-auto">
                                            {isLoadingNotifs ? (
                                                <div className="p-10 text-center text-[10px] font-black uppercase text-slate-300 italic">Synchronizing...</div>
                                            ) : notifications.length === 0 ? (
                                                <div className="p-6 text-center text-xs text-slate-400">Empty Inbox</div>
                                            ) : (
                                                notifications.map(n => (
                                                    <Link
                                                        href={n.link || "/profile?tab=notifications"}
                                                        key={n.id}
                                                        onClick={() => { !n.is_read && markAsRead(n.id); setIsNotifMenuOpen(false); }}
                                                        className={`block p-4 border-b border-pink-50 hover:bg-pink-50/50 transition-colors ${!n.is_read ? 'bg-pink-50/20' : ''}`}
                                                    >
                                                        <p className={`text-xs font-bold ${!n.is_read ? 'text-pink-600' : 'text-slate-900'}`}>{n.title}</p>
                                                        <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">{n.message}</p>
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
                            <button onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} className="text-slate-900 border-b-2 border-slate-900 pb-0.5 text-xs font-black uppercase tracking-widest">
                                {user.full_name.split(' ')[0]}
                            </button>
                            {isUserMenuOpen && (
                                <>
                                    <div className="fixed inset-0 z-[100]" onClick={() => setIsUserMenuOpen(false)} />
                                    <div className="absolute right-0 mt-4 w-48 bg-white border border-pink-50 shadow-2xl z-[101] p-2">
                                        <Link href="/profile" className="flex items-center gap-3 p-3 text-[10px] font-black uppercase tracking-widest hover:bg-pink-50 transition-colors">
                                            <UserCircle className="h-4 w-4" /> Account
                                        </Link>
                                        <Link href="/profile?tab=orders" className="flex items-center gap-3 p-3 text-[10px] font-black uppercase tracking-widest hover:bg-pink-50 transition-colors">
                                            <Package className="h-4 w-4" /> Orders
                                        </Link>
                                        {hasPermission('dashboard:view') && (
                                            <Link href="/admin" className="flex items-center gap-3 p-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-colors">
                                                <LayoutDashboard className="h-4 w-4 text-emerald-400" /> Admin
                                            </Link>
                                        )}
                                        <div className="border-t border-pink-50 my-2" />
                                        <button onClick={() => { logout(); setIsUserMenuOpen(false); }} className="flex items-center gap-3 w-full p-3 text-[10px] font-black uppercase tracking-widest text-red-600 hover:bg-red-50 transition-colors">
                                            <LogOut className="h-4 w-4" /> Logout
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <Link href="/login" className="text-xs font-black uppercase tracking-widest text-slate-900 border-b-2 border-slate-900 pb-0.5">Sign In</Link>
                    )}
                </div>
            </div>

            {/* Promo Banner - Estilo Moda */}
            <div className="bg-slate-900 text-white py-2 overflow-hidden relative">
                <div className="flex items-center justify-center gap-10 whitespace-nowrap animate-marquee">
                    <span className="text-[9px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                        Free Shipping on orders over $150 <Sparkles className="h-3 w-3 fill-pink-400 text-pink-400" />
                    </span>
                    <span className="text-[9px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                        Check our new Summer Collection <Sparkles className="h-3 w-3 fill-pink-400 text-pink-400" />
                    </span>
                </div>
            </div>
        </header>
    );
}
