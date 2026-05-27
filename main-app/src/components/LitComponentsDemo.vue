<template>
  <el-card shadow="never" class="lit-demo">
    <template #header>
      <span>Lit 公共组件</span>
      <el-text type="info" size="small">@qverse/lit-components</el-text>
    </template>

    <el-text type="info" class="intro">
      基于
      <a href="https://github.com/lit/lit" target="_blank" rel="noopener">Lit</a>
      的 Web Component；若页面已配置 Element Plus 的 <code>--el-*</code> 变量，Lit 组件会自动跟随。
    </el-text>

    <div class="lit-blocks">
      <p class="section-label">基础组件</p>
      <div class="demo-actions">
        <lit-button variant="primary" @click="onClick" @lit-click="onLitClick">
          主要按钮
        </lit-button>
        <lit-button variant="success">成功</lit-button>
        <lit-button variant="default">默认</lit-button>
        <lit-button variant="danger" disabled>禁用</lit-button>
      </div>

      <p class="section-label">通用组件</p>
      <lit-switch-view-component
        buttons-enabled
        active-view="panorama"
        @lit-switch-view-click="onViewSwitch"
      />
    </div>
  </el-card>
</template>

<script setup lang="ts">

import { ElMessage } from 'element-plus'

function onClick() {

  ElMessage.success('lit-button @click')

}

function onLitClick(e: CustomEvent<{ payload?: { variant?: string } }>) {

  ElMessage.info(`lit-click · variant=${e.detail?.payload?.variant ?? '-'}`)

}

function onViewSwitch(e: CustomEvent<{ view?: string }>) {

  ElMessage.success(`切换视图 · ${e.detail?.view ?? '-'}`)

}

</script>

<style scoped>
.intro {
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

a {
  color: var(--el-color-primary);
}
</style>
