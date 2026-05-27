export type MicroAppMainData = {

  from?: string
  message?: string
  time?: string
  path?: string

}

declare global {

  interface Window {

    __MICRO_APP_ENVIRONMENT__?: boolean
    __MICRO_APP_PUBLIC_PATH__?: string
    __MICRO_APP_BASE_ROUTE__?: string
    microApp?: {

      addDataListener: (cb: (data: MicroAppMainData) => void, autoTrigger?: boolean) => void
      removeDataListener: (cb: (data: MicroAppMainData) => void) => void
      dispatch: (data: Record<string, unknown>) => void

    }

  }

}

export {}
