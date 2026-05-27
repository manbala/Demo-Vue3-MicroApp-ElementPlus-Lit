/**
 * 从当前子应用运行上下文解析 qspace（由子应用负责，公共库不猜全局）
 */
export function resolveQspace() {

  const w = window

  if (w.qspace) {

    return w.qspace

  }

  if (w.rawWindow?.qspace) {

    return w.rawWindow.qspace

  }

  const fromHost = w.microApp?.getData?.()?.qspace

  if (fromHost) {

    return fromHost

  }

  return null

}
