import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    // Increase warning threshold (pdfjs-dist is inherently large)
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        // Manual code-splitting using function form (required for Vite 8 / rolldown)
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@google/generative-ai')) return 'gemini-sdk'
            if (id.includes('@supabase')) return 'supabase-sdk'
            if (id.includes('framer-motion')) return 'framer-motion'
            if (id.includes('lucide-react')) return 'lucide-react'
            if (id.includes('react-dom') || id.includes('react-router')) return 'react-vendor'
            if (id.includes('react')) return 'react-vendor'
            if (id.includes('pdfjs-dist')) return 'pdfjs'
          }
        }
      }
    }
  }
})
