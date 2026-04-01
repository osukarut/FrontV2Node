'use client';

import React from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth-store';
import { useConfigStore } from '@/store/config-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { Search, Heart, User, Bell, Menu, X, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CartSheet } from '@/components/checkout/CartSheet';

export function HeaderModern() {
    const { user } = useAuthStore();
    const { siteName, logoUrl } = useConfigStore();
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);

    return (
        <header className="sticky top-0 z-50 w-full bg-white/98 backdrop-blur-xl border-b border-slate-100">
            <div className="container mx-auto px-6 h-24 flex items-center justify-between">
                {/* Logo a la izquierda */}
                <Link href="/" className="flex items-center gap-3 group">
                    {logoUrl ? (
                        <img src={logoUrl} alt={siteName} className="h-10 w-auto transition-transform group-hover:scale-105" />
                    ) : (
                        <span className="text-2xl font-black tracking-tighter uppercase italic">{siteName}</span>
                    )}
                </Link>

                {/* Navegación Central Minimalista */}
                <nav className="hidden lg:flex items-center gap-10">
                    {['Tienda', 'Dental', 'Médico', 'Nosotros'].map((item) => (
                        <Link
                            key={item}
                            href={item === 'Tienda' ? '/shop' : `/${item.toLowerCase()}`}
                            className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-primary transition-colors"
                        >
                            {item}
                        </Link>
                    ))}
                </nav>

                {/* Acciones a la derecha */}
                <div className="flex items-center gap-4">
                    <button className="p-3 hover:bg-slate-50 rounded-full text-slate-400 hover:text-primary transition-all">
                        <Search className="h-5 w-5" />
                    </button>

                    <Link href="/wishlist" className="p-3 hover:bg-slate-50 rounded-full text-slate-400 hover:text-pink-500 transition-all hidden md:block">
                        <Heart className="h-5 w-5" />
                    </Link>

                    <div className="h-4 w-px bg-slate-100 mx-2 hidden md:block" />

                    <CartSheet />

                    {user ? (
                        <Link href="/profile" className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all overflow-hidden">
                            {user.full_name.charAt(0).toUpperCase()}
                        </Link>
                    ) : (
                        <Button asChild variant="ghost" className="rounded-full font-black text-[10px] uppercase tracking-widest px-6 border border-slate-100 hover:bg-slate-900 hover:text-white transition-all">
                            <Link href="/login">Join</Link>
                        </Button>
                    )}

                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="lg:hidden p-3 bg-slate-50 rounded-full"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="fixed inset-0 bg-white z-[100] p-8 flex flex-col animate-in fade-in slide-in-from-right duration-500">
                    <div className="flex justify-between items-center mb-16">
                        <span className="text-2xl font-black italic uppercase tracking-tighter text-primary">{siteName}</span>
                        <button onClick={() => setIsMenuOpen(false)} className="p-4 bg-slate-50 rounded-full">
                            <X className="h-6 w-6" />
                        </button>
                    </div>
                    <nav className="flex flex-col gap-8">
                        {['Tienda', 'Dental', 'Médico', 'Ofertas', 'Nosotros'].map((item) => (
                            <Link
                                key={item}
                                href="/shop"
                                onClick={() => setIsMenuOpen(false)}
                                className="text-4xl font-black uppercase tracking-tighter hover:text-primary transition-colors italic"
                            >
                                {item}
                            </Link>
                        ))}
                    </nav>
                </div>
            )}
        </header>
    );
}
