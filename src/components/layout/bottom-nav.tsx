"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Grid, ShoppingCart, User, X, Heart, Bell } from 'lucide-react';
import { useCart } from '@/context/cart-context';
import { useAuthStore } from '@/store/auth-store';
import { useConfigStore } from '@/store/config-store';

export function BottomNav() {
    const pathname = usePathname();
    const { items: cartItems } = useCart();
    const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    const { user } = useAuthStore();
    const { siteName } = useConfigStore();

    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // No mostrar en admin
    if (pathname?.startsWith('/admin')) return null;

    return (
        <>
            {/* Espaciador para evitar que el contenido quede detrás de la barra */}
            <div className="h-16 md:hidden w-full shrink-0" />

            {/* Bottom Navigation Bar */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 z-50 flex items-center justify-around pb-safe">
                <Link href="/" className="flex flex-col items-center justify-center w-full h-full text-slate-500 hover:text-primary transition-colors">
                    <Home className={`h-6 w-6 ${pathname === '/' ? 'text-primary fill-primary/10' : ''}`} />
                    <span className={`text-[10px] mt-1 font-medium ${pathname === '/' ? 'text-primary' : ''}`}>Inicio</span>
                </Link>

                <Link href="/shop" className="flex flex-col items-center justify-center w-full h-full text-slate-500 hover:text-primary transition-colors">
                    <Search className={`h-6 w-6 ${pathname === '/shop' ? 'text-primary fill-primary/10' : ''}`} />
                    <span className={`text-[10px] mt-1 font-medium ${pathname === '/shop' ? 'text-primary' : ''}`}>Buscar</span>
                </Link>

                {/* Botón Central: Categorías */}
                <button
                    onClick={() => setIsMenuOpen(true)}
                    className="flex flex-col items-center justify-center w-full h-full text-slate-500 hover:text-primary transition-colors"
                >
                    <div className="bg-primary/10 p-2 rounded-full mb-1 text-primary">
                        <Grid className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-medium text-primary">Menú</span>
                </button>

                <Link href="/cart" className="flex flex-col items-center justify-center w-full h-full text-slate-500 hover:text-primary transition-colors relative">
                    <div className="relative">
                        <ShoppingCart className={`h-6 w-6 ${pathname === '/cart' ? 'text-primary fill-primary/10' : ''}`} />
                        {cartCount > 0 && (
                            <span className="absolute -top-1 -right-2 bg-pink-600 text-white text-[10px] font-bold h-4 min-w-[16px] flex items-center justify-center rounded-full px-1">
                                {cartCount}
                            </span>
                        )}
                    </div>
                    <span className={`text-[10px] mt-1 font-medium ${pathname === '/cart' ? 'text-primary' : ''}`}>Carrito</span>
                </Link>

                <Link href={user ? "/profile" : "/login"} className="flex flex-col items-center justify-center w-full h-full text-slate-500 hover:text-primary transition-colors">
                    <User className={`h-6 w-6 ${pathname?.startsWith('/profile') ? 'text-primary fill-primary/10' : ''}`} />
                    <span className={`text-[10px] mt-1 font-medium ${pathname?.startsWith('/profile') ? 'text-primary' : ''}`}>Perfil</span>
                </Link>
            </nav>

            {/* Menú Deslizante (Bottom Sheet) */}
            <div className={`md:hidden fixed inset-0 z-[60] transition-opacity duration-300 ${isMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}>
                {/* Overlay oscuro con blur */}
                <div 
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    onClick={() => setIsMenuOpen(false)}
                />
                
                {/* Contenido que sube desde abajo */}
                <div 
                    className={`absolute bottom-0 left-0 right-0 bg-white dark:bg-slate-950 rounded-t-3xl shadow-2xl transform transition-transform duration-300 ease-out flex flex-col max-h-[85vh] overflow-hidden ${isMenuOpen ? 'translate-y-0' : 'translate-y-full'}`}
                >
                    {/* Handle gris para arrastrar (visual) */}
                    <div className="w-full flex justify-center py-3" onClick={() => setIsMenuOpen(false)}>
                        <div className="w-12 h-1.5 bg-slate-200 rounded-full"></div>
                    </div>

                    <div className="flex items-center justify-between px-6 pb-4 border-b border-slate-100">
                        <span className="text-xl font-black text-primary tracking-tight">{siteName}</span>
                        <button onClick={() => setIsMenuOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-600 active:scale-95 transition-transform">
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="flex flex-col p-6 overflow-y-auto space-y-4">
                        <Link href="/shop" onClick={() => setIsMenuOpen(false)} className="text-lg font-bold text-slate-900 flex items-center justify-between active:text-primary">
                            <span>Todas las Categorías</span>
                            <Search className="h-4 w-4 text-slate-400" />
                        </Link>
                        
                        <div className="grid grid-cols-2 gap-3 mt-4">
                            <Link href="/categorias/dental" onClick={() => setIsMenuOpen(false)} className="bg-slate-50 p-4 rounded-2xl flex flex-col items-center justify-center gap-2 active:bg-primary/10">
                                <span className="text-2xl">🦷</span>
                                <span className="text-sm font-bold text-slate-800">Dental</span>
                            </Link>
                            <Link href="/categorias/medico" onClick={() => setIsMenuOpen(false)} className="bg-slate-50 p-4 rounded-2xl flex flex-col items-center justify-center gap-2 active:bg-primary/10">
                                <span className="text-2xl">🩺</span>
                                <span className="text-sm font-bold text-slate-800">Médico</span>
                            </Link>
                            <Link href="/ofertas" onClick={() => setIsMenuOpen(false)} className="bg-orange-50 border border-orange-100 p-4 rounded-2xl flex flex-col items-center justify-center gap-2 active:bg-orange-100 col-span-2">
                                <span className="text-2xl">🔥</span>
                                <span className="text-sm font-bold text-orange-600">Ofertas Especiales</span>
                            </Link>
                        </div>

                        <div className="h-px bg-slate-100 my-4"></div>

                        <Link href="/nosotros" onClick={() => setIsMenuOpen(false)} className="text-md font-bold text-slate-700 active:text-primary">Nosotros</Link>
                        <Link href="/wishlist" onClick={() => setIsMenuOpen(false)} className="text-md font-bold text-slate-700 flex items-center justify-between active:text-primary">
                            <span>Mis Favoritos</span>
                            <Heart className="h-4 w-4 text-pink-500" />
                        </Link>

                        <div className="pb-8"></div>
                    </div>
                </div>
            </div>
        </>
    );
}
