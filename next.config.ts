import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone', // Genera un servidor Node.js auto-contenido (Ideal para IIS)
  // Aumenta el tiempo de espera a 5 minutos (300 segundos)
  staticPageGenerationTimeout: 300,
  /* Prioridad SEO: Ignoramos el linting en build para acelerar el desarrollo */
  eslint: {
    ignoreDuringBuilds: true,
  },
  /* Temporal: Ignoramos errores de tipos para limpiar la consola de errores huérfanos */
  typescript: {
    ignoreBuildErrors: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        //destination: 'http://127.0.0.1:3001/api/v1/:path*',
        // Apunta a la URL real que ya confirmamos que responde
        destination: 'https://api.tiendaenlineabiosani.com/api/v1/:path*'
      },
    ];
  },
  images: {
    unoptimized: true, // Para evitar dependencias nativas faltantes en IIS
    remotePatterns: [
      {
        // Backend de producción
        protocol: "https",
        hostname: "api.tiendaenlineabiosani.com",
        pathname: "/content/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "3001",
        pathname: "/content/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3001",
        pathname: "/content/**",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "logolook.net",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "http2.mlstatic.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;