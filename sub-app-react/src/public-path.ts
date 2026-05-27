/**
 * micro-app 子应用 publicPath
 *
 * - vue-cli / webpack：运行时注入 __webpack_public_path__
 * - Vite（本子应用）：dev 由 devServer 提供资源，勿访问未声明的 __webpack_public_path__
 *   生产部署到子路径时请在 vite.config 配置 `base`
 */
if (window.__MICRO_APP_ENVIRONMENT__) {

  const publicPath = window.__MICRO_APP_PUBLIC_PATH__

  if (publicPath) {

    // 仅挂到 window，避免 Vite 环境下 ReferenceError；供依赖该约定的脚本读取
    ;(window as Window & { __webpack_public_path__?: string }).__webpack_public_path__ =
      publicPath

  }

}
