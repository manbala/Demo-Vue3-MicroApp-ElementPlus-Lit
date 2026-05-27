/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}

declare const __SUB_APP_1_URL__: string | undefined
declare const __SUB_APP_2_URL__: string | undefined

interface ImportMetaEnv {
  readonly VITE_PORT: string
  readonly VITE_SUB_APP_1_URL: string
  readonly VITE_SUB_APP_2_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** index.html 通过 /lib/THREE.js 注入 */
declare const THREE: {
  Quaternion: new (
    x: number,
    y: number,
    z: number,
    w: number,
  ) => {
    x: number
    y: number
    z: number
    w: number
    multiply: (q: unknown) => {
      x: number
      y: number
      z: number
      w: number
    }
    setFromAxisAngle: (axis: unknown, angle: number) => unknown
  }
  Vector3: new (x: number, y: number, z: number) => unknown
  MathUtils: {
    degToRad: (deg: number) => number
  }
}
