'use client';

import Link from 'next/link';
import { MapPin, Phone, Mail, Facebook, Instagram, Twitter, Youtube, Linkedin, Github, Globe, MessageCircle } from 'lucide-react';
import { Logo } from '../logo';
import { useConfigStore } from '@/store/config-store';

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

export function Footer() {
  const { footerDescription, socialLinks } = useConfigStore();

  return (
    <footer className="bg-secondary text-secondary-foreground border-t">
      <div className="container py-12 px-4 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex flex-col">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Logo className="h-12 w-auto" />
            </Link>
            <p className="text-sm max-w-xs text-secondary-foreground/80 leading-relaxed">
              {footerDescription || "Tu depósito de confianza para material médico y dental de alta calidad."}
            </p>

            {/* Redes Sociales Dinámicas */}
            {socialLinks && socialLinks.length > 0 && (
              <div className="flex gap-4 mt-6">
                {socialLinks.map((link) => {
                  const Icon = ICON_MAP[link.icon_name] || Globe;
                  return (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-primary/10 rounded-lg hover:bg-primary hover:text-white transition-all text-primary"
                      title={link.name}
                    >
                      <Icon className="h-5 w-5" />
                    </a>
                  )
                })}
              </div>
            )}
          </div>
          <div>
            <h4 className="font-headline font-semibold mb-4">Navegación</h4>
            <ul className="space-y-2 text-sm text-secondary-foreground/70">
              <li><Link href="/" className="hover:text-primary transition-colors">Inicio</Link></li>
              <li><Link href="/shop" className="hover:text-primary transition-colors">Tienda</Link></li>
              <li><Link href="/nosotros" className="hover:text-primary transition-colors">Nosotros</Link></li>
              <li><Link href="/contacto" className="hover:text-primary transition-colors">Contacto</Link></li>
              <li><Link href="/ubicaciones" className="hover:text-primary transition-colors">Ubicaciones</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-headline font-semibold mb-4">Ayuda y Legal</h4>
            <ul className="space-y-2 text-sm text-secondary-foreground/70">
              <li><Link href="/faq" className="hover:text-primary transition-colors">Preguntas Frecuentes</Link></li>
              <li><Link href="/envios" className="hover:text-primary transition-colors">Información de Envío</Link></li>
              <li><Link href="/garantia" className="hover:text-primary transition-colors">Garantía y Devoluciones</Link></li>
              <li><Link href="/privacidad" className="hover:text-primary transition-colors">Aviso de Privacidad</Link></li>
              <li><Link href="/terminos" className="hover:text-primary transition-colors">Términos y Condiciones</Link></li>
              <li><Link href="/cookies" className="hover:text-primary transition-colors">Política de Cookies</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-headline font-semibold mb-4">Contáctanos</h4>
            <ul className="space-y-3 text-sm text-secondary-foreground/70">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 mt-1 shrink-0 text-primary" />
                <span>Av. 414 N. 302, Col. San Juan de Aragón Secc. 6, CDMX, CP 07918</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <a href="tel:+525519289623" className="hover:text-primary transition-colors">55 1928 9623</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <a href="mailto:depositodentalbiosani@gmail.com" className="hover:text-primary transition-colors">depositodentalbiosani@gmail.com</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-border text-center text-xs text-secondary-foreground/50">
          <p>&copy; {new Date().getFullYear()} Depósito Médico y Dental Biosäni. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
