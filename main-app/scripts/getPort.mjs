/**
 * 端口占用检测（Vite dev 用）
 */
import http from 'node:http'
import { findPidsOnPort } from './pidOnPort.mjs'

export const DEV_HOST = '0.0.0.0'

const MAX_PORT = 3100

function checkPortBind(host, port) {

  return new Promise((resolve) => {

    const server = http.createServer()

    server.listen(port, host, () => {

      server.close(() => resolve({ inUse: false, port }))

    })

    server.on('error', (e) => {

      server.close()
      resolve({ inUse: true, port, code: e.code })

    })

  })

}

export async function checkPortUsed(host, port) {

  const bind = await checkPortBind(host, port)

  if (bind.inUse) return { inUse: true, port, reason: 'bind' }

  const pids = findPidsOnPort(port)

  if (pids.length) return { inUse: true, port, reason: 'listen', pids }

  return { inUse: false, port }

}

/**
 * @param {string} host
 * @param {number} port
 * @param {{ used?: Set<number>, label?: string }} [options]
 */
export function getPort(host, port, options = {}) {

  const { used = new Set(), label = '' } = options
  const tag = label ? `[${label}] ` : ''

  return new Promise((resolve, reject) => {

    const tryNext = async (current) => {

      if (current > MAX_PORT) {

        reject(new Error(`${tag}未找到可用端口（已尝试至 ${MAX_PORT}）`))
        return

      }

      if (used.has(current)) {

        console.log(`${tag}> ${host}:${current} 已分配给其它应用，尝试 ${current + 1}`)
        tryNext(current + 1)
        return

      }

      const { inUse, pids, reason } = await checkPortUsed(host, current)

      if (!inUse) {

        console.log(`${tag}> ${host}:${current} 可用`)
        resolve(current)
        return

      }

      const detail = pids?.length ? ` (PID ${pids.join(', ')})` : ''
      console.log(`${tag}> ${host}:${current} is in use!${detail}${reason === 'listen' ? ' [系统检测]' : ''}`)
      const nextPort = current + 1
      console.log(`${tag}> next: ${nextPort}`)
      tryNext(nextPort)

    }

    tryNext(port)

  })

}
