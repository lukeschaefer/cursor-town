import { defineConfig } from 'vite'
import path from 'path'

export default defineConfig({
  resolve: {
    alias: {
      '@cursor-town/shared': path.resolve(__dirname, '../shared/src'),
    },
  },
})
