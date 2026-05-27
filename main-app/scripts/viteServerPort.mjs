import { getPort, DEV_HOST } from './getPort.mjs'

export async function resolveServerPort(env, defaultPort, host = DEV_HOST) {

  const preferred = Number(env.VITE_PORT) || defaultPort
  const port = await getPort(host, preferred)

  if (port !== preferred) {

    console.log(`\n[Vite] 端口 ${preferred} 被占用，已切换至 ${port}\n`)

  }

  return port

}

export function parsePortFromUrl(url, fallback) {

  if (!url) return fallback

  try {

    const p = new URL(url).port

    return p ? Number(p) : fallback

  } catch {

    return fallback

  }

}
