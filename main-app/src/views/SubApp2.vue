<template>
  <el-card shadow="never" class="sub-container">
    <template #header>
      <div class="card-header">
        <span>嵌入子应用</span>
        <el-text type="info" size="small">
          <code>sub-app-react</code> · {{ SUB_APP_2_URL }}
        </el-text>
      </div>
    </template>

    <el-alert
      v-if="loadError"
      :title="loadError"
      type="error"
      show-icon
      :closable="false"
      class="error-alert"
    />

    <micro-app
      iframe
      v-if="showMicro"
      :name="MICRO_APP_NAME"
      disable-scopecss
      :url="SUB_APP_2_URL"
      baseroute="/sub-app-2"
      :data="microData"
      @beforemount="onBeforemount"
      @mounted="onMicroMounted"
      @unmount="onUnmount"
      @datachange="onDataChange"
      @error="onError"
    />
  </el-card>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { SUB_APP_2_URL } from '@/config/subApps'
import { useMicroAppLifecycle } from '@/composables/useMicroAppLifecycle'

const MICRO_APP_NAME = 'sub-app-2'
const { onBeforemount, onMounted: onMicroMounted, onUnmount } = useMicroAppLifecycle(MICRO_APP_NAME)

/** 等父页面挂载后再渲染 micro-app，避免 createTreeWalker 竞态 */
const showMicro = ref(false)
onMounted(() => {

  showMicro.value = true

})

const microData = ref({

  from: 'main-app',
  message: '你好，React 子应用 B！',
  time: new Date().toLocaleString(),

})

const loadError = ref('')

function onDataChange(e: CustomEvent) {

  console.log('[主应用] 收到 React 子应用 B 数据:', e.detail.data)

}

function onError() {

  loadError.value =
    '子应用无法连接。请分别在 sub-app-vue、sub-app-react 目录执行 npm run dev（端口 3001/3002），不要只运行 main-app。'

}
</script>

<style scoped>
.sub-container {
  min-height: 420px;
}

.card-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.error-alert {
  margin-bottom: 1rem;
}

micro-app {
  display: block;
  min-height: 360px;
}
</style>
