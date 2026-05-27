<template>
  <div class="home-scene">
    <el-card shadow="never" class="page">
      <template #header>
        <span>Vue 子应用 A · 场景与 Lit 组件</span>
      </template>

      <el-text type="info" class="desc">
        渲染舞台在卡片外全宽展示；数据流参考 goods-shelf sample（adapter → qspace.core）。
        模型：<code>{{ sceneModelLabel }}</code>
      </el-text>

      <div class="lit-blocks">
        <p class="section-label">基础组件</p>
        <div class="demo-actions">
          <lit-button variant="success">子应用 A</lit-button>
          <lit-button variant="default">Lit Web Component</lit-button>
        </div>

        <p class="section-label">通用组件</p>
        <lit-switch-view-component
          :qspace="qspaceInstance"
          :buttons-enabled="switchButtonsEnabled"
          :active-view="switchActiveView"
          :switching="switchSwitching"
          @lit-switch-view-click="onSwitchViewClick"
          @lit-switch-view-complete="onSwitchViewComplete"
        />
      </div>
    </el-card>

    <div ref="rendererWrapRef" class="renderer-wrap">
      <div v-if="loadState === 'loading'" class="stage-overlay">
        <el-progress type="circle" :percentage="loadProgress" :width="72" />
        <span class="overlay-text">场景加载中…</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { SCENE_BOOT_DATA } from '../config/scene-boot'
import { useQspaceScene } from '../composables/useQspaceScene'
import { useSwitchView } from '../composables/useSwitchView'
import { resolveQspace } from '../sdk/resolve-qspace'
import { attachRendererStage, detachRendererStage } from '../utils/renderer-stage-host'

const { loadState, loadProgress, startScene } = useQspaceScene()

const qspaceInstance = resolveQspace()

const {
  switchButtonsEnabled,
  switchActiveView,
  switchSwitching,
  syncSwitchViewAfterLoad,
  onSwitchViewClick,
  onSwitchViewComplete,
} = useSwitchView(qspaceInstance, loadState)

function onCoreLoaded() {

  qspaceInstance.dollhouseCamera.setZoomLimit({
    min: 1,
    max: 4
  })

  qspaceInstance.dollhouseCamera.enableZoomControl()

  qspaceInstance.floorplanCamera.enablePanControl()

  syncSwitchViewAfterLoad()

}

const sceneModelLabel = computed(() => `${SCENE_BOOT_DATA.id} · ${SCENE_BOOT_DATA.version}`)

const rendererWrapRef = ref(null)

onMounted(() => {

  attachRendererStage(rendererWrapRef.value)

  startScene()

  qspaceInstance.core?.addEventListener('loaded', onCoreLoaded)

})

onBeforeUnmount(() => {

  qspaceInstance.core?.removeEventListener('loaded', onCoreLoaded)

  detachRendererStage()

})

</script>

<style scoped>
.home-scene {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.renderer-wrap {
  position: relative;
  width: 100%;
  height: min(52vh, 520px);
  min-height: 320px;
  overflow: hidden;
  border-radius: var(--el-border-radius-base);
  background-image: linear-gradient(180deg,#1c1c1c 5%,#474a59 54%,#5e6272 75%);
}

.stage-overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  background: rgba(0, 0, 0, 0.35);
  pointer-events: none;
}

.overlay-text {
  color: #fff;
  font-size: 13px;
}

.page {
  flex-shrink: 0;
}

.desc {
  display: block;
  margin-bottom: 1rem;
}

.lit-blocks {
  padding-top: 0.25rem;
  padding-bottom: 1.25rem;
}

.section-label {
  margin: 0 0 0.5rem;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.demo-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
  margin-bottom: 1.25rem;
}

code {
  font-size: 0.85em;
  background: var(--el-fill-color-light);
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
}
</style>

<style>
/* renderer-stage 由 JS 创建并复用，需非 scoped */
.renderer-stage {
  width: 100%;
  height: 100%;
}
</style>
