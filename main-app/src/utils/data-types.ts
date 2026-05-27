/**
 * 数据类型校验（精简版，供场景数据适配使用）
 */

export function isObj(data: unknown, cmd?: string): data is Record<string, unknown> {

  if (Object.prototype.toString.call(data) === '[object Object]') {

    return true

  }

  if (cmd) {

    console.error(`${cmd} is not object`)

  }

  return false

}
