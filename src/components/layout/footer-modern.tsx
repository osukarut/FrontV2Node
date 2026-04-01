'use client';

import React from 'react';
import Link from 'next/link';
import { useConfigStore } from '@/store/config-store';
import { Facebook, Instagram, Twitter, Youtube, Linkedin, Github, Globe, MessageCircle } from 'lucide-react';

const ICON_MAP: Record<string, any> = {
    facebook: Facebook,
    instagram: Instagram,
    twitter: Twitter,
    youtube: Youtube,
    linkedin: Linkedin,
    github: Github,
    website: Globe,
    whatsapp: MessageCircle,
};

export function FooterModern() {
    const { siteName, footerDescription, socialLinks } = useConfigStore();

    return (
        <footer className="bg-white border-t border-slate-50 py-20">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                    <div className="space-y-6">
                        <span className="text-2xl font-black italic uppercase tracking-tighter">{siteName}</span>
                        <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-xs">
                            {footerDescription || "Definiendo el futuro de la distribución médica con elegancia y precisión técnica."}
                        </p>

                        {/* Redes Sociales Dinámicas */}
                        {socialLinks && socialLinks.some((l: any) => l.is_active) && (
                            <div className="flex gap-4 pt-2">
                                {socialLinks.filter((l: any) => l.is_active).map((link: any) => {
                                    const Icon = ICON_MAP[link.icon_name] || Globe;
                                    return (
                                        <a
                                            key={link.id}
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-slate-300 hover:text-black transition-colors"
                                            title={link.name}
                                        >
                                            <Icon className="h-5 w-5" />
                                        </a>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Links Minimalistas */}
                    {[
                        { title: 'Empresa', links: ['Nosotros', 'Contacto', 'Ubicaciones'] },
                        { title: 'Legal', links: ['Privacidad', 'Términos', 'Cookies'] },
                        { title: 'Soporte', links: ['FAQ', 'Envíos', 'Garantía'] }
                    ].map((group) => (
                        <div key={group.title}>
                            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-900 mb-6">{group.title}</h4>
                            <ul className="space-y-4">
                                {group.links.map(link => (
                                    <li key={link}>
                                        <Link href="#" className="text-sm font-bold text-slate-400 hover:text-primary transition-colors">{link}</Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <div className="mt-20 pt-8 border-t border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">© {new Date().getFullYear()} {siteName} Global</p>
                    <div className="flex gap-6">
                        {/* Se eliminan textos fijos de redes si hay dinámicas o se dejan como fallback */}
                        {!socialLinks || socialLinks.length === 0 ? (
                            <>
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Instagram</span>
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">LinkedIn</span>
                            </>
                        ) : null}
                    </div>
                </div>
            </div>
        </footer>
    );
}
