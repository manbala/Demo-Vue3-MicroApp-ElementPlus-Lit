/**
 * 主应用入口：初始化微前端运行时、Vue 应用及全局插件
 */

import { createApp } from 'vue'
import microApp from '@micro-zoe/micro-app'
import App from './App.vue'
import router from './router'
import { setupElementPlus } from './plugins/element-plus'
// 注册 Lit Web Components（@qverse/lit-components），供主应用及子应用共用
import './plugins/lit-components'

// 启动 micro-app 微前端框架（须在挂载子应用前调用）
microApp.start()

const app = createApp(App)

// 注册 Element Plus（含中文 locale）
setupElementPlus(app)

// 挂载路由并渲染到 #app
app.use(router).mount('#app')
