'use client';

import React from 'react';
import { MapPin, Phone, Mail, Clock, MessageSquare, ArrowRight, Instagram, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ContactContentProps {
    layout?: string;
}

export function ContactContent({ layout }: ContactContentProps) {
    if (layout === 'athena') {
        return (
            <div className="bg-white min-h-screen">
                <section className="py-24 container mx-auto px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
                        <div className="space-y-12">
                            <div className="space-y-4">
                                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-pink-600">Get_In_Touch</span>
                                <h1 className="text-7xl font-serif italic text-slate-900 tracking-tighter">Concierge.</h1>
                                <p className="text-slate-500 text-lg max-w-sm">Our dedicated support team is available to assist you with any inquiry.</p>
                            </div>

                            <div className="space-y-10">
                                <div className="group cursor-pointer">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">WhatsApp_Support</p>
                                    <p className="text-3xl font-serif italic group-hover:text-pink-600 transition-colors underline decoration-pink-100 underline-offset-8">+52 55 1928 9623</p>
                                </div>
                                <div className="group cursor-pointer">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Email_Registry</p>
                                    <p className="text-2xl font-serif italic group-hover:text-pink-600 transition-colors underline decoration-pink-100 underline-offset-8">hello@athena-fashion.com</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-pink-50/50 p-12 space-y-10 relative overflow-hidden">
                            <div className="absolute top-10 right-10 text-9xl font-serif italic text-pink-200/30 -z-0">@</div>
                            <h3 className="text-3xl font-serif italic relative z-10">Visit our Studio</h3>
                            <div className="space-y-6 relative z-10">
                                <div className="flex items-start gap-4">
                                    <MapPin className="h-5 w-5 text-pink-600 mt-1" />
                                    <p className="text-slate-600 text-lg font-light leading-relaxed">
                                        Av. 414 N. 302, <br />
                                        Col. San Juan de Aragón, <br />
                                        CDMX, CP 07918
                                    </p>
                                </div>
                                <div className="flex items-start gap-4">
                                    <Clock className="h-5 w-5 text-pink-600 mt-1" />
                                    <p className="text-slate-600 text-lg font-light">
                                        Mon - Fri: 9:00 - 18:00 <br />
                                        Sat: 9:00 - 14:00
                                    </p>
                                </div>
                            </div>
                            <Button className="w-full h-16 bg-slate-900 text-white rounded-none font-black uppercase tracking-widest hover:bg-slate-800 transition-all">
                                Open in Maps
                            </Button>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    if (layout === 'vektor') {
        return (
            <div className="bg-[#050505] text-white min-h-screen font-mono">
                <section className="py-24 container mx-auto px-10">
                    <div className="flex items-center gap-4 mb-16">
                        <div className="h-px flex-1 bg-blue-900/30" />
                        <span className="text-[10px] text-blue-500 uppercase tracking-[0.5em]">[Protocol_Communication]</span>
                        <div className="h-px flex-1 bg-blue-900/30" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        <div className="lg:col-span-4 space-y-1px bg-white/5 border border-white/10">
                            {[
                                { t: 'COM_LINE_01', d: '+52 55 1928 9623', i: Phone },
                                { t: 'UDP_PACKET', d: 'support@vektor.tech', i: Mail },
                                { t: 'GEO_LOCATION', d: 'Aragon 6, CDMX', i: MapPin }
                            ].map((item, id) => (
                                <div key={id} className="p-10 bg-[#0a0a0c] group hover:bg-blue-600/5 transition-all">
                                    <item.i className="h-6 w-6 text-blue-500 mb-6 group-hover:scale-110 transition-transform" />
                                    <p className="text-[9px] text-slate-600 uppercase tracking-widest mb-2">{item.t}</p>
                                    <p className="text-lg font-black text-blue-50 italic">{item.d}</p>
                                </div>
                            ))}
                        </div>

                        <div className="lg:col-span-8 bg-[#0a0a0c] border border-white/10 p-12 space-y-10 relative">
                            <div className="flex items-center justify-between border-b border-white/5 pb-8">
                                <h2 className="text-4xl font-black uppercase italic tracking-tighter text-blue-500">Node_Map</h2>
                                <Globe className="h-6 w-6 text-slate-700 animate-spin-slow" />
                            </div>

                            <div className="aspect-video w-full rounded-2xl overflow-hidden border border-blue-900/40 grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all duration-700 shadow-[0_0_80px_rgba(37,99,235,0.1)]">
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3761.0!2d-99.06!3d19.48!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTnCsDI4JzQ4LjAiTiA5OcKwMDMnMzYuMCJX!5e0!3m2!1ses!2smx!4v1706000000000!5m2!1ses!2smx"
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    allowFullScreen
                                    loading="lazy"
                                    title="Vektor HQ"
                                ></iframe>
                            </div>
                            <p className="text-[10px] text-slate-500 select-none">COORD: 19.48° N, 99.06° W | SECTOR: A-6</p>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    // Classic / Modern Layout (Biosäni Default)
    return (
        <div className="min-h-screen bg-slate-50">
            {/* Hero Section */}
            <div className="bg-slate-900 py-20 text-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-0 left-0 w-64 h-64 bg-primary rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2" />
                    <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600 rounded-full blur-[150px] translate-x-1/3 translate-y-1/3" />
                </div>
                <div className="container mx-auto px-4 relative z-10">
                    <h1 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight italic uppercase">
                        Contacto
                    </h1>
                    <p className="text-lg text-slate-300 max-w-2xl mx-auto font-light">
                        Estamos aquí para resolver tus dudas y apoyarte con el mejor equipo médico y dental.
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-16 max-w-6xl">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
                    {/* Tarjetas de contacto */}
                    <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm transition-all hover:shadow-md">
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                            <Phone className="h-6 w-6 text-primary" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Teléfono</h3>
                        <p className="text-slate-500 mb-4 text-sm">Llámanos o envíanos un WhatsApp para atención inmediata.</p>
                        <a href="tel:+525519289623" className="text-lg font-black text-primary hover:underline">
                            55 1928 9623
                        </a>
                    </div>

                    <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm transition-all hover:shadow-md">
                        <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
                            <Mail className="h-6 w-6 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Email</h3>
                        <p className="text-slate-500 mb-4 text-sm">Para cotizaciones detalladas o soporte administrativo.</p>
                        <a href="mailto:depositodentalbiosani@gmail.com" className="text-sm font-black text-primary hover:underline break-all">
                            depositodentalbiosani@gmail.com
                        </a>
                    </div>

                    <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm transition-all hover:shadow-md">
                        <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center mb-6">
                            <Clock className="h-6 w-6 text-amber-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Horarios</h3>
                        <p className="text-slate-500 mb-2 text-sm">Atención en tienda:</p>
                        <div className="space-y-1 text-slate-900 font-bold text-sm">
                            <p>Lunes - Viernes: 9:00 - 18:00</p>
                            <p>Sábados: 9:00 - 14:00</p>
                        </div>
                    </div>
                </div>

                {/* Mapa y Dirección */}
                <div className="bg-white rounded-[3rem] shadow-xl border border-slate-100 overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-2">
                        <div className="p-12 space-y-8 flex flex-col justify-center">
                            <div className="space-y-6">
                                <span className="inline-block px-4 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-widest rounded-full">
                                    Nuestra Sede
                                </span>
                                <h3 className="text-3xl font-black text-slate-900 italic">Visítanos en CDMX</h3>
                                <div className="space-y-4 text-slate-600 leading-relaxed">
                                    <div className="flex items-start gap-3">
                                        <MapPin className="h-5 w-5 text-primary shrink-0 mt-1" />
                                        <p className="font-medium text-lg text-slate-800">
                                            Avenida 414 N. 302, Colonia San Juan de Aragón, Sección 6, C.P. 07918, CDMX.
                                        </p>
                                    </div>
                                    <p className="pl-8 text-slate-500 italic">
                                        Contamos con estacionamiento para clientes y atención técnica especializada en sitio.
                                    </p>
                                </div>
                            </div>
                            <Button className="w-full md:w-fit px-10 rounded-2xl h-14 font-bold text-lg bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20">
                                Abrir en Google Maps <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                        </div>
                        <div className="h-[450px] md:h-auto border-l border-slate-100">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3761.0!2d-99.06!3d19.48!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTnCsDI4JzQ4LjAiTiA5OcKwMDMnMzYuMCJX!5e0!3m2!1ses!2smx!4v1706000000000!5m2!1ses!2smx"
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                title="Ubicación Biosäni Contacto"
                            ></iframe>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
