import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

// GitHub Pages 會把站台放在 /<repo-name>/ 底下，所以 base 必須跟著 repo 名稱走。
// CI 會把 VITE_BASE 設成 /<repo-name>/；本機開發時維持 '/'。
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [vue()],
  test: {
    include: ['src/**/*.spec.ts'],
    environment: 'node',
  },
})
