import { createApp } from 'vue'
import microApp from '@micro-zoe/micro-app'
import App from './App.vue'
import router from './router'
import { setupElementPlus } from './plugins/element-plus'
import './plugins/lit-components'

microApp.start()

const app = createApp(App)

setupElementPlus(app)

app.use(router).mount('#app')
