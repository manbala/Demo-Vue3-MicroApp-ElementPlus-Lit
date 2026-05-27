/**
 * 阻止 mousemove / 滚轮(wheel) 冒泡到 micro-app / 主应用（避免干扰 qspace 等全局指针逻辑）
 * .renderer-wrap 内不拦截，保证场景区域正常接收指针与滚轮事件
 */

export function isEventInRendererWrap(event) {

  const wrap = document.querySelector('.renderer-wrap')

  if (!wrap) {

    return false

  }

  const path = event.composedPath?.()

  if (path?.length) {

    return path.includes(wrap)

  }

  return wrap.contains(event.target)

}

/** 在冒泡阶段调用：非 renderer-wrap 区域 stopPropagation（mousemove / wheel 共用） */
export function stopBubbleOutsideRenderer(event) {

  if (isEventInRendererWrap(event)) {

    return

  }

  event.stopPropagation()

}

/** @deprecated 使用 stopBubbleOutsideRenderer */
export const stopMousemoveBubbleOutsideRenderer = stopBubbleOutsideRenderer
