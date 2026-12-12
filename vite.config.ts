import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'development-refresh',
      apply: 'serve',
      transformIndexHtml(html) {
        return html.replace(/<meta\s+http-equiv="Content-Security-Policy"[^>]*>/, '')
      },
    },
  ],
  test: { include: ['tests/**/*.test.ts'] },
})
