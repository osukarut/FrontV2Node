"use client";

import Link from 'next/link';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { useConfigStore } from "@/store/config-store";
import { resolveImageUrl } from "@/components/ui/image-uploader";
import { Stethoscope, Home, Search } from 'lucide-react';

export default function NotFound() {
  const { siteName, logoUrl } = useConfigStore();

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center space-y-8 animate-in fade-in zoom-in duration-500">
        {/* Logo de Biosäni dinámico (idéntico al NavBar) */}
        {logoUrl && (
          <div className="flex justify-center mb-8">
            <img 
              src={resolveImageUrl(logoUrl) || logoUrl} 
              alt={`Logo ${siteName}`} 
              className="max-h-20 w-auto object-contain hover:scale-105 transition-transform duration-300" 
            />
          </div>
        )}

        {/* Ilustración o Icono */}
        <div className="relative">
          <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full scale-150" />
          <h1 className="text-9xl font-black text-slate-100 relative">404</h1>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <Stethoscope className="h-24 w-24 text-primary animate-pulse" />
          </div>
        </div>

        <div className="space-y-3 relative">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Página en proceso de sanitización
          </h2>
          <p className="text-slate-500 text-lg leading-relaxed">
            Lo sentimos, el recurso que buscas no fue encontrado o está siendo preparado por nuestro equipo.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
          <Button asChild size="lg" className="rounded-full bg-primary hover:bg-primary/90 px-8 h-14 text-base font-semibold shadow-xl shadow-primary/20">
            <Link href="/">
              <Home className="mr-2 h-5 w-5" />
              Volver al Inicio
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="rounded-full border-slate-200 px-8 h-14 text-base font-semibold hover:bg-slate-50">
            <Link href="/shop">
              <Search className="mr-2 h-5 w-5" />
              Explorar Catálogo
            </Link>
          </Button>
        </div>

        <p className="text-xs text-slate-400 pt-8 italic">
          Si crees que esto es un error, por favor contacta a soporte técnico de Biosäni.
        </p>
      </div>
    </div>
  );
}
