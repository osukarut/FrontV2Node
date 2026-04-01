'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FeaturedProductsClient } from '@/components/home/featured-products-client';
import { CategoryGrid } from '@/components/home/category-grid';
import { Sparkles, ArrowRight, Zap } from 'lucide-react';

export function HomeModern({ featuredProducts, carouselMedia, categories, config }: any) {
    return (
        <div className="bg-white">
            {/* Hero Minimalista - Menos es Más */}
            <section className="relative min-h-[90vh] flex items-center overflow-hidden pt-20">
                <div className="absolute top-0 right-0 w-[60%] h-full bg-slate-50 rounded-bl-[10rem] -z-10 animate-in slide-in-from-right duration-1000" />

                <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className="space-y-8 animate-in fade-in slide-in-from-left duration-1000">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/5 text-primary rounded-full text-[10px] font-black uppercase tracking-[0.3em]">
                            <Sparkles className="h-4 w-4" /> Innovación Médica
                        </div>
                        <h1 className="text-7xl md:text-8xl font-black text-slate-900 tracking-tighter leading-[0.9] uppercase italic">
                            The New <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Standard</span>
                        </h1>
                        <p className="text-slate-500 text-xl font-medium max-w-md leading-relaxed">
                            Elevamos la práctica profesional con tecnología de precisión y diseño vanguardista.
                        </p>
                        <div className="flex flex-wrap gap-4 pt-4">
                            <Button asChild size="lg" className="rounded-full h-16 px-10 bg-slate-900 text-white font-black uppercase tracking-widest hover:scale-105 transition-all">
                                <Link href="/shop">Ver Catálogo <ArrowRight className="ml-2 h-5 w-5" /></Link>
                            </Button>
                        </div>
                    </div>

                    <div className="relative animate-in zoom-in duration-1000 delay-300">
                        {carouselMedia && carouselMedia[0] ? (
                            <div className="relative rounded-[4rem] overflow-hidden shadow-2xl shadow-slate-200">
                                <img src={carouselMedia[0].url} alt="Hero" className="w-full h-[600px] object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent" />
                            </div>
                        ) : (
                            <div className="h-[600px] bg-slate-100 rounded-[4rem] flex items-center justify-center text-slate-300 font-black italic text-4xl uppercase tracking-tighter">
                                Biosäni Image
                            </div>
                        )}
                        {/* Floating Badge */}
                        <div className="absolute -bottom-10 -left-10 bg-white p-8 rounded-[3rem] shadow-2xl border border-slate-50 hidden md:block">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white">
                                    <Zap className="h-6 w-6 fill-white" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Entrega</p>
                                    <p className="text-lg font-black text-slate-900">Next Day</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Section - Grid Geométrico */}
            <section className="py-32">
                <div className="container mx-auto px-6">
                    <div className="flex justify-between items-end mb-16 px-2">
                        <div>
                            <h2 className="text-4xl font-black uppercase tracking-tighter italic">Selección Premium</h2>
                            <p className="text-slate-400 font-bold uppercase text-xs tracking-widest mt-2">Best Sellers de la temporada</p>
                        </div>
                        <Link href="/shop" className="text-primary font-black uppercase text-xs tracking-widest border-b-2 border-primary/20 hover:border-primary transition-all pb-1">Ver todo</Link>
                    </div>

                    <div className="bg-slate-50/50 p-12 rounded-[5rem] border border-slate-100">
                        <FeaturedProductsClient
                            products={featuredProducts}
                            viewType={config?.home_products_view_type || 'grid'}
                        />
                    </div>
                </div>
            </section>

            {/* Categorías - Grid Minimalista */}
            {config?.show_specialties !== false && (
                <CategoryGrid categories={categories} />
            )}

            <div className="h-32" />
        </div>
    );
}
