'use client';

import React, { useState } from 'react';
import { useConfigStore } from '@/store/config-store';
import {
    Facebook,
    Instagram,
    Twitter,
    Youtube,
    Linkedin,
    Github,
    Globe,
    MessageCircle,
    Music,
    Phone,
    Play,
    ChevronLeft,
    ChevronRight,
    Share2
} from 'lucide-react';

const ICON_MAP: Record<string, any> = {
    facebook: Facebook,
    instagram: Instagram,
    twitter: Twitter,
    linkedin: Linkedin,
    github: Github,
    website: Globe,
    whatsapp: MessageCircle,
    tiktok: Music,
    youtube: Play,
    phone: Phone,
};

export function FloatingSocialWidget() {
    const { widgets, socialLinks } = useConfigStore();
    const [isOpen, setIsOpen] = useState(false);

    const widgetConfig = widgets.find(w => w.type === 'floating_social');

    if (!widgetConfig || !widgetConfig.is_active) return null;

    let settings: any = { position: 'right', theme: 'glass', show_on_mobile: true };
    try {
        if (widgetConfig.settings) {
            settings = JSON.parse(widgetConfig.settings);
        }
    } catch (e) { }

    const isRight = settings.position === 'right';
    const isGlass = settings.theme === 'glass';
    const showOnMobile = settings.show_on_mobile !== false;

    return (
        <div className={`fixed bottom-24 ${isRight ? 'right-6' : 'left-6'} z-[9998] flex flex-col items-center gap-3 animate-in slide-in-from-bottom duration-500 ${!showOnMobile ? 'hidden sm:flex' : 'flex'}`}>
            {/* Social Icons Container */}
            <div className={`flex flex-col gap-3 transition-all duration-300 origin-bottom ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-0 opacity-0 translate-y-10'}`}>
                {socialLinks.filter((l: any) => l.is_active).map((link: any) => {
                    const lookup = (link.icon_name || link.name || '').toLowerCase();
                    const Icon = ICON_MAP[lookup] || Globe;
                    return (
                        <a
                            key={link.id}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`w-12 h-12 rounded-full shadow-2xl flex items-center justify-center transition-all transform hover:-translate-y-1 group relative ${isGlass ? 'bg-white/80 backdrop-blur-md border border-white/20 text-slate-700' : 'bg-white text-slate-600'} hover:bg-primary hover:text-white`}
                            title={link.name}
                        >
                            <Icon className="h-5 w-5" />
                            <span className={`absolute ${isRight ? 'right-14' : 'left-14'} px-3 py-1 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none`}>
                                {link.name}
                            </span>
                        </a>
                    )
                })}
            </div>

            {/* Main Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-500 transform ${isOpen ? 'bg-slate-800 text-white rotate-180' : 'bg-primary text-white hover:scale-110'}`}
            >
                {isOpen ? <ChevronRight className="h-6 w-6" /> : <Share2 className="h-6 w-6" />}

                {/* Pulse Notification (only when closed) */}
                {!isOpen && (
                    <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-25"></span>
                )}
            </button>
        </div>
    );
}
