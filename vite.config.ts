import { networkInterfaces } from 'node:os'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// ponytail: first non-internal IPv4, may pick a VPN adapter instead of Wi-Fi
const lanIp = Object.values(networkInterfaces())
  .flat()
  .find((n) => n?.family === 'IPv4' && !n.internal)?.address

export default defineConfig({
  define: { 'import.meta.env.VITE_LAN_IP': JSON.stringify(lanIp ?? '') },
  plugins: [vue(), vueDevTools({ launchEditor: 'code' })],
  test: {
    include: ['{src,worker}/**/*.spec.ts'],
    environment: 'node',
  },
})
