'use client';

import React from 'react';
import { MapPin, Navigation, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UbicacionesContentProps {
    layout?: string;
}

export function UbicacionesContent({ layout }: UbicacionesContentProps) {
    if (layout === 'athena') {
        return (
            <div className="bg-white min-h-screen py-24">
                <div className="container mx-auto px-6">
                    <div className="max-w-4xl mx-auto space-y-20">
                        <div className="text-center space-y-4">
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-pink-600">Our_Spaces</span>
                            <h1 className="text-7xl font-serif italic text-slate-900 tracking-tighter">Studios.</h1>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center bg-pink-50/30 p-12">
                            <div className="space-y-8">
                                <h3 className="text-3xl font-serif italic">Main Atelier CDMX</h3>
                                <div className="space-y-4 text-slate-600 font-light text-lg">
                                    <p>Av. 414 N. 302, Col. San Juan de Aragón</p>
                                    <p>07918, Ciudad de México</p>
                                </div>
                                <Button className="bg-slate-900 text-white rounded-none px-10 h-14 font-black uppercase tracking-widest text-[10px]">
                                    Get Directions <Navigation className="ml-2 h-3 w-3" />
                                </Button>
                            </div>
                            <div className="aspect-square bg-slate-200 overflow-hidden">
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3761.0!2d-99.06!3d19.48!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTnCsDI4JzQ4LjAiTiA5OcKwMDMnMzYuMCJX!5e0!3m2!1ses!2smx!4v1706000000000!5m2!1ses!2smx"
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    allowFullScreen
                                    loading="lazy"
                                    title="Athena Atelier"
                                ></iframe>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (layout === 'vektor') {
        return (
            <div className="bg-[#050505] text-white min-h-screen py-24 font-mono">
                <div className="container mx-auto px-10">
                    <div className="flex flex-col items-center gap-10">
                        <div className="border border-blue-600/30 p-4 bg-blue-600/5">
                            <h1 className="text-4xl font-black italic uppercase italic tracking-tighter text-blue-50">Operational_Nodes</h1>
                        </div>

                        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-px bg-white/10 border border-white/10">
                            <div className="lg:col-span-4 p-12 bg-[#0a0a0c] space-y-10">
                                <div className="space-y-2">
                                    <p className="text-blue-500 text-[10px] font-black uppercase tracking-[0.3em]">[Access_Point_01]</p>
                                    <h2 className="text-2xl font-black italic uppercase">Sector Aragón</h2>
                                </div>
                                <div className="space-y-4 text-slate-500 text-sm">
                                    <p>GEO: 19.48° N, 99.06° W</p>
                                    <p>ADDR: Av. 414 N. 302, CDMX</p>
                                </div>
                                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-none italic font-black uppercase h-14">
                                    Initiate_Navigation
                                </Button>
                            </div>
                            <div className="lg:col-span-8 bg-[#0a0a0c] relative">
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3761.0!2d-99.06!3d19.48!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTnCsDI4JzQ4LjAiTiA5OcKwMDMnMzYuMCJX!5e0!3m2!1ses!2smx!4v1706000000000!5m2!1ses!2smx"
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0, filter: 'grayscale(1) invert(1)' }}
                                    allowFullScreen
                                    loading="lazy"
                                    title="Vektor Node"
                                ></iframe>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 py-20">
            <div className="container mx-auto px-4 max-w-5xl">
                <div className="text-center mb-16 space-y-4">
                    <MapPin className="h-12 w-12 text-primary mx-auto" />
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight italic uppercase">Nuestras Ubicaciones</h1>
                    <p className="text-slate-500">Visítanos en nuestras instalaciones centrales.</p>
                </div>

                <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-2">
                        <div className="p-12 space-y-8">
                            <div className="space-y-6">
                                <h3 className="text-2xl font-black text-slate-900 italic">Sede Central Biosäni</h3>
                                <div className="space-y-2 text-slate-600">
                                    <p className="font-bold">Avenida 414 N. 302</p>
                                    <p>Colonia San Juan de Aragón, Sección 6</p>
                                    <p>Alcaldía Gustavo A. Madero</p>
                                    <p>Ciudad de México, CP 07918</p>
                                </div>
                            </div>
                            <Button className="w-full rounded-2xl h-14 font-bold text-lg">
                                Ver en Google Maps <ExternalLink className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                        <div className="h-[400px] md:h-auto border-l border-slate-100">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3761.0!2d-99.06!3d19.48!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTnCsDI4JzQ4LjAiTiA5OcKwMDMnMzYuMCJX!5e0!3m2!1ses!2smx!4v1706000000000!5m2!1ses!2smx"
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                title="Ubicación Biosäni"
                            ></iframe>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
