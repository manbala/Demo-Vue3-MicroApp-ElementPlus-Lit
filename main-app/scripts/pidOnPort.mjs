import { execSync } from 'node:child_process'

/** 查找监听指定端口的 PID 列表（跨平台） */
export function findPidsOnPort(port) {

  const pids = new Set()

  if (process.platform === 'win32') {

    try {

      const out = execSync('netstat -ano', { encoding: 'utf8', windowsHide: true })
      const re = new RegExp(`[\\.:]${port}\\s+.*?LISTENING\\s+(\\d+)`, 'i')

      for (const line of out.split('\n')) {

        const m = line.match(re)

        if (m) pids.add(Number(m[1]))

      }

    } catch {

      // ignore

    }

    return [...pids]

  }

  try {

    const out = execSync(`lsof -nP -iTCP:${port} -sTCP:LISTEN -t`, {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore'],
    })

    for (const line of out.trim().split('\n')) {

      const pid = Number(line.trim())

      if (pid) pids.add(pid)

    }

  } catch {

    // ignore

  }

  return [...pids]

}
