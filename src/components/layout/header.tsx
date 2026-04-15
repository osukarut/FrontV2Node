"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { useConfigStore } from "@/store/config-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { User, LogOut, LayoutDashboard, Search, Heart, UserCircle, Package, Bell, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CartSheet } from "@/components/checkout/CartSheet";
import { resolveImageUrl } from "@/components/ui/image-uploader";

export function Header() {
  const { user, token, logout, initialize } = useAuthStore();
  const { siteName, logoUrl, fetchConfig } = useConfigStore();
  const { items: wishlistItems } = useWishlistStore();

  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotifMenuOpen, setIsNotifMenuOpen] = useState(false);
  const [isLoadingNotifs, setIsLoadingNotifs] = useState(false);

  useEffect(() => {
    initialize();
    fetchConfig();
  }, [initialize, fetchConfig]);

  // WebSocket y carga inicial de notificaciones (Real-time Experience)
  useEffect(() => {
    if (!token || !user) return;

    // 1. Carga inicial del contador
    const fetchUnread = async () => {
      try {
        const resCount = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/notifications/unread-count`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (resCount.ok) {
          const data = await resCount.json();
          setUnreadCount(data.count);
        }
      } catch (error) { }
    };
    fetchUnread();

    // 2. Conexión WebSocket para actualizaciones en tiempo real
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
    // Reemplazar http con ws y https con wss en la URL del API
    const wsBase = apiUrl.replace(/^http/, "ws");
    const wsUrl = `${wsBase}/api/v1/notifications/ws?token=${token}`;
    const socket = new WebSocket(wsUrl);

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        // Incrementar contador y agregar a la lista local
        setUnreadCount(prev => prev + 1);
        setNotifications(prev => [data, ...prev.filter(n => n.id !== data.id)].slice(0, 8));

        // Sonido sutil o feedback visual aquí si se desea
      } catch (err) {
        console.error("WS error:", err);
      }
    };

    return () => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.close();
      } else if (socket.readyState === WebSocket.CONNECTING) {
        socket.onopen = () => socket.close();
      }
    };
  }, [token, user]);

  // Carga diferida de lista de notificaciones - Estabilizada para evitar bucles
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
    } catch (error) {
      console.error("Error loading notifications:", error);
    } finally {
      setIsLoadingNotifs(false);
    }
  }, [token]);

  useEffect(() => {
    if (isNotifMenuOpen) {
      loadNotifList();
    }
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
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/98 backdrop-blur shadow-sm transition-all">
      <div className="container mx-auto flex h-20 items-center justify-between px-4 lg:px-8">
        <div className="flex items-center gap-4">
          {/* Menu Button (Mobile) */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-md"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          {/* Logo */}
          <Link href="/" className="transition-opacity hover:opacity-90 flex items-center h-full">
            {logoUrl ? (
              <img src={resolveImageUrl(logoUrl) || logoUrl} alt={`Logo ${siteName}`} className="max-h-12 w-auto object-contain" />
            ) : (
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
                {siteName}<span className="text-slate-400 font-light text-1xl sm:text-2xl">.shop</span>
              </div>
            )}
          </Link>
        </div>

        {/* Navegación y Búsqueda */}
        <div className="hidden md:flex flex-1 items-center justify-between ml-10 mr-4">
          <nav className="flex gap-6 font-medium">
            <Link href="/shop" prefetch={false} className="text-sm text-primary font-bold hover:text-primary/80 transition-colors">Tienda</Link>
            <Link href="/categorias/dental" prefetch={false} className="text-sm text-muted-foreground hover:text-primary transition-colors">Dental</Link>
            <Link href="/categorias/medico" prefetch={false} className="text-sm text-muted-foreground hover:text-primary transition-colors">Médico</Link>
            <Link href="/ofertas" prefetch={false} className="text-sm text-muted-foreground hover:text-primary transition-colors">Ofertas</Link>
            <Link href="/nosotros" prefetch={false} className="text-sm text-muted-foreground hover:text-primary transition-colors">Nosotros</Link>
          </nav>

          {/* Barra de Búsqueda Global */}
          <form
            className="relative max-w-sm w-full mx-6"
            onSubmit={(e) => {
              e.preventDefault();
              const val = (e.currentTarget.elements.namedItem('q') as HTMLInputElement).value;
              if (val.trim()) {
                window.location.href = `/shop?q=${encodeURIComponent(val.trim())}`;
              }
            }}
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              name="q"
              type="text"
              placeholder="Buscar productos..."
              className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </form>
        </div>

        {/* Acciones del usuario */}
        <div className="flex items-center gap-1 sm:gap-4">
          <button
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link href="/wishlist" className="relative hidden lg:flex items-center justify-center w-10 h-10 rounded-md border border-primary/20 hover:text-pink-500 hover:bg-pink-50 transition-colors">
            <Heart className="h-5 w-5" />
            {wishlistItems.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-pink-600 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          {/* Notifications Bell */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setIsNotifMenuOpen(!isNotifMenuOpen)}
                className="relative flex items-center justify-center w-10 h-10 rounded-md border border-primary/20 text-slate-600 hover:text-amber-500 hover:bg-amber-50 transition-colors"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotifMenuOpen && (
                <>
                  <div className="fixed inset-0 bg-black/5 z-[100]" onClick={() => setIsNotifMenuOpen(false)} />
                  <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-20 sm:top-full mt-2 sm:w-80 rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 origin-top sm:origin-top-right z-[101] overflow-hidden flex flex-col max-h-[80vh]">
                    <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                      <span className="font-bold text-slate-700 uppercase text-xs tracking-wider">Notificaciones</span>
                      <button onClick={() => setIsNotifMenuOpen(false)} className="sm:hidden p-1 hover:bg-slate-200 rounded-full transition-colors">
                        <X className="h-4 w-4 text-slate-500" />
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {isLoadingNotifs ? (
                        <div className="p-8 text-center text-slate-400 text-xs font-medium">Cargando...</div>
                      ) : notifications.length === 0 ? (
                        <div className="p-4 text-center text-sm text-slate-500">No hay notificaciones recientes</div>
                      ) : (
                        notifications.map(n => (
                          <Link
                            href={n.link || "/admin/notificaciones"}
                            prefetch={false}
                            key={n.id}
                            onClick={() => { !n.is_read && markAsRead(n.id); setIsNotifMenuOpen(false); }}
                            className={`block p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors ${!n.is_read ? 'bg-blue-50/50' : ''}`}
                          >
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center justify-between">
                                <span className={`text-sm font-bold truncate pr-3 ${!n.is_read ? 'text-blue-700' : 'text-slate-700'}`}>{n.title}</span>
                                {!n.is_read && <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></span>}
                              </div>
                              <span className="text-xs text-slate-600 line-clamp-2 mt-1">{n.message}</span>
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                    <Link href="/profile?tab=notifications" prefetch={false} onClick={() => setIsNotifMenuOpen(false)} className="p-3 text-center text-xs font-bold text-primary bg-slate-50 hover:bg-slate-100 transition-colors border-t border-slate-100">
                      Ver todas las notificaciones
                    </Link>
                  </div>
                </>
              )}
            </div>
          )}

          <CartSheet />

          {user ? (
            <div className="relative">
              <Button
                variant="outline"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className={`flex items-center gap-2 border-primary/20 hover:bg-primary/5 hover:text-primary h-10 rounded-md ${isUserMenuOpen ? 'bg-primary/5 text-primary border-primary/40' : ''}`}
              >
                <User className="h-5 w-5 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline-block max-w-[80px] truncate font-bold">{user.full_name.split(' ')[0]}</span>
              </Button>

              {isUserMenuOpen && (
                <>
                  <div className="fixed inset-0 bg-black/5 z-[100]" onClick={() => setIsUserMenuOpen(false)} />
                  <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-20 sm:top-full mt-2 sm:w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl animate-in fade-in zoom-in-95 duration-200 origin-top sm:origin-top-right z-[101]">
                    <div className="px-3 py-2 text-sm text-slate-500 border-b border-slate-100 mb-2 truncate">
                      {user.email}
                    </div>
                    <Link href="/profile" prefetch={false} onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-50 text-slate-700 transition">
                      <UserCircle className="h-4 w-4 text-primary" />
                      Mi Perfil
                    </Link>
                    <Link href="/profile?tab=orders" prefetch={false} onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-50 text-slate-700 transition">
                      <Package className="h-4 w-4 text-emerald-500" />
                      Mis Pedidos
                    </Link>
                    {(user.role === 'admin' || user.role === 'webmaster') && (
                      <Link href="/admin" prefetch={false} onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-50 text-slate-700 transition">
                        <LayoutDashboard className="h-4 w-4 text-blue-500" />
                        Panel Admin
                      </Link>
                    )}
                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button
                        onClick={() => {
                          useWishlistStore.getState().clearLocal();
                          logout();
                          setIsUserMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium hover:bg-red-50 text-red-600 transition"
                      >
                        <LogOut className="h-4 w-4" />
                        Cerrar Sesión
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex gap-2">
              <Button asChild variant="ghost" className="hidden sm:inline-flex hover:text-primary">
                <Link href="/login">Ingresar</Link>
              </Button>
              <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-100 font-bold px-6 h-10 rounded-xl transition-all active:scale-95">
                <Link href="/register">Crear cuenta</Link>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Search Bar (Toggleable) */}
      {isSearchOpen && (
        <div className="md:hidden px-4 pb-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <form
            className="relative w-full"
            onSubmit={(e) => {
              e.preventDefault();
              const val = (e.currentTarget.elements.namedItem('q-mobile') as HTMLInputElement).value;
              if (val.trim()) {
                window.location.href = `/shop?q=${encodeURIComponent(val.trim())}`;
              }
            }}
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              name="q-mobile"
              type="text"
              autoFocus
              placeholder="¿Qué estás buscando?"
              className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </form>
        </div>
      )}

      {/* Mobile Navigation Menu Drawer */}
      <div className={`
        md:hidden fixed inset-0 top-[79px] bg-slate-900/60 transition-opacity duration-300 z-40
        ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}
      `} onClick={() => setIsMobileMenuOpen(false)}>
        <nav
          className={`h-full w-[300px] bg-white shadow-[25px_0_50px_-12px_rgba(0,0,0,0.5)] transform transition-transform duration-300 ease-out flex flex-col p-6 space-y-4 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b pb-4 mb-2">
            <span className="text-xl font-black text-primary tracking-tight">{siteName}</span>
            <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-600">
              <X className="h-5 w-5" />
            </button>
          </div>
          <Link href="/shop" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-bold text-slate-900 hover:text-primary transition-colors">Tienda</Link>
          <Link href="/categorias/dental" onClick={() => setIsMobileMenuOpen(false)} className="text-md font-bold text-slate-800 hover:text-primary transition-colors pl-2">Dental</Link>
          <Link href="/categorias/medico" onClick={() => setIsMobileMenuOpen(false)} className="text-md font-bold text-slate-800 hover:text-primary transition-colors pl-2">Médico</Link>
          <Link href="/ofertas" onClick={() => setIsMobileMenuOpen(false)} className="text-md font-bold text-orange-600 hover:text-orange-700 transition-colors pl-2">Ofertas 🔥</Link>
          <Link href="/nosotros" onClick={() => setIsMobileMenuOpen(false)} className="text-md font-bold text-slate-800 hover:text-primary transition-colors pl-2">Nosotros</Link>
          <div className="pt-6 border-t flex flex-col gap-4 mt-auto">
            <Link href="/wishlist" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 text-md font-bold text-slate-800 hover:text-pink-600 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-pink-50 flex items-center justify-center relative">
                <Heart className="h-4 w-4 text-pink-500" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-pink-600 border-2 border-white"></span>
                )}
              </div>
              Mis Favoritos
              {wishlistItems.length > 0 && (
                <span className="ml-auto bg-pink-100 text-pink-600 px-2 py-0.5 rounded-full text-xs font-black">
                  {wishlistItems.length}
                </span>
              )}
            </Link>
            {user && (
              <Link href="/profile?tab=notifications" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 text-md font-bold text-slate-800 hover:text-amber-600 transition-colors relative">
                <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                  <Bell className="h-4 w-4 text-amber-500" />
                </div>
                Notificaciones
                {unreadCount > 0 && <span className="absolute left-6 top-0 w-3 h-3 rounded-full bg-red-500 border-2 border-white"></span>}
              </Link>
            )}
            {!user ? (
              <div className="flex flex-col gap-2 pt-4">
                <Button asChild variant="outline" className="w-full justify-start h-12 rounded-xl text-slate-900 font-bold border-slate-200">
                  <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>Ingresar</Link>
                </Button>
                <Button asChild className="w-full justify-start h-12 rounded-xl bg-primary text-white font-bold shadow-lg shadow-primary/20">
                  <Link href="/register" onClick={() => setIsMobileMenuOpen(false)}>Crear cuenta</Link>
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                onClick={() => { logout(); setIsMobileMenuOpen(false); }}
                className="w-full justify-start h-12 rounded-xl text-red-600 font-bold border-red-100 hover:bg-red-50"
              >
                <LogOut className="mr-3 h-4 w-4" />
                Cerrar Sesión
              </Button>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
