import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({

  plugins: [react()],
  server: {

    port: Number(process.env.PORT) || 3002,
    host: true,
    cors: true,
    headers: {

      'Access-Control-Allow-Origin': '*',

    },

  },
  build: {

    outDir: 'dist',
    sourcemap: true,

  },

})
