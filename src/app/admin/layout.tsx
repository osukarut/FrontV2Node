'use client';

import { useAuthStore } from '@/store/auth-store';
import { useConfigStore } from '@/store/config-store';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Bell, Menu, X, Package, LogOut, UserCircle, LayoutDashboard, Search, ShoppingCart, Truck, Mail, Settings, MessageSquare, Star, Image, Layout, Palette, ShieldCheck, CreditCard } from "lucide-react";
import { Button } from '@/components/ui/button';
import { Badge } from "@/components/ui/badge";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { user, token, initialize } = useAuthStore();
    const { siteName, logoUrl, fetchConfig } = useConfigStore();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [unreadCount, setUnreadCount] = useState<number>(0);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isLoadingNotifs, setIsLoadingNotifs] = useState(false);

    // 1. Optimización de Hidratación y Configuración Inicial
    useEffect(() => {
        const load = async () => {
            await initialize(); // de auth-store
            await useAuthStore.getState().syncUser(); // <--- REFRESH PERMISOS REAL-TIME
            await fetchConfig(); // de config-store
            setMounted(true);
        };
        load();
    }, [initialize, fetchConfig]);

    // 2. Notificaciones: Ya está cubierto por el WebSocket en el Header global,
    // pero si queremos independencia en el Admin, podemos usar un listener directo o
    // simplemente un fetch inicial y confiar en el estado global.
    // Por ahora limpiaremos el Polling agresivo y usaremos guards.
    const fetchUnread = useCallback(async () => {
        if (!token || !user) return;
        try {
            const resCount = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/notifications/unread-count`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (resCount.ok) {
                const data = await resCount.json();
                setUnreadCount(data.count ?? 0);
            }
        } catch (error) {
            console.warn("Error silenciado en fetchUnread admin");
        }
    }, [token, user]);

    useEffect(() => {
        if (mounted && token) {
            fetchUnread();
        }
    }, [mounted, token, fetchUnread]);

    // 3. Carga diferida del contenido de notificaciones (Solo cuando se abre el menú)
    const loadNotifList = useCallback(async () => {
        if (!token) return;
        setIsLoadingNotifs(true);
        try {
            const resList = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/notifications/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (resList.ok) {
                const list = await resList.json();
                setNotifications(Array.isArray(list) ? list.slice(0, 20) : []);
            }
        } catch (error) {
            console.error("Error loading admin notifications:", error);
            setNotifications([]); 
        } finally {
            setIsLoadingNotifs(false);
        }
    }, [token]);

    useEffect(() => {
        if (isNotifOpen) {
            loadNotifList();
        }
    }, [isNotifOpen, loadNotifList]);

    const markAsRead = useCallback(async (id: number) => {
        if (!token) return;
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/notifications/${id}/read`, {
                method: "PUT",
                headers: { "Authorization": `Bearer ${token}` }
            });
            setUnreadCount(prev => Math.max(0, prev - 1));
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
        } catch (e) { }
    }, [token]);

    const getRoleLink = useCallback((n: any) => {
        if (user?.role === 'repartidor') {
            const match = n.message?.match(/#(\d+)/);
            if (match) return `/admin/envios?open_order=${match[1]}`;
            return '/admin/envios';
        }
        if (n.link && typeof n.link === 'string' && n.link.startsWith('/')) {
            return n.link;
        }
        return "/admin/notificaciones";
    }, [user?.role]);

    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';

    // Mapa de rutas a permisos requeridos
    const routePermissions: Record<string, string> = {
        '/admin/productos': 'products:view',
        '/admin/categorias': 'categories:view',
        '/admin/pedidos': 'orders:view',
        '/admin/envios': 'shipping:view',
        '/admin/usuarios': 'users:view',
        '/admin/resenas': 'reviews:view',
        '/admin/calificaciones': 'reviews:view',
        '/admin/permissions': 'permissions:manage',
        '/admin/identidad': 'config:site',
        '/admin/footer': 'social:manage',
        '/admin/carrusel': 'config:banners',
        '/admin/diseno-home': 'config:home',
        '/admin/pagos': 'config:payments',
        '/admin/credenciales': 'config:smtp',
        '/admin/widgets': 'config:widgets',
        '/admin/theme': 'config:theme',
        '/admin/email-templates': 'email_templates:manage',
        '/admin/notifications-control': 'notifications:manage',
        '/admin/bulk-upload': 'bulk_upload:execute',
        '/admin/notificaciones': 'dashboard:view',
        '/admin': 'dashboard:view'
    };

    useEffect(() => {
        if (mounted) {
            if (!user) {
                router.push('/login');
                return;
            }

            // 1. Verificación básica: ¿Es staff?
            const isStaff = ['admin', 'webmaster', 'repartidor', 'empleado'].includes(user.role);
            if (!isStaff) {
                router.push('/');
                return;
            }

            // 2. Verificación dinámica de ruta
            const auth = useAuthStore.getState();
            
            // Si estamos en el root de admin y NO tenemos dashboard, buscar a dónde redirigir
            if (pathname === '/admin' && !auth.hasPermission('dashboard:view')) {
                const firstAllowed = Object.entries(routePermissions).find(([route, perm]) => 
                    route !== '/admin' && auth.hasPermission(perm)
                );
                if (firstAllowed) {
                    router.push(firstAllowed[0]);
                    return;
                }
            }

            const requiredPermission = Object.entries(routePermissions).find(([route]) => 
                pathname === route || (route !== '/admin' && pathname.startsWith(route))
            )?.[1];

            if (requiredPermission && !auth.hasPermission(requiredPermission)) {
                console.warn(`Acceso denegado a ${pathname}. Falta permiso: ${requiredPermission}`);
                
                // Si llegamos aquí y es el dashboard (/admin exacto), quizás no tiene dashboard:view
                // pero sí tiene otros. Redirigimos al primero.
                const firstAllowed = Object.entries(routePermissions).find(([_, perm]) => auth.hasPermission(perm));
                if (firstAllowed) {
                    router.push(firstAllowed[0]);
                } else {
                    router.push('/'); // Si no tiene NADA, sacarlo
                }
            }
        }
    }, [user, mounted, router, pathname]);

    if (!mounted || !user || !['admin', 'webmaster', 'repartidor', 'empleado'].includes(user.role)) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-50">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="mt-4 text-slate-500 font-medium">Verificando credenciales...</p>
                </div>
            </div>
        );
    }


    return (
        <div className="min-h-screen bg-slate-50 flex overflow-hidden relative">
            {/* Sidebar / Menú Lateral (Desktop) */}
            <aside className="fixed inset-y-0 left-0 z-50 w-64 glass-dark text-white flex-col transform transition-transform duration-300 ease-in-out hidden lg:flex lg:relative lg:translate-x-0 shadow-2xl shadow-blue-900/20">
                <div className="p-8 border-b border-white/5">
                    {logoUrl ? (
                        <div className="flex flex-col gap-4">
                            <div className="w-16 h-16 bg-white rounded-2xl p-2 shadow-lg shadow-blue-500/20 flex items-center justify-center">
                                <img src={logoUrl} alt={`${siteName} Admin`} className="max-h-full w-auto object-contain" />
                            </div>
                            <span className="font-black text-white text-xl tracking-tighter uppercase italic">Control <span className="text-blue-400">Hub</span></span>
                        </div>
                    ) : (
                        <h2 className="text-2xl font-bold tracking-tight">{siteName} <span className="font-light text-blue-400">Admin</span></h2>
                    )}
                </div>

                <nav className="flex-1 px-4 py-8 space-y-1.5 overflow-y-auto custom-scrollbar">
                    {/* Sección General */}
                    {[
                        { href: "/admin", perm: "dashboard:view", label: "Dashboard", icon: LayoutDashboard },
                        { href: "/admin/productos", perm: "products:view", label: "Productos", icon: Package },
                        { href: "/admin/categorias", perm: "categories:view", label: "Categorías", icon: Search },
                        { href: "/admin/pedidos", perm: "orders:view", label: "Pedidos", icon: ShoppingCart },
                        { href: "/admin/envios", perm: "shipping:view", label: "Logística", icon: Truck },
                        { href: "/admin/notificaciones", perm: "dashboard:view", label: "Notificaciones", icon: Bell },
                        { href: "/admin/resenas", perm: "reviews:view", label: "Reseñas / Rating", icon: MessageSquare },
                        { href: "/admin/bulk-upload", perm: "bulk_upload:execute", label: "Carga Masiva", icon: Package },
                        { href: "/admin/usuarios", perm: "users:view", label: "Usuarios", icon: UserCircle },
                    ].map((item) => (
                        (user?.role === 'webmaster' || useAuthStore.getState().hasPermission(item.perm)) && (
                            <Link 
                                key={item.href}
                                href={item.href} 
                                prefetch={false} 
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${pathname === item.href ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]' : 'hover:bg-white/5 text-slate-200 hover:text-white'}`}
                            >
                                <item.icon className={`h-5 w-5 ${pathname === item.href ? 'text-white' : 'group-hover:text-primary transition-colors'}`} />
                                <span className="font-bold text-sm tracking-tight">{item.label}</span>
                            </Link>
                        )
                    ))}

                    <div className="pt-6 pb-2 px-4 flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">Webmaster API</span>
                        <ShieldCheck className="h-3 w-3 text-blue-400" />
                    </div>

                    {[
                        { href: "/admin/identidad", perm: "config:site", label: "SEO & Identidad", icon: Layout },
                        { href: "/admin/diseno-home", perm: "config:home", label: "Diseño Home", icon: LayoutDashboard },
                        { href: "/admin/carrusel", perm: "config:banners", label: "Banners / Carrusel", icon: Image },
                        { href: "/admin/footer", perm: "social:manage", label: "Footer / Redes", icon: Layout },
                        { href: "/admin/pagos", perm: "config:payments", label: "Métodos de Pago", icon: CreditCard },
                        { href: "/admin/credenciales", perm: "config:smtp", label: "Config SMTP", icon: Mail },
                        { href: "/admin/email-templates", perm: "email_templates:manage", label: "Plantillas Email", icon: Layout },
                        { href: "/admin/notifications-control", perm: "notifications:manage", label: "Config. Notif.", icon: Bell },
                        { href: "/admin/widgets", perm: "config:widgets", label: "Widgets", icon: Settings },
                        { href: "/admin/theme", perm: "config:theme", label: "Tema Visual", icon: Palette },
                        { href: "/admin/permissions", perm: "permissions:manage", label: "Gestión Permisos", icon: ShieldCheck },
                    ].map((item) => (
                        (user?.role === 'webmaster' || useAuthStore.getState().hasPermission(item.perm)) && (
                            <Link 
                                key={item.href}
                                href={item.href} 
                                prefetch={false} 
                                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg transition-all text-xs font-bold ${pathname === item.href ? 'text-blue-400 bg-blue-400/10' : 'text-slate-200 hover:text-white hover:bg-white/5'}`}
                            >
                                <item.icon className={`h-3.5 w-3.5 ${pathname === item.href ? 'text-blue-400' : 'text-slate-500'}`} />
                                {item.label}
                            </Link>
                        )
                    ))}
                </nav>

                <div className="p-6 border-t border-white/5 space-y-4">
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-blue-400 flex items-center justify-center font-black text-white shadow-lg">
                            {user?.full_name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-black truncate text-white">{user?.full_name}</p>
                            <p className="text-[9px] text-slate-500 uppercase tracking-widest">{user?.role}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => { useAuthStore.getState().logout(); router.push('/login'); }}
                        className="flex w-full items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest text-red-400 hover:bg-red-500/10 border border-red-500/10 transition-all hover:border-red-500/30"
                    >
                        <LogOut className="h-3 w-3" />
                        Terminar Sesión
                    </button>
                </div>
            </aside>

            {/* Mobile Navigation Drawer - Mejorado */}
            <div className={`lg:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[1000] transition-opacity duration-500 ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`} onClick={() => setIsMobileMenuOpen(false)}>
                <div 
                    className={`absolute inset-y-0 left-0 w-[85%] max-w-sm bg-slate-950 shadow-2xl transform transition-transform duration-500 ease-out flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
                    onClick={e => e.stopPropagation()}
                >
                    <div className="p-6 border-b border-white/5 flex items-center justify-between">
                        <span className="font-black text-white italic">BIOSÄNI <span className="text-blue-400">HUB</span></span>
                        <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-white/5 rounded-full text-white hover:bg-white/10"><X className="h-6 w-6" /></button>
                    </div>
                    <nav className="flex-1 p-6 space-y-2 overflow-y-auto">
                        <Link href="/admin" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 text-white font-bold">
                            <LayoutDashboard className="h-5 w-5 text-primary" /> Inicio
                        </Link>
                        {/* Simplificado para móvil */}
                        <Link href="/admin/productos" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-2xl hover:bg-white/5 text-slate-300 font-bold">
                            <Package className="h-5 w-5" /> Productos
                        </Link>
                        <Link href="/admin/pedidos" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-2xl hover:bg-white/5 text-slate-300 font-bold">
                            <ShoppingCart className="h-5 w-5" /> Pedidos
                        </Link>
                        <Link href="/admin/envios" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-2xl hover:bg-white/5 text-slate-300 font-bold">
                            <Truck className="h-5 w-5" /> Logística
                        </Link>
                    </nav>
                    <div className="p-6 border-t border-white/5">
                        <Button 
                            onClick={() => { useAuthStore.getState().logout(); router.push('/login'); }}
                            className="w-full h-14 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-red-900/40"
                        >
                            Log Out
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden w-full relative">
                <header className="h-20 glass border-b border-slate-200 flex items-center justify-between px-4 lg:px-10 flex-shrink-0 z-10 shadow-sm">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-md"><Menu className="h-6 w-6" /></button>
                        {logoUrl && (
                            <img src={logoUrl} alt={siteName} className="h-8 w-auto hidden sm:block object-contain" />
                        )}
                        <h1 className="text-lg font-bold text-slate-800">Dashboard</h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <button
                                onClick={(e) => { e.preventDefault(); setIsNotifOpen(!isNotifOpen); }}
                                className={`relative w-10 h-10 flex items-center justify-center rounded-md transition-colors ${isNotifOpen ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-600'}`}
                            >
                                <Bell className="h-5 w-5" />
                                {unreadCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] px-1 rounded-full font-bold">{unreadCount}</span>}
                            </button>
                            {isNotifOpen && (
                                <>
                                    <div className="fixed inset-0 bg-black/5 z-[100]" onClick={() => setIsNotifOpen(false)} />
                                    <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-20 sm:top-full mt-2 sm:w-80 bg-white border rounded-2xl shadow-2xl z-[101] overflow-hidden flex flex-col max-h-[80vh]">
                                        <div className="p-4 bg-slate-50 border-b flex items-center justify-between">
                                            <span className="font-bold text-sm uppercase">Notificaciones</span>
                                            <button onClick={() => setIsNotifOpen(false)} className="p-1"><X className="h-4 w-4" /></button>
                                        </div>
                                        <div className="overflow-y-auto p-2">
                                            {isLoadingNotifs ? (
                                                <div className="p-8 text-center text-slate-400 text-xs">Cargando...</div>
                                            ) : notifications.length === 0 ? (
                                                <div className="p-8 text-center text-slate-400 text-sm">No hay notificaciones</div>
                                            ) : (
                                                notifications.map(n => (
                                                    <Link
                                                        href={getRoleLink(n)}
                                                        prefetch={false}
                                                        key={n.id}
                                                        onClick={() => { !n.is_read && markAsRead(n.id); setIsNotifOpen(false); }}
                                                        className={`block p-4 rounded-xl mb-1 hover:bg-slate-50 transition-colors ${!n.is_read ? 'bg-blue-50' : ''}`}
                                                    >
                                                        <p className="text-sm font-bold text-slate-800">{n.title}</p>
                                                        <p className="text-xs text-slate-600 line-clamp-2">{n.message}</p>
                                                    </Link>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                        <Link href="/" className="hidden sm:flex text-sm font-bold bg-slate-100 px-4 py-2 rounded-lg">Tienda</Link>
                    </div>
                </header>
                <div className="flex-1 overflow-auto p-4 lg:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
