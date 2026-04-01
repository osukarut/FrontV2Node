'use client';

import React, { useMemo } from 'react';
import { useConfigStore } from '@/store/config-store';
import { FooterModern } from './footer-modern';
import Link from 'next/link';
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

export function FooterDynamic() {
    const { theme, siteName, footerDescription, socialLinks } = useConfigStore();

    const layout = useMemo(() => {
        if (!theme?.layout_config) return 'classic';
        try {
            const config = JSON.parse(theme.layout_config);
            return config.footer || 'classic';
        } catch (e) {
            return 'classic';
        }
    }, [theme]);

    if (layout === 'modern' || layout === 'zen') {
        return <FooterModern />;
    }

    return (
        <footer className="bg-slate-50 border-t py-12">
            <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="flex flex-col">
                    <h3 className="font-bold text-lg mb-4 text-slate-800 italic uppercase tracking-tight">{siteName}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed max-w-xs italic font-medium">
                        {footerDescription || "Líderes en distribución de material dental y médico de alta precisión."}
                    </p>

                    {/* Redes Sociales Dinámicas */}
                    {socialLinks && socialLinks.some((l: any) => l.is_active) && (
                        <div className="flex gap-4 mt-6">
                            {socialLinks.filter((l: any) => l.is_active).map((link: any) => {
                                const Icon = ICON_MAP[link.icon_name] || Globe;
                                return (
                                    <a
                                        key={link.id}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 hover:bg-primary hover:text-white transition-all shadow-sm group"
                                        title={link.name}
                                    >
                                        <Icon className="h-4 w-4 transition-transform group-hover:scale-110" />
                                    </a>
                                )
                            })}
                        </div>
                    )}
                </div>
                <div>
                    <h4 className="font-semibold mb-4">Enlaces Rápidos</h4>
                    <ul className="text-sm space-y-2 text-slate-600">
                        <li><a href="/privacidad" className="hover:text-primary transition-colors">Aviso de Privacidad</a></li>
                        <li><a href="/terminos" className="hover:text-primary transition-colors">Términos y Condiciones</a></li>
                        <li><a href="/contacto" className="hover:text-primary transition-colors">Contacto</a></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-semibold mb-4">Contacto</h4>
                    <p className="text-sm text-slate-600">Soporte especializado para profesionales de la salud.</p>
                    <p className="text-sm text-slate-600 mt-2">📞 55 1928 9623</p>
                    <p className="text-sm text-slate-600">✉️ depositodentalbiosani@gmail.com</p>
                </div>
            </div>
            <div className="mt-8 pt-8 border-t text-center text-xs text-slate-400">
                © {new Date().getFullYear()} {siteName}. Todos los derechos reservados.
            </div>
        </footer>
    );
}
