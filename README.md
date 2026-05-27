# micro-app 微前端示例

基于 [@micro-zoe/micro-app](https://github.com/jd-opensource/micro-app) 的示例仓库：**四个独立项目目录**，无根级 `package.json`。主应用（Vue）作为基座嵌入 **子应用 A（Vue）** 与 **子应用 B（React）**，跨应用复用 Lit 公共组件库；主应用与子应用 A 使用 Element Plus，子应用 B 使用 MUI。

更完整的排错与历史问题见 [注意事项.md](./注意事项.md)。

---

## 总览

| 目录 | 包名 / 角色 | 技术栈 | 默认端口 | 说明 |
|------|-------------|--------|----------|------|
| `main-app/` | 主应用（基座） | Vue 3 + Vite + TypeScript | 3000 | 导航、嵌入子应用、Lit 组件演示 |
| `sub-app-vue/` | 子应用 A | Vue 3 + vue-cli (webpack) | 3001 | **Qspace 3D 场景** + Lit 切换视图等业务演示 |
| `sub-app-react/` | 子应用 B | React 19 + Vite + MUI | 3002 | 轻量子应用，主要演示 Lit / 通信（无 3D 场景） |
| `qverse-lit-components/` | `@qverse/lit-components` | Lit 3 + Vite lib | — | 公共 Web Component，被三个应用 `file:` 引用 |

> **命名说明**：主应用嵌入路由为 `/sub-app-1/*`、`/sub-app-2/*`；物理目录仍为 `sub-app-vue`、`sub-app-react`。

```
┌─────────────────────────────────────────────────────────────┐
│  main-app (3000)                                            │
│  micro-app · Element Plus · @qverse/lit-components          │
│  ┌─────────────────────┐  ┌─────────────────────┐           │
│  │ /sub-app-1/* iframe │  │ /sub-app-2/* iframe │           │
│  │ sub-app-vue (3001)  │  │ sub-app-react (3002)│           │
│  │ Qspace + Lit 场景   │  │ React + MUI + Lit   │           │
│  └─────────────────────┘  └─────────────────────┘           │
└─────────────────────────────────────────────────────────────┘
         ▲                              ▲
         └──── qverse-lit-components (npm 本地包) ───┘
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
| 公共组件 | `@qverse/lit-components`（本地 `file:../qverse-lit-components`） |
| 全局脚本 | `index.html` 引入 `THREE.js`、`qspace` UMD（与子应用同源能力，主站首页不跑场景） |

**路由**

| 路径 | 页面 |
|------|------|
| `/` | 首页 + `LitComponentsDemo`（基础/通用 Lit 组件演示） |
| `/sub-app-1/*` | 嵌入子应用 A（`SubApp1.vue`，`micro-app` + **iframe**） |
| `/sub-app-2/*` | 嵌入子应用 B（`SubApp2.vue`，**iframe** 加载 React 子应用） |

**子应用地址**：`src/config/subApps.ts`（`SUB_APP_1_URL` / `SUB_APP_2_URL`；dev 时由 `vite.config.ts` 注入，支持端口被占用时自动换端口）。

**要点**

- Vue 模板将 `micro-app`、`lit-*` 标为自定义元素（`vite.config.ts`）。
- 开发模式可将 `@qverse/lit-components` alias 到 `qverse-lit-components/src`，改 Lit 后硬刷新即可（见 `qverse-lit-components/README.md`）。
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
| 嵌入 | `baseroute="/sub-app-1"`；`public-path.js` 适配 `__MICRO_APP_PUBLIC_PATH__` |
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

修改 `qverse-lit-components` 后须先 `cd qverse-lit-components && npm run build`，子应用 A / B 读的是 **dist**（主应用 dev 可 alias 到 `src`）。

---

## 三、sub-app-react（子应用 B）

**定位**：**React** 子应用（由原 vue-cli 子应用改造），用于对比「Vue 子应用 A vs React 子应用 B」的嵌入方式、数据通信，以及 **Lit Web Component 在 React 中的使用**；**不包含 Qspace 场景**。

| 项 | 内容 |
|----|------|
| 框架 | React 19、React Router 7、Vite 6、TypeScript |
| 嵌入 | `micro-app` **iframe**；`baseroute="/sub-app-2"`；`name="sub-app-2"` |
| UI | **MUI（@mui/material）**；提示用 `Snackbar` + `Alert`（`hooks/useSnackbar.tsx`，对标主应用 `ElMessage`） |
| 公共组件 | `@qverse/lit-components`（`main.tsx` 启动前 `import` 注册；首页 **基础 / 通用** 与 A 文案一致） |
| publicPath | `src/public-path.ts`（Vite 环境勿直接写 `__webpack_public_path__`，见文件内说明） |

**路由**

| 路径 | 页面 |
|------|------|
| `/` | `pages/Home.tsx`：`lit-button`、`lit-switch-view-component` 演示 |
| `/about` | `pages/About.tsx` |

**首页 Lit 与交互（对齐子应用 A 分区）**

- **基础组件**：`lit-button`（success「子应用 B」+ default「Lit Web Component」）；点击触发 `lit-click`，Snackbar 显示 `variant`。
- **通用组件**：`lit-switch-view-component`（`buttons-enabled`、`active-view="panorama"`）；无 `:qspace` 时仅 UI + 事件，切换成功用 Snackbar 提示（与子应用 A 未接场景前类似）。

**与 A 的差异**

| 子应用 A | 子应用 B |
|----------|----------|
| Vue 3 + vue-cli (webpack) | React 19 + Vite |
| Element Plus | MUI |
| Qspace 场景 + `:qspace` 真切换 | 无 3D，Lit 切换仅事件演示 |
| `public-path.js`（webpack） | `public-path.ts`（Vite） |

**主要目录**

```
sub-app-react/src/
├── hooks/       useMicroAppCleanup、useSnackbar
├── pages/       Home、About
├── App.tsx      导航、主应用数据面板
└── main.tsx     ThemeProvider、BrowserRouter(basename)、注册 Lit
```

**常用命令**

```bash
cd sub-app-react
npm install
npm run dev      # 默认 http://localhost:3002，Vite ready 后即可访问
npm run build
```

修改 `qverse-lit-components` 后须 `npm run build`（或 `npm run dev` watch），再刷新子应用页面。

---

## 四、qverse-lit-components（@qverse/lit-components）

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

详细用法见 [qverse-lit-components/README.md](./qverse-lit-components/README.md)、[qverse-lit-components/theme/README.md](./qverse-lit-components/theme/README.md)。

**常用命令**

```bash
cd qverse-lit-components
npm install
npm run build    # 必须先 build，其它应用才能正确引用
npm run dev      # watch 构建
```

---

## 依赖安装顺序

应用通过 `"@qverse/lit-components": "file:../qverse-lit-components"` 引用本地包，**必须先**在 `qverse-lit-components` 里 `npm install` 并 `npm run build`，再在各应用里 `npm install`。

按顺序在各目录执行：

```bash
cd qverse-lit-components && npm install && npm run build
cd ../main-app && npm install
cd ../sub-app-vue && npm install
cd ../sub-app-react && npm install
```

> 根目录没有 `package.json`，不存在 `npm run install:all`。

改名或升级 Lit 包后若 `node_modules` 残留旧 scope（如 `@lit-common`），在各应用的 `node_modules` 中手动删除旧目录后重新 `npm install`。

---

## 启动开发环境

在**三个终端**分别启动（**先子后主**）：

```bash
cd sub-app-vue && npm run dev     # 3001，vue-cli 首次编译约 1～2 分钟
cd sub-app-react && npm run dev    # 3002，Vite
cd main-app && npm run dev        # 3000
```

仅运行 `main-app` 时子应用不会自动启动，嵌入页会连不上 3001/3002。请先等两个子应用就绪（A：`App running at` / `webpack compiled successfully`；B：`VITE ... ready`），再启动 `main-app`。

浏览器访问：`http://localhost:3000` → 导航进入「Vue 子应用 A」「React 子应用 B」。

主应用 Vite 端口占用时会自动递增（逻辑在 `main-app/scripts/`）。

---

## 路由与子应用映射

| 主应用路径 | 子应用 | micro-app name | baseroute |
|------------|--------|----------------|-----------|
| `/sub-app-1/*` | sub-app-vue | `sub-app-1` | `/sub-app-1` |
| `/sub-app-2/*` | sub-app-react | `sub-app-2` | `/sub-app-2` |

- 子应用 A：`createWebHistory(window.__MICRO_APP_BASE_ROUTE__ || '/')`
- 子应用 B：`<BrowserRouter basename={window.__MICRO_APP_BASE_ROUTE__ || '/'}>`  

与上表 baseroute 一致。

---

## 组件库与主题

- **主应用、子应用 A**：Element Plus + `@qverse/lit-components`；Vue 对 `lit-*` 配置 `isCustomElement`。
- **子应用 B（React）**：MUI + `@qverse/lit-components`；Lit 标签在 `lit-jsx.d.ts` 扩展 JSX；自定义事件用 `addEventListener`（如 `lit-click`、`lit-switch-view-click`）。
- **Lit 主题**：优先读页面已有 `--el-*`；否则用包内 fallback。可选引入 `@qverse/lit-components/theme.css` 统一令牌（子应用 B 未强制引入，MUI 与 Lit 样式独立）。

---

## 生产构建

在各项目目录内分别执行（`qverse-lit-components` 须最先 build）：

```bash
cd qverse-lit-components && npm run build
cd main-app && npm run build
cd sub-app-vue && npm run build
cd sub-app-react && npm run build
```

部署时需保证主应用能访问到构建后的子应用静态资源地址（与 `VITE_SUB_APP_1_URL` 等环境变量一致）。

---

## 参考链接

- [micro-app 文档](https://jd-opensource.github.io/micro-app/docs.html#/zh-cn/framework/vue)
- [micro-app Vue 子应用](https://jd-opensource.github.io/micro-app/docs.html#/zh-cn/framework/vue)
- [Lit](https://github.com/lit/lit)
- 本仓库 [注意事项.md](./注意事项.md)（联调问题与架构约定）
