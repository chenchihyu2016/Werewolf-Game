import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

export default defineConfig({
  plugins: [vue(), vueDevTools({ launchEditor: 'code' })],
  test: {
    include: ['{src,worker}/**/*.spec.ts'],
    environment: 'node',
  },
})
