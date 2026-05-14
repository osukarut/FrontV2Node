'use client';

import React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Target, Zap, ShieldCheck, Microscope, Heart } from 'lucide-react';

interface NosotrosContentProps {
    layout?: string;
}

export function NosotrosContent({ layout }: NosotrosContentProps) {
    if (layout === 'athena') {
        return (
            <div className="bg-white min-h-screen">
                {/* Athena Hero - Estilo Fashion Film */}
                <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 bg-pink-50/50" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[15rem] font-serif italic text-pink-100/50 select-none">Athena</div>
                    <div className="relative z-10 text-center space-y-6 px-4">
                        <span className="text-xs font-black uppercase tracking-[0.5em] text-pink-600">The_Brand_Story</span>
                        <h1 className="text-7xl md:text-9xl font-serif italic text-slate-900 tracking-tighter leading-none">Manifesto.</h1>
                        <p className="text-slate-500 text-lg md:text-xl font-medium max-w-lg mx-auto leading-relaxed">
                            Crafting elegance for the modern woman through quality, tradition and vanguard design.
                        </p>
                    </div>
                </section>

                <div className="container mx-auto px-6 py-32 space-y-40">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                        <div className="relative aspect-[3/4] skew-x-[-2deg]">
                            <Image
                                src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=1000"
                                alt="Athena Fashion"
                                fill
                                sizes="(max-width: 768px) 100vw, 50vw"
                                className="object-cover"
                            />
                        </div>
                        <div className="space-y-10">
                            <h2 className="text-6xl font-serif italic leading-tight">Born in 2022. <br />Driven by Grace.</h2>
                            <p className="text-slate-600 text-xl leading-relaxed font-light">
                                Athena redefined the essence of contemporary fashion. What started as a vision for quality has evolved into a curated experience where every thread tells a story of empowerment and sophistication.
                            </p>
                            <div className="grid grid-cols-2 gap-10 pt-10 border-t border-slate-100">
                                <div>
                                    <p className="text-3xl font-serif italic">100%</p>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">Organic Silk</p>
                                </div>
                                <div>
                                    <p className="text-3xl font-serif italic">Handmade</p>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">Craftsmanship</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (layout === 'vektor') {
        return (
            <div className="bg-[#050505] text-white min-h-screen font-mono">
                {/* Vektor Hero - Cyberpunk Terminal */}
                <section className="relative h-[60vh] flex items-center border-b border-blue-900/30 overflow-hidden">
                    <div className="absolute inset-0 bg-blue-900/5 backdrop-blur-3xl" />
                    <div className="container mx-auto px-10 relative z-10 space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-[10px] text-blue-400 uppercase tracking-tighter animate-pulse">
                            [System_About: Loading...]
                        </div>
                        <h1 className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter leading-none">
                            Our_Core <br /> <span className="text-blue-500">Engine.</span>
                        </h1>
                        <p className="text-slate-400 text-lg max-w-xl font-medium border-l border-blue-500 pl-6">
                            Vektor is more than hardware. We are the architects of the next digital frontier, delivering raw power and precision since 2022.
                        </p>
                    </div>
                </section>

                <div className="container mx-auto px-10 py-32 grid grid-cols-1 lg:grid-cols-12 gap-20">
                    <div className="lg:col-span-8 space-y-20">
                        <div className="space-y-8">
                            <h2 className="text-2xl font-black uppercase italic tracking-tighter flex items-center gap-4">
                                <Zap className="text-blue-500" /> Infrastructure_01
                            </h2>
                            <p className="text-slate-500 text-sm leading-loose max-w-2xl">
                                We operate on a massive scale, handling over 1.2 Petabytes of data monthly through our logistics network. Our commitment to 99.99% uptime ensures that your tech needs are met with zero latency.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-1px bg-white/5 border border-white/10">
                            {[
                                { l: 'Latency', v: '0.04ms' },
                                { l: 'Uptime', v: '99.9%' },
                                { l: 'Nodes', v: '24' },
                                { l: 'Auth', v: 'AES-256' },
                                { l: 'Region', v: 'NA-WEST' },
                                { l: 'Status', v: 'Ready' }
                            ].map((s, i) => (
                                <div key={i} className="p-8 bg-[#0a0a0c] hover:bg-blue-900/10 transition-colors">
                                    <p className="text-[10px] text-slate-600 uppercase tracking-widest">{s.l}</p>
                                    <p className="text-xl font-black text-blue-400 mt-2">{s.v}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="lg:col-span-4 bg-white/5 p-10 border border-white/10 rounded-2xl h-fit sticky top-32">
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-6">Mission_Statement</h3>
                        <p className="text-sm font-bold italic leading-relaxed text-blue-100">
                            "To synthesize the most efficient technological solutions, empowering entities to achieve unprecedented operational speeds."
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // Classic / Modern Layout (Original)
    return (
        <div className="flex flex-col min-h-screen bg-white">
            {/* Hero Section */}
            <section className="relative h-[50vh] flex items-center justify-center bg-slate-900 overflow-hidden">
                <div className="absolute inset-0 z-0 opacity-30 mix-blend-overlay">
                    <Image
                        src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=2000"
                        alt="Medical innovation"
                        fill
                        sizes="100vw"
                        className="object-cover"
                        priority
                    />
                </div>
                <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight italic uppercase">
                        Nuestra Historia y Misión
                    </h1>
                    <p className="text-lg md:text-xl text-slate-200 font-light max-w-2xl mx-auto">
                        Impulsando el desarrollo del sector salud con tecnología de vanguardia y soluciones integrales.
                    </p>
                </div>
            </section>

            {/* Quienes Somos Section */}
            <section className="py-20 md:py-28">
                <div className="container mx-auto px-4 max-w-6xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                        <div className="space-y-8">
                            <div className="inline-block px-4 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-widest rounded-full">
                                ¿Quiénes somos?
                            </div>
                            <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight">
                                Depósito Dental <span className="text-blue-600">Biosäni</span>
                            </h2>
                            <div className="space-y-6">
                                <p className="text-slate-600 text-lg leading-relaxed">
                                    En enero de 2022 nace <strong className="font-bold text-slate-900">Biosäni</strong> como una empresa especializada en la distribución de equipo médico y odontológico, comprometida con proveer soluciones integrales que cumplen con los más altos estándares de calidad, seguridad y desempeño.
                                </p>
                            </div>
                        </div>
                        <div className="relative h-[500px] rounded-3xl overflow-hidden shadow-2xl">
                            <Image
                                src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=2000"
                                alt="Professional dental equipment"
                                fill
                                sizes="(max-width: 768px) 100vw, 50vw"
                                className="object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Misión Section (Colored) */}
            <section className="py-24 bg-slate-900 text-white overflow-hidden relative text-center">
                <div className="container mx-auto px-4 max-w-4xl">
                    <h2 className="text-sm font-black uppercase tracking-[0.2em] text-blue-400 mb-6">Misión Oficial</h2>
                    <blockquote className="text-2xl md:text-4xl font-light italic leading-relaxed text-slate-100">
                        "Impulsar el desarrollo del sector salud mediante el suministro oportuno de equipo innovador, contribuyendo a mejorar la atención al paciente y el desempeño profesional."
                    </blockquote>
                </div>
            </section>
        </div>
    );
}
