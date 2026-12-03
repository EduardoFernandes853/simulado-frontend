import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: { enabled: true },
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png'],
      workbox: {
        // o aluno não precisa baixar a área do professor em segundo plano
        globIgnores: ['**/professor-*.js'],
        runtimeCaching: [
          {
            urlPattern: ({ url }: { url: URL }) => /\/assets\/professor-[^/]*\.js$/.test(url.pathname),
            handler: 'CacheFirst', // arquivo com hash no nome nunca muda
            options: { cacheName: 'area-professor', expiration: { maxEntries: 5 } },
          },
        ],
      },
      manifest: {
        name: 'Plataforma de Simulado Digital - IFPA',
        short_name: 'Simulado IFPA',
        description: 'Simulados e banco de questões do IFPA Campus Tucuruí',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        theme_color: '#15803d',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  build: {
    manifest: true, // o orçamento lê dist/.vite/manifest.json
    rolldownOptions: {
      output: {
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
            { name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/, priority: 20 },
            { name: 'professor', test: /src[\\/]professor[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
});