# 第三方静态库（main-app）

Vite 会将 `public/` 下的文件原样映射到站点根路径。

## 用法

将 `.js` / `.css` 等文件放在本目录，例如：

```
public/lib/
  three/
    three.min.js
  qspace/
    qspace.js
```

在 `index.html` 或页面中引用（路径以 `/lib/` 开头）：

```html
<script src="/lib/qspace/qspace.js"></script>
<link rel="stylesheet" href="/lib/xxx/xxx.css" />
```

## 说明

- 适合不参与打包的 UMD / 全局脚本（如 THREE、Qspace SDK）。
- 仍可通过 npm 安装的依赖优先走 `import`，不必放这里。
- 开发、构建后路径一致，无需改 `vite.config`。
