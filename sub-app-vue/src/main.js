import './public-path'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { setupElementPlus } from './plugins/element-plus'

// 修复 qspace.TWEEN 的时间源
(function fixTimeInMicroApp() {
  // 1. 获取原生 performance
  const nativePerf = window.rawWindow?.performance || window.performance;
  
  // 2. 修复 qspace.TWEEN 的时间源
  if (qspace?.TWEEN) {
    qspace.TWEEN.now = () => nativePerf.now();
    console.log('已修复 TWEEN 时间源');
  }
  
  // 3. 验证
  console.log('=== 时间同步检查 ===');
  console.log('nativePerf.now():', nativePerf.now());
  console.log('TWEEN.now():', qspace.TWEEN.now());
})();

const app = createApp(App)

setupElementPlus(app)

app.use(router).mount('#sub-vue-app')
