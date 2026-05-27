/*
 * @Description: Qspace 场景启动（参考 goods-shelf sample/src/main.js）
 */

import { ref } from 'vue'
import { SCENE_BOOT_DATA } from '../config/scene-boot'
import { loadAdaptedSceneData } from '../manager/scan-scene-init'

const loadState = ref('idle')
const loadProgress = ref(0)

let sceneStarted = false
let sceneLoadedOnce = false

function assertSdk() {

  if (!globalThis.THREE) {

    throw new Error('THREE 未加载')

  }

  if (!globalThis.qspace?.core) {

    throw new Error('qspace 未加载')

  }

}

function initCoreConfig() {

  qspace.core.initConfig({

    antialias: false,
    render_alpha: true,

  })

}

async function startScene() {

  if (sceneStarted) {

    if (sceneLoadedOnce) {

      loadState.value = 'loaded'
      loadProgress.value = 100

    }

    return

  }

  const stage = document.getElementById('renderer-stage')

  if (!stage) {

    console.error('[子应用 A] 未找到渲染容器 #renderer-stage')

    return

  }

  try {

    assertSdk()
    sceneStarted = true
    loadState.value = 'loading'

    initCoreConfig()

    const adaptedData = await loadAdaptedSceneData(SCENE_BOOT_DATA)

    qspace.core.initData(adaptedData)

    qspace.core.beginRender({

      onProgress: (data) => {

        const percent = Math.round((data?.progress ?? 0) * 100)

        loadProgress.value = Number.isFinite(percent) ? percent : 0

      },
      onLoaded: () => {

        sceneLoadedOnce = true
        loadState.value = 'loaded'
        loadProgress.value = 100

      },

    })

  } catch (err) {

    console.error('[子应用 A] 场景启动失败', err)
    sceneStarted = false

  }

}

/** 子应用真正卸载时调用（勿在首页 ↔ 关于 路由切换时调用） */
export function stopQspaceScene() {

  if (globalThis.qspace?.core?.stopRender) {

    try {

      qspace.core.stopRender()

    } catch {

      // 销毁阶段忽略

    }

  }

  sceneStarted = false
  sceneLoadedOnce = false
  loadState.value = 'idle'
  loadProgress.value = 0

}

export function useQspaceScene() {

  return {

    loadState,
    loadProgress,
    startScene,

  }

}
