import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === 'production';
// Forzamos que apunte a local para pruebas de rendimiento en modo producción local
const apiDestination = 'http://127.0.0.1:3001/api/v1/:path*';

const nextConfig: NextConfig = {
  output: 'standalone', // Genera un servidor Node.js auto-contenido (Ideal para IIS)
  // Aumenta el tiempo de espera a 5 minutos (300 segundos)
  staticPageGenerationTimeout: 300,
  /* Prioridad SEO: Ignoramos el linting en build para acelerar el desarrollo */
  eslint: {
    ignoreDuringBuilds: true,
  },
  /* TypeScript checks re-activado: Errores legacy resueltos */
  typescript: {
    ignoreBuildErrors: false,
  },
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: apiDestination,
      },
    ];
  },
  images: {
    unoptimized: false, // Optimización activada (requiere sharp en producción)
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