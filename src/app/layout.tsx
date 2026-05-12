// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import LayoutWrapper from "@/components/layout/layout-wrapper";
import WhatsappFloat from "@/components/whatsapp-float";

import { getSiteConfig } from "@/lib/config";

const inter = Inter({ subsets: ["latin"] });
// Forzamos renderizado dinámico para que el build no falle cuando la API no esté disponible
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();

  if (config) {
    let faviconUrl = config.favicon_url || "/favicon.ico";
    if (faviconUrl.startsWith("/content/")) {
      faviconUrl = `${process.env.NEXT_PUBLIC_API_URL}${faviconUrl}`;
    }

    const stableFavicon = `${faviconUrl}?v=1.0.4`;

    return {
      metadataBase: new URL(process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'https://tiendaenlineabiosani.com'),
      title: config.seo_title || config.site_name || "Biosäni.shop",
      description: config.seo_description || "Líderes en distribución de material dental y médico",
      keywords: config.seo_keywords || "dental, medico, materiales",
      icons: stableFavicon,
    };
  }

  return {
    title: "Biosäni.shop",
    description: "Líderes en distribución de material dental y médico",
    icons: {
      icon: "/favicon.ico",
    }
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const config = await getSiteConfig();
  let faviconUrl = "/favicon.ico";

  if (config) {
    faviconUrl = config.favicon_url || "/favicon.ico";
    if (faviconUrl.startsWith("/content/")) {
      faviconUrl = `${process.env.NEXT_PUBLIC_API_URL}${faviconUrl}`;
    }
  }

  // Usamos una versión estática o el timestamp de compilación si fuera necesario, 
  // pero para desarrollo/producción es mejor evitar Date.now() en el renderizado inicial.
  const staticVersion = "1.0.4";

  return (
    <html lang="es">
      <head>
        <link rel="icon" href={`${faviconUrl}?v=${staticVersion}`} />
        <link rel="shortcut icon" href={`${faviconUrl}?v=${staticVersion}`} />
        <link rel="apple-touch-icon" href={`${faviconUrl}?v=${staticVersion}`} />
      </head>
      <body className={`${inter.className} antialiased text-slate-900`} suppressHydrationWarning>
        <Providers>
          <LayoutWrapper>
            {children}
          </LayoutWrapper>
          <WhatsappFloat />
        </Providers>
      </body>
    </html>
  );
}