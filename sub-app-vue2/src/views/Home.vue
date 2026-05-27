<template>
  <el-card shadow="never" class="page">
    <template #header>
      <span>Vue 子应用 B · 首页</span>
    </template>

    <el-text class="desc">
      子应用 B 使用 <code>@qverse/lit-components</code> 公共按钮：
    </el-text>

    <div class="actions">
      <lit-button variant="primary">子应用 B</lit-button>
      <lit-button variant="default">Lit Web Component</lit-button>
    </div>
  </el-card>
</template>

<style scoped>
.desc {
  display: block;
  margin-bottom: 1rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

code {
  font-size: 0.85em;
  background: var(--el-fill-color-light);
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
}
</style>
