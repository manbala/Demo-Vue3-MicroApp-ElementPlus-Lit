/**
 * 首页渲染舞台 DOM 复用：离开路由时挂到隐藏容器，回到首页再挂回 .renderer-wrap
 */

let stageEl = null
let parkingEl = null

function preventRendererWheelDefault(event) {

  event.preventDefault()

}

export function ensureRendererStage() {

  if (!stageEl) {

    stageEl = document.createElement('div')
    stageEl.id = 'renderer-stage'
    stageEl.className = 'renderer-stage'
    stageEl.addEventListener('wheel', preventRendererWheelDefault, { passive: false })

  }

  return stageEl

}

/**
 * @param {HTMLElement} container 一般为 Home 的 .renderer-wrap
 */
export function attachRendererStage(container) {

  if (!container) {

    return null

  }

  const stage = ensureRendererStage()

  if (stage.parentElement !== container) {

    container.appendChild(stage)

  }

  return stage

}

/** 离开首页：保留节点，不销毁 qspace 画布 */
export function detachRendererStage() {

  if (!stageEl) {

    return

  }

  if (!parkingEl) {

    parkingEl = document.createElement('div')
    parkingEl.id = 'renderer-stage-parking'
    parkingEl.setAttribute('aria-hidden', 'true')
    parkingEl.style.display = 'none'
    document.body.appendChild(parkingEl)

  }

  if (stageEl.parentElement !== parkingEl) {

    parkingEl.appendChild(stageEl)

  }

}

export function hasRendererStage() {

  return !!stageEl

}
