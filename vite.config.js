import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'],
      manifest: {
        name: 'Edu Reels',
        short_name: 'EduReels',
        description: 'Micro-learning reels with transcripts.',
        start_url: '/',
        display: 'standalone',
        background_color: '#0b0b0f',
        theme_color: '#0b0b0f',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.origin === 'https://api.jsonbin.io',
            handler: 'NetworkFirst',
            options: { cacheName: 'jsonbin-cache', networkTimeoutSeconds: 4 }
          },
          {
            // YouTube iframe & media
            urlPattern: ({ url }) => url.hostname.endsWith('youtube.com') || url.hostname.endsWith('ytimg.com') || url.hostname.endsWith('youtube-nocookie.com'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'youtube-cache' }
          }
        ]
      }
    })
  ],
  server: { port: 5173 }
})
