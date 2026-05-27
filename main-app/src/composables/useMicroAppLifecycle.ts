/** 主应用侧：micro-app 生命周期日志（开发环境可在控制台观察 destroy 是否生效） */
export function useMicroAppLifecycle(appName: string) {

  const tag = `[主应用][${appName}]`

  function onBeforemount(e: Event) {

    console.log(`${tag} beforemount`, (e as CustomEvent).detail)

  }

  function onMounted(e: Event) {

    console.log(`${tag} mounted`, (e as CustomEvent).detail)

  }

  function onUnmount() {

    console.log(`${tag} unmount`)

  }

  function onAfterhidden() {

    console.log(`${tag} afterhidden（keep-alive 隐藏时才会触发）`)

  }

  return { onBeforemount, onMounted, onUnmount, onAfterhidden }

}
