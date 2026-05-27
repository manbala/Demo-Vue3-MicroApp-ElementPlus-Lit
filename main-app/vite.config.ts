import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { resolveServerPort, parsePortFromUrl } from './scripts/viteServerPort.mjs'
import { getPort, DEV_HOST } from './scripts/getPort.mjs'

const litPathName = 'qverse-lit-components'

const mainAppRoot = fileURLToPath(new URL('.', import.meta.url))
const litPkgRoot = fileURLToPath(new URL(`../${litPathName}`, import.meta.url))

export default defineConfig(async ({ mode }) => {

  const env = loadEnv(mode, process.cwd(), '')
  const preferredMain = Number(env.VITE_PORT) || 3000
  const preferredApp1 =
    parsePortFromUrl(env.VITE_SUB_APP_1_URL, 0) || Number(env.VITE_APP_1_PORT) || 3001
  const preferredApp2 =
    parsePortFromUrl(env.VITE_SUB_APP_2_URL, 0) || Number(env.VITE_APP_2_PORT) || 3002

  const port = await resolveServerPort(env, preferredMain, DEV_HOST)

  let subApp1Url = env.VITE_SUB_APP_1_URL || `http://localhost:${preferredApp1}/`
  let subApp2Url = env.VITE_SUB_APP_2_URL || `http://localhost:${preferredApp2}/`

  if (!env.VITE_SUB_APP_1_URL) {

    const used = new Set<number>([port])
    let app1Port = await getPort(DEV_HOST, preferredApp1)

    while (used.has(app1Port)) app1Port = await getPort(DEV_HOST, app1Port + 1)

    used.add(app1Port)
    let app2Port = await getPort(DEV_HOST, preferredApp2)

    while (used.has(app2Port)) app2Port = await getPort(DEV_HOST, app2Port + 1)

    subApp1Url = `http://localhost:${app1Port}/`
    subApp2Url = `http://localhost:${app2Port}/`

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

      __SUB_APP_1_URL__: JSON.stringify(subApp1Url),
      __SUB_APP_2_URL__: JSON.stringify(subApp2Url),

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
        ignored: ['**/node_modules/**', `!**/${litPathName}/**`],

      },

    },
    optimizeDeps: {

      exclude: ['@qverse/lit-components'],

    },

  }

})
