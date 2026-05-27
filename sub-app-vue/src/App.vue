<template>
  <div
    class="sub-app"
    @mousemove="stopBubbleOutsideRenderer"
    @wheel="stopBubbleOutsideRenderer"
  >
    <div class="header-row sub-app-header">
      <el-tag type="success" effect="dark">Vue 子应用 A</el-tag>
      <el-tag type="info" size="small">vue-cli / webpack</el-tag>
      <el-tag v-if="isMicro" type="success" size="small">micro-app 沙箱</el-tag>
      <el-tag v-else type="info" size="small">独立运行</el-tag>
    </div>

    <el-menu mode="horizontal" :default-active="activeMenu" router class="sub-nav">
      <el-menu-item index="/">首页</el-menu-item>
      <el-menu-item index="/about">关于</el-menu-item>
    </el-menu>

    <el-alert
      v-if="mainData"
      title="主应用下发数据"
      type="success"
      :closable="false"
      show-icon
      class="data-panel"
    >
      <pre class="data-pre">{{ JSON.stringify(mainData, null, 2) }}</pre>
      <el-button type="success" :icon="Promotion" size="small" @click="sendToMain">
        向主应用发送数据
      </el-button>
    </el-alert>

    <RouterView />
  </div>
</template>

<script setup>
import { computed, onBeforeMount, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Promotion } from '@element-plus/icons-vue'
import { useMicroAppCleanup } from './composables/useMicroAppCleanup'
import { stopQspaceScene } from './composables/useQspaceScene'
import { stopBubbleOutsideRenderer } from './utils/block-mousemove-bubble'

const APP_LABEL = 'sub-app-vue'
const router = useRouter()
const route = useRoute()
const mainData = ref(null)
const isMicro = !!window.__MICRO_APP_ENVIRONMENT__

const activeMenu = computed(() => route.path || '/')

onBeforeMount(async () => {

  // 在子页面渲染前注册 Lit，避免 micro-app 样式隔离遍历 Shadow DOM 触发 createTreeWalker 报错
  await import('@qverse/lit-components')

})

useMicroAppCleanup(APP_LABEL, (data) => {

  mainData.value = data

  if (data.path && typeof data.path === 'string') {

    router.push(data.path)

  }

})

onUnmounted(() => {

  stopQspaceScene()

})

function sendToMain() {

  window.microApp?.dispatch({

    from: APP_LABEL,
    message: 'Vue 子应用 A 已收到主应用数据',
    time: new Date().toLocaleString(),

  })

}
</script>

<style scoped>
.sub-app {
  padding: 1.25rem 1.5rem;
}

.header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.sub-app-header {
  margin-bottom: 0.25rem;
}

.sub-nav {
  margin: 0.75rem 0 1rem;
  border-bottom: none;
}

.data-panel {
  margin-bottom: 1rem;
}

.data-pre {
  margin: 0.5rem 0;
  font-size: 0.8rem;
  overflow: auto;
  background: var(--el-fill-color-light);
  padding: 0.5rem;
  border-radius: var(--el-border-radius-base);
}
</style>
