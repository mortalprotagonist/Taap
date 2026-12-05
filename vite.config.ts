import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // "/" for local dev and Vercel. GitHub Pages sets VITE_BASE=/<repo-name>/
  const base = env.VITE_BASE || '/'

  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.png', 'apple-touch-icon.png', 'logo.svg'],
        manifest: {
          name: 'Taap – Task Tracker',
          short_name: 'Taap',
          description: 'Track your tasks and projects, online or offline.',
          theme_color: '#FBF5EF',
          background_color: '#FBF5EF',
          display: 'standalone',
          start_url: base,
          scope: base,
          icons: [
            { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,png,svg,woff2}'],
          importScripts: ['notification-click.js'],
        },
      }),
    ],
    build: { chunkSizeWarningLimit: 1100 },
  }
})
