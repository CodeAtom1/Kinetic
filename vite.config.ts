import { existsSync, readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// HTTPS is used when certs/ exists (see README, "Open it on your iPhone").
const https =
  existsSync('certs/cert.pem') && existsSync('certs/key.pem')
    ? { cert: readFileSync('certs/cert.pem'), key: readFileSync('certs/key.pem') }
    : undefined

// Saved data belongs to the exact address, so the ports are fixed.
const server = { host: true, strictPort: true, https, allowedHosts: ['.local'] }

export default defineConfig({
  server: { ...server, port: 5173 },
  preview: { ...server, port: 4173 },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Kinetic',
        short_name: 'Kinetic',
        description: 'Personal health tracker',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        background_color: '#0E1014',
        theme_color: '#0E1014',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,woff2,png,jpg,svg}'] },
    }),
  ],
})
