/**
 * 阻止 mousemove / 滚轮(wheel) 冒泡到 document（避免干扰 qspace 等全局指针逻辑）
 * .renderer-wrap 内不拦截；子应用在 iframe 内自有 .renderer-wrap，主应用侧通常查不到则拦截主应用区域冒泡
 */

export function isEventInRendererWrap(event: Event): boolean {

  const wrap = document.querySelector('.renderer-wrap')

  if (!wrap) {

    return false

  }

  const path = event.composedPath?.()

  if (path?.length) {

    return path.includes(wrap)

  }

  return wrap.contains(event.target as Node)

}

/** 在冒泡阶段调用：非 renderer-wrap 区域 stopPropagation（mousemove / wheel 共用） */
export function stopBubbleOutsideRenderer(event: Event): void {

  if (isEventInRendererWrap(event)) {

    return

  }

  event.stopPropagation()

}

/** @deprecated 使用 stopBubbleOutsideRenderer */
export const stopMousemoveBubbleOutsideRenderer = stopBubbleOutsideRenderer
