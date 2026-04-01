'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FeaturedProductsClient } from '@/components/home/featured-products-client';
import { Terminal, Cpu, Zap, ArrowRight, ShieldCheck, Activity } from 'lucide-react';

export function HomeVektor({ featuredProducts, carouselMedia, config }: any) {
    return (
        <div className="bg-[#050505] text-white min-h-screen">
            {/* Hero Cyberpunk */}
            <section className="relative h-[90vh] flex items-center justify-center overflow-hidden border-b border-blue-900/20">
                {/* Grid Background Effect */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 to-transparent pointer-events-none" />
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent" />

                <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center z-10">
                    <div className="space-y-10 animate-in fade-in slide-in-from-left duration-1000">
                        <div className="inline-flex items-center gap-3 px-5 py-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                            <Activity className="h-4 w-4 text-blue-400 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">System_Init: Ready</span>
                        </div>

                        <h1 className="text-7xl md:text-9xl font-black tracking-tighter uppercase italic leading-none">
                            Next_Gen <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-500 animate-pulse">Power.</span>
                        </h1>

                        <p className="text-slate-400 text-lg md:text-xl font-medium max-w-md leading-relaxed border-l-2 border-blue-500 pl-6">
                            Break the limits of processing with our new quantum computing line. Efficiency meets raw performance.
                        </p>

                        <div className="flex flex-wrap gap-6 pt-4">
                            <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-500 text-white rounded-none h-16 px-10 font-black uppercase tracking-widest shadow-[0_0_20px_rgba(37,99,235,0.4)] group">
                                <Link href="/shop" className="flex items-center gap-3">
                                    [Execute_Shop] <ArrowRight className="h-5 w-5 group-hover:translate-x-2 transition-transform" />
                                </Link>
                            </Button>
                            <Button variant="outline" size="lg" className="border-white/10 text-white bg-transparent hover:bg-white/5 rounded-none h-16 px-10 font-black uppercase tracking-widest">
                                White_Paper
                            </Button>
                        </div>
                    </div>

                    <div className="relative group animate-in zoom-in duration-1000 delay-300">
                        <div className="absolute -inset-4 bg-blue-500/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                        {carouselMedia && carouselMedia[0] ? (
                            <div className="relative border border-white/10 bg-slate-900/40 backdrop-blur-3xl p-4 skew-y-3 hover:skew-y-0 transition-transform duration-700">
                                <img src={carouselMedia[0].url} alt="Vektor Tech" className="w-full h-[500px] object-cover grayscale hover:grayscale-0 transition-all" />
                                <div className="absolute top-4 right-4 bg-blue-600 px-3 py-1 text-[8px] font-black uppercase tracking-widest">v.2.04</div>
                            </div>
                        ) : (
                            <div className="h-[500px] bg-slate-900 border border-white/10 flex items-center justify-center">
                                <Terminal className="h-20 w-20 text-blue-900 animate-pulse" />
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Performance Metrics Section */}
            <section className="py-24 border-b border-white/5">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
                        {[
                            { label: 'Clock Speed', value: '6.4 GHz', icon: Zap },
                            { label: 'Cores', value: '128 P-Core', icon: Cpu },
                            { label: 'Reliability', value: '99.99%', icon: ShieldCheck },
                            { label: 'Latency', value: '0.002 ms', icon: Activity }
                        ].map((stat, i) => (
                            <div key={i} className="space-y-3 group border-l border-white/10 pl-6">
                                <stat.icon className="h-6 w-6 text-blue-500 group-hover:scale-110 transition-transform" />
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">{stat.label}</p>
                                <p className="text-3xl font-black tracking-tight">{stat.value}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Tech Grid */}
            <section className="py-32 container mx-auto px-6">
                <div className="flex flex-col md:flex-row items-end justify-between mb-20">
                    <div className="space-y-4">
                        <h2 className="text-5xl font-black uppercase italic tracking-tighter">Core Inventory</h2>
                        <div className="h-1 w-24 bg-blue-600" />
                    </div>
                    <p className="text-slate-500 font-mono text-xs max-w-xs mt-6 md:mt-0">_Filter applied: NEW_RELEASES v4.0.2</p>
                </div>

                <div className="bg-[#0a0a0c] border border-white/5 p-10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] -z-0" />
                    <FeaturedProductsClient
                        products={featuredProducts}
                        viewType={config?.home_products_view_type || 'grid'}
                    />
                </div>
            </section>
        </div>
    );
}
