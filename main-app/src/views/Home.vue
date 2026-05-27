<template>
  <div class="home">
    <el-page-header>
      <template #content>
        <span class="page-title">欢迎使用 micro-app 示例</span>
      </template>
    </el-page-header>

    <el-text type="info" class="intro">
      本仓库包含一个主应用和两个 Vue 子应用。顶部导航可切换子应用；跨应用公共组件使用 Lit（lit-*）。
    </el-text>

    <LitComponentsDemo class="lit-demo" />
  </div>
</template>

<script setup lang="ts">
import LitComponentsDemo from '@/components/LitComponentsDemo.vue'
</script>

<style scoped>
.home {
  max-width: 960px;
}

.page-title {
  font-size: 1.25rem;
  font-weight: 600;
}

.intro {
  display: block;
  margin: 1rem 0 1.25rem;
}

.lit-demo {
  margin-bottom: 1.25rem;
}
</style>
