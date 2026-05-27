import { onMounted, onUnmounted } from 'vue'

/**
 * 子应用侧：注册主应用数据监听，并在 micro-app unmount / Vue 卸载时清理
 */
export function useMicroAppCleanup(appLabel, onData) {

  let dataListener = null

  function handleUnmount() {

    console.log(`[${appLabel}] 收到 micro-app unmount 事件，开始清理`)

    if (dataListener && window.microApp?.removeDataListener) {

      window.microApp.removeDataListener(dataListener)
      dataListener = null

    }

  }

  onMounted(() => {

    if (!window.microApp) {

      console.log(`[${appLabel}] 独立运行，无 micro-app 环境`)

      return

    }

    console.log(`[${appLabel}] 已挂载（micro-app 沙箱）`)

    dataListener = onData
    window.microApp.addDataListener(dataListener, true)

    window.addEventListener('unmount', handleUnmount)

  })

  onUnmounted(() => {

    console.log(`[${appLabel}] Vue 实例 onUnmounted`)

    window.removeEventListener('unmount', handleUnmount)

    handleUnmount()

  })

}
