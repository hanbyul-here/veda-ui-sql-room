import { defineConfig } from 'vite'
import path from 'path';
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // to work with Node specific methods called by veda ui
      stream: 'stream-browserify',
      buffer: 'buffer',
      '~uswds': path.resolve(__dirname, 'node_modules/@uswds/uswds'),
    },

  },
  // Need Vite v6 (not v7) for uswds compile
    css: {
      preprocessorOptions: {
        scss: {
          api: "legacy",
          includePaths: [
          "node_modules/@uswds/uswds/packages", 
          'node_modules/@uswds/uswds/dist'
          ],
        },
      },
  },
  define: {
    global: {}
  }
})
