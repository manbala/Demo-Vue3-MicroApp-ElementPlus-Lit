# micro-app 微前端示例

基于 [@micro-zoe/micro-app](https://github.com/jd-opensource/micro-app) 的示例仓库：**四个独立项目目录**，无根级 `package.json`。主应用作为基座嵌入两个 Vue 子应用，跨应用复用 Lit 公共组件库与 Element Plus。

更完整的排错与历史问题见 [注意事项.md](./注意事项.md)。

---

## 总览

| 目录 | 包名 / 角色 | 技术栈 | 默认端口 | 说明 |
|------|-------------|--------|----------|------|
| `main-app/` | 主应用（基座） | Vue 3 + Vite + TypeScript | 3000 | 导航、嵌入子应用、Lit 组件演示 |
| `sub-app-vue/` | 子应用 A | Vue 3 + vue-cli (webpack) | 3001 | **Qspace 3D 场景** + Lit 切换视图等业务演示 |
| `sub-app-vue2/` | 子应用 B | Vue 3 + vue-cli (webpack) | 3002 | 轻量子应用，主要演示 Lit / 通信（无 3D 场景） |
| `lit-compoent/` | `@qverse/lit-components` | Lit 3 + Vite lib | — | 公共 Web Component，被三个应用 `file:` 引用 |

> **命名说明**：`sub-app-vue2` 表示「第二个 Vue 子应用」，运行时同为 **Vue 3**，并非 Vue 2 项目。

```
┌─────────────────────────────────────────────────────────────┐
│  main-app (3000)                                            │
│  micro-app · Element Plus · @qverse/lit-components          │
│  ┌─────────────────────┐  ┌─────────────────────┐           │
│  │ /vue/*  iframe      │  │ /vue2/*  iframe     │           │
│  │ sub-app-vue (3001)  │  │ sub-app-vue2 (3002) │           │
│  │ Qspace + Lit 场景   │  │ Lit 按钮演示        │           │
│  └─────────────────────┘  └─────────────────────┘           │
└─────────────────────────────────────────────────────────────┘
         ▲                              ▲
         └──────── lit-compoent (npm 本地包) ────────┘
```

各目录各自 `package.json`，**在对应目录内**执行 `npm install`、`npm run dev`、`npm run build`。

---

## 一、main-app（主应用）

**定位**：微前端基座，负责路由、子应用加载与主站 UI。

| 项 | 内容 |
|----|------|
| 框架 | Vue 3.5、Vue Router 4、Vite 6、TypeScript |
| 微前端 | `@micro-zoe/micro-app`，`microApp.start()` 于 `src/main.ts` |
| UI | Element Plus、`@element-plus/icons-vue` |
| 公共组件 | `@qverse/lit-components`（本地 `file:../lit-compoent`） |
| 全局脚本 | `index.html` 引入 `THREE.js`、`qspace` UMD（与子应用同源能力，主站首页不跑场景） |

**路由**

| 路径 | 页面 |
|------|------|
| `/` | 首页 + `LitComponentsDemo`（基础/通用 Lit 组件演示） |
| `/vue/*` | 嵌入子应用 A（`SubVue.vue`，`micro-app` + **iframe**） |
| `/vue2/*` | 嵌入子应用 B（`SubVue2.vue`） |

**子应用地址**：`src/config/subApps.ts`（dev 时由 `vite.config.ts` 注入 `__SUB_VUE_URL__` / `__SUB_VUE2_URL__`，支持端口被占用时自动换端口）。

**要点**

- Vue 模板将 `micro-app`、`lit-*` 标为自定义元素（`vite.config.ts`）。
- 开发模式可将 `@qverse/lit-components` alias 到 `lit-compoent/src`，改 Lit 后硬刷新即可（见 `lit-compoent/README.md`）。
- `App.vue` 根节点拦截 **mousemove / wheel** 冒泡（`utils/block-mousemove-bubble.ts`），避免干扰页面级 qspace 指针逻辑；子应用 iframe 内由子应用自行处理。

**常用命令**

```bash
cd main-app
npm install
npm run dev      # 默认 http://localhost:3000
npm run build
npm run preview
```

---

## 二、sub-app-vue（子应用 A）

**定位**：带 **Qspace 三维场景** 的业务向子应用，演示 Lit 切换视图、场景加载、DOM 舞台复用、与主应用数据通信。

| 项 | 内容 |
|----|------|
| 框架 | Vue 3.5、Vue Router 4、vue-cli 5 / webpack |
| 嵌入 | `baseroute="/vue"`；`public-path.js` 适配 `__MICRO_APP_PUBLIC_PATH__` |
| 全局脚本 | `public/index.html`：`THREE.js`、`qspace` UMD（`public/lib/`） |
| 沙箱 | 主应用以 **iframe** 模式加载，子应用内 `window.qspace` 与主应用隔离，须 `:qspace` 显式注入 |

**路由**

| 路径 | 页面 |
|------|------|
| `/` | `Home.vue`：3D 舞台 + Lit 组件区 |
| `/about` | 关于页（路由 / 组件库说明） |

**首页架构（简要）**

- **场景**：`useQspaceScene.js` 模块级启动 `qspace.core`；`#renderer-stage` 由 `utils/renderer-stage-host.js` 创建并在首页 ↔ 关于 **复用 DOM**（离开首页不 `stopRender`）。
- **切换视图**：`lit-switch-view-component` 内通过 `:qspace` 调用 `turnToPanorama` / `turnToDollhouse` / `turnToFloorplan`；`composables/useSwitchView.js` 仅管按钮 `buttons-enabled` / `active-view` / `switching`；`Home.vue` 监听 `core` 的 `loaded` 同步状态。
- **指针事件**：`App.vue` 对非 `.renderer-wrap` 区域阻止 mousemove/wheel **冒泡**；`renderer-stage` 上 `wheel` **preventDefault** 防止页面滚动。

**主要目录**

```
sub-app-vue/src/
├── composables/     useQspaceScene、useSwitchView、useMicroAppCleanup
├── config/          scene-boot 等
├── manager/         场景数据 adapter / init
├── sdk/             resolve-qspace（勿用 window.qspace 代替绑定）
├── utils/           renderer-stage-host、block-mousemove-bubble、…
└── views/           Home、About
```

**常用命令**

```bash
cd sub-app-vue
npm install
npm run dev      # 默认 http://localhost:3001，CORS 已开
npm run build
```

修改 `lit-compoent` 后须先 `cd lit-compoent && npm run build`，子应用读的是 **dist**。

---

## 三、sub-app-vue2（子应用 B）

**定位**：第二个 Vue 子应用，结构更简单，用于对比嵌入与 Lit 使用，**不包含 Qspace 场景**。

| 项 | 内容 |
|----|------|
| 框架 | Vue 3.5、Vue Router 4、vue-cli 5 |
| 嵌入 | `baseroute="/vue2"` |
| UI | Element Plus + `@qverse/lit-components`（`lit-button` 等） |

**路由**：首页 / 关于（与 A 类似的信息展示）。

**与 A 的差异**：无 `THREE`/`qspace`、无 `renderer-stage`、无 `useQspaceScene` / `useSwitchView`；适合验证 micro-app 通信、样式、Lit 在 webpack 子应用中的集成。

**常用命令**

```bash
cd sub-app-vue2
npm install
npm run dev      # 默认 http://localhost:3002
npm run build
```

---

## 四、lit-compoent（@qverse/lit-components）

**定位**：跨主应用与子应用复用的 **Lit Web Component** 库，按「基础 / 通用」分层。

| 项 | 内容 |
|----|------|
| 构建 | Vite library mode + `tsc` 产出 `dist/` 与类型 |
| 主题 | `theme/tokens.json` → `generate-theme` → `tokens.generated.ts` / 可选 `theme.css` |
| 对等依赖 | `lit`、`element-plus`（宿主自行引入 EP 样式） |

**组件（当前）**

| 分类 | 标签 | 说明 |
|------|------|------|
| 基础 | `lit-button` | 按钮，变体 primary/success/danger/default |
| 通用 | `lit-switch-view-component` | panorama / dollhouse / floorplan；`:qspace` 内切换；事件 `lit-switch-view-click`、`lit-switch-view-complete` |

**导出入口**

- `@qverse/lit-components` / `./components` — 全量
- `@qverse/lit-components/base` — 仅基础
- `@qverse/lit-components/common` — 仅通用
- `@qverse/lit-components/theme.css` — 可选全站 `--el-*`

详细用法见 [lit-compoent/README.md](./lit-compoent/README.md)、[lit-compoent/theme/README.md](./lit-compoent/theme/README.md)。

**常用命令**

```bash
cd lit-compoent
npm install
npm run build    # 必须先 build，其它应用才能正确引用
npm run dev      # watch 构建
```

---

## 依赖安装顺序

应用通过 `"@qverse/lit-components": "file:../lit-compoent"` 引用本地包，**必须先**在 `lit-compoent` 里 `npm install` 并 `npm run build`，再在各应用里 `npm install`。

按顺序在各目录执行：

```bash
cd lit-compoent && npm install && npm run build
cd ../main-app && npm install
cd ../sub-app-vue && npm install
cd ../sub-app-vue2 && npm install
```

> 根目录没有 `package.json`，不存在 `npm run install:all`。

改名或升级 Lit 包后若 `node_modules` 残留旧 scope（如 `@lit-common`），在各应用的 `node_modules` 中手动删除旧目录后重新 `npm install`。

---

## 启动开发环境

在**三个终端**分别启动（**先子后主**）：

```bash
cd sub-app-vue && npm run dev    # 3001，vue-cli 首次编译约 1～2 分钟
cd sub-app-vue2 && npm run dev   # 3002
cd main-app && npm run dev       # 3000
```

仅运行 `main-app` 时子应用不会自动启动，嵌入页会连不上 3001/3002。请先等两个子应用终端出现 `App running at` / `webpack compiled successfully`，再启动 `main-app`。

浏览器访问：`http://localhost:3000` → 导航进入「Vue 子应用 A / B」。

主应用 Vite 端口占用时会自动递增（逻辑在 `main-app/scripts/`）。

---

## 路由与子应用映射

| 主应用路径 | 子应用 | micro-app name | baseroute |
|------------|--------|----------------|-----------|
| `/vue/*` | sub-app-vue | `sub-app-vue` | `/vue` |
| `/vue2/*` | sub-app-vue2 | `sub-app-vue2` | `/vue2` |

子应用路由使用 `createWebHistory(window.__MICRO_APP_BASE_ROUTE__ || '/')`，与上表 baseroute 一致。

---

## 组件库与主题

- **主应用、子应用**：各自引入 Element Plus 与 `@qverse/lit-components`；Vue 对 `lit-*` 配置 `isCustomElement`。
- **Lit 主题**：优先读页面已有 `--el-*`；否则用包内 fallback。可选引入 `@qverse/lit-components/theme.css` 统一令牌。

---

## 生产构建

在各项目目录内分别执行（`lit-compoent` 须最先 build）：

```bash
cd lit-compoent && npm run build
cd main-app && npm run build
cd sub-app-vue && npm run build
cd sub-app-vue2 && npm run build
```

部署时需保证主应用能访问到构建后的子应用静态资源地址（与 `VITE_SUB_VUE_URL` 等环境变量一致）。

---

## 参考链接

- [micro-app 文档](https://jd-opensource.github.io/micro-app/docs.html#/zh-cn/framework/vue)
- [micro-app Vue 子应用](https://jd-opensource.github.io/micro-app/docs.html#/zh-cn/framework/vue)
- [Lit](https://github.com/lit/lit)
- 本仓库 [注意事项.md](./注意事项.md)（联调问题与架构约定）
