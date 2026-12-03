import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import contentApiPlugin from './vite.content-api.js'

export default defineConfig(({ command }) => ({
  plugins: [react(), contentApiPlugin()],
  
  base: command === 'build' ? '/GYM-LIFE-FITNESS/' : '/',
  server: { host: true },
}))