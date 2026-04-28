/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Désactiver standalone sur Render pour éviter les problèmes de fichiers statiques
  ...(process.env.RENDER ? {} : { output: 'standalone' }),
  // Optimisations production
  compress: true,
  poweredByHeader: false,
  // Désactiver ESLint pendant le build en production (Render)
  eslint: {
    ignoreDuringBuilds: process.env.NODE_ENV === 'production',
  },
  // Désactiver TypeScript strict pendant le build (les erreurs sont déjà vérifiées)
  typescript: {
    ignoreBuildErrors: false, // Garder les erreurs TypeScript pour le build
  },
  images: {
    domains: ['localhost'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    // Optimisation images
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
  // Optimisations build
  swcMinify: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(self), microphone=(self), geolocation=()',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
