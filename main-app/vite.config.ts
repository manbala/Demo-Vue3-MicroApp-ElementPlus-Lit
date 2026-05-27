import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { resolveServerPort, parsePortFromUrl } from './scripts/viteServerPort.mjs'
import { getPort, DEV_HOST } from './scripts/getPort.mjs'

const mainAppRoot = fileURLToPath(new URL('.', import.meta.url))
const litPkgRoot = fileURLToPath(new URL('../lit-compoent', import.meta.url))

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const preferredMain = Number(env.VITE_PORT) || 3000
  const preferredVue =
    parsePortFromUrl(env.VITE_SUB_VUE_URL, 0) || Number(env.VITE_VUE_PORT) || 3001
  const preferredVue2 =
    parsePortFromUrl(env.VITE_SUB_VUE2_URL, 0) || Number(env.VITE_VUE2_PORT) || 3002

  const port = await resolveServerPort(env, preferredMain, DEV_HOST)

  let subVueUrl = env.VITE_SUB_VUE_URL || `http://localhost:${preferredVue}/`
  let subVue2Url = env.VITE_SUB_VUE2_URL || `http://localhost:${preferredVue2}/`

  if (!env.VITE_SUB_VUE_URL) {
    const used = new Set<number>([port])
    let vuePort = await getPort(DEV_HOST, preferredVue)
    while (used.has(vuePort)) vuePort = await getPort(DEV_HOST, vuePort + 1)
    used.add(vuePort)
    let vue2Port = await getPort(DEV_HOST, preferredVue2)
    while (used.has(vue2Port)) vue2Port = await getPort(DEV_HOST, vue2Port + 1)
    subVueUrl = `http://localhost:${vuePort}/`
    subVue2Url = `http://localhost:${vue2Port}/`
  }

  return {
    plugins: [
      vue({
        template: {
          compilerOptions: {
            // micro-app 为 Web Component，非 Vue 组件
            isCustomElement: (tag) =>
              /^micro-app(-\S+)?$/i.test(tag) || /^lit-[\w-]+$/.test(tag),
          },
        },
      }),
    ],
    resolve: {
      alias: [
        // 仅匹配包入口，勿用前缀 alias（否则会误伤子路径）
        ...(mode === 'development'
          ? [
              {
                find: /^@qverse\/lit-components$/,
                replacement: `${litPkgRoot}/src/index.ts`,
              },
            ]
          : []),
        {
          find: /^@\//,
          replacement: `${mainAppRoot}/src/`,
        },
      ],
    },
    define: {
      __SUB_VUE_URL__: JSON.stringify(subVueUrl),
      __SUB_VUE2_URL__: JSON.stringify(subVue2Url),
    },
    server: {
      host: true,
      port,
      strictPort: false,
      open: false,
      fs: {
        // 自定义 allow 时需包含主应用根目录，否则 index.html 无法访问
        allow: [mainAppRoot, litPkgRoot],
      },
      watch: {
        // 监听本地 lit 包变更
        ignored: ['**/node_modules/**', '!**/lit-compoent/**'],
      },
    },
    optimizeDeps: {
      exclude: ['@qverse/lit-components'],
    },
  }
})
