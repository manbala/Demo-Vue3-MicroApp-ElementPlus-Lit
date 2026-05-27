import './public-path'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { setupElementPlus } from './plugins/element-plus'

const app = createApp(App)
setupElementPlus(app)
app.use(router).mount('#sub-vue2-app')
