/*
 * @Description: Lit 切换视图组件按钮状态（切换逻辑在 lit-switch-view-component 内调 qspace）
 */

import { ref, watch } from 'vue'

function readQspaceViewMode(qspace) {

  try {

    const view = qspace?.view

    if (!view) return ''

    return String(view.mode ?? '').toLowerCase()

  } catch {

    return ''

  }

}

function normalizeSwitchViewMode(mode) {

  const raw = String(mode ?? '').toLowerCase()

  if (raw === 'panorama' || raw === 'dollhouse' || raw === 'floorplan') {

    return raw

  }

  return ''

}

/**
 * @param {any} qspace
 * @param {import('vue').Ref<string>} [loadState] useQspaceScene 的 loadState
 */
export function useSwitchView(qspace, loadState) {

  const switchButtonsEnabled = ref(false)
  const switchActiveView = ref('')
  const switchSwitching = ref(false)

  function syncSwitchViewAfterLoad() {

    switchButtonsEnabled.value = true
    switchSwitching.value = false
    switchActiveView.value = normalizeSwitchViewMode(readQspaceViewMode(qspace))

  }

  if (loadState) {

    watch(loadState, (state) => {

      if (state === 'loaded') {

        syncSwitchViewAfterLoad()

      }

    })

  }

  function onSwitchViewClick(e) {

    const view = normalizeSwitchViewMode(e.detail?.view)

    if (!view || switchSwitching.value || switchActiveView.value === view) {

      return

    }

    switchSwitching.value = true

  }

  function onSwitchViewComplete(e) {

    const view = normalizeSwitchViewMode(e.detail?.view)

    if (!view) {

      switchSwitching.value = false
      return

    }

    switchActiveView.value = view
    switchSwitching.value = false

  }

  return {

    switchButtonsEnabled,
    switchActiveView,
    switchSwitching,
    syncSwitchViewAfterLoad,
    onSwitchViewClick,
    onSwitchViewComplete,

  }

}
