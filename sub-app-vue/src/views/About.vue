<template>
  <el-card shadow="never">
    <template #header>
      <span>Vue 子应用 · 关于</span>
    </template>
    <el-descriptions :column="1" border>
      <el-descriptions-item label="路由 base">
        <el-tag size="small">__MICRO_APP_BASE_ROUTE__</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="嵌入主应用时">
        <el-tag type="success" size="small">/sub-app-1</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="组件库">
        Element Plus、@qverse/lit-components
      </el-descriptions-item>
    </el-descriptions>
  </el-card>
</template>
