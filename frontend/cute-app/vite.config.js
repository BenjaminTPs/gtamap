import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  server: { host: true },
  plugins: [
    vue(),
    tailwindcss(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png', 'icon_1024.png'],
      manifest: {
        name: 'Kiwis 🥝',
        short_name: 'Kiwis 🥝',
        description: 'Petite appli sympa pour nous deux !',
        lang: 'fr',
        start_url: '/gtamap/',
        scope: '/gtamap/',
        display: 'standalone',
        background_color: '#ebe3d3',
        theme_color: '#231f1a',
        icons: [
          {
            src: '/gtamap/icon_1024.png',
            sizes: '1024x1024',
            type: 'image/png',
          },
          {
            src: '/gtamap/icon_1024.png',
            sizes: '1024x1024',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  base: '/gtamap/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})