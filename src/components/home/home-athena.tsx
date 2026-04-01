'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FeaturedProductsClient } from '@/components/home/featured-products-client';
import { ArrowRight, Sparkles, Instagram, Plus } from 'lucide-react';

export function HomeAthena({ featuredProducts, carouselMedia, config }: any) {
    return (
        <div className="bg-white">
            {/* Hero Estilo Revista de Moda */}
            <section className="relative h-[85vh] grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">
                <div className="lg:col-span-7 bg-pink-50 flex flex-col justify-center px-10 md:px-24 space-y-8 order-2 lg:order-1 relative">
                    <div className="absolute top-10 left-10 text-[10rem] font-serif italic text-pink-100/50 -z-10 select-none">Athena.</div>

                    <span className="text-xs font-black uppercase tracking-[0.4em] text-pink-600">Season_24 Collection</span>
                    <h1 className="text-7xl md:text-9xl font-serif italic text-slate-900 tracking-tighter leading-none">
                        Elevated <br /> Simple.
                    </h1>
                    <p className="text-slate-500 text-lg md:text-xl font-medium max-w-sm">
                        Curated pieces for the modern woman who values quality and timeless design.
                    </p>
                    <div className="pt-6">
                        <Button asChild size="lg" className="bg-slate-900 text-white rounded-none h-16 px-12 text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all group">
                            <Link href="/shop" className="flex items-center gap-4">
                                Shop the Look <ArrowRight className="h-4 w-4 group-hover:translate-x-2 transition-transform" />
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="lg:col-span-5 h-full relative order-1 lg:order-2">
                    {carouselMedia && carouselMedia[0] ? (
                        <img src={carouselMedia[0].url} alt="Athena" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-slate-200" />
                    )}
                    {/* Floating Info */}
                    <div className="absolute bottom-10 right-10 bg-white/80 backdrop-blur-md p-6 border border-white/40 shadow-2xl skew-x-[-12deg]">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-1">Look Book v1</p>
                        <p className="text-xl font-serif italic">Silk Essentials</p>
                    </div>
                </div>
            </section>

            {/* Shop by Look Section (Distribución Dinámica) */}
            <section className="py-32 container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-10">
                        <div className="flex items-end justify-between border-b border-slate-100 pb-10">
                            <h2 className="text-5xl font-serif italic">Must Haves</h2>
                            <Link href="/shop" className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">See_All</Link>
                        </div>
                        <FeaturedProductsClient
                            products={featuredProducts.slice(0, 4)}
                            viewType={config?.home_products_view_type || 'grid'}
                        />
                    </div>

                    <div className="bg-slate-900 text-white p-12 flex flex-col justify-between aspect-[3/4] relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-12">
                            <Instagram className="h-8 w-8 opacity-20 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="space-y-6 relative z-10">
                            <h3 className="text-4xl font-serif italic leading-tight">Join our Community <br />@Athena_Shop</h3>
                            <Button variant="outline" className="border-white/20 text-white rounded-none hover:bg-white hover:text-slate-900">
                                Sign Up
                            </Button>
                        </div>
                        <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-pink-500/20 blur-[100px] rounded-full" />
                    </div>
                </div>
            </section>

            {/* Flash Sale Banner */}
            <div className="bg-pink-600 text-white py-16 text-center select-none overflow-hidden relative">
                <div className="text-[15rem] font-serif italic text-white/5 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap">
                    25% OFF SALE 25% OFF SALE
                </div>
                <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic relative z-10">End of season sale starting now</h2>
                <p className="mt-4 text-xs font-black uppercase tracking-[0.4em] relative z-10 opacity-80">Use Code: ATHENA24</p>
            </div>
        </div>
    );
}
