# 儿童画板 — 开发规划方案

## 目标

基于 PRD-儿童画板.md，用 HTML5 Canvas + Vanilla JS + Vite + PWA 构建一个面向儿童的浏览器画板应用。**iPad/平板为主要目标设备**，支持手指绘画、Apple Pencil、双指缩放、PWA 安装、本地持久化、PNG 导出。

## 技术选型

| 项         | 选择                              | 理由                                   |
| ---------- | --------------------------------- | -------------------------------------- |
| 构建工具   | Vite                              | 零配置、秒级热更新                     |
| PWA 插件   | vite-plugin-pwa (Workbox)         | 自动生成 Service Worker、支持离线      |
| 语言       | Vanilla JS (ES6+)                 | 零依赖、Canvas 操作最直接              |
| 样式       | CSS3 (Variables + Media Queries)  | 原生响应式，无构建开销                 |
| 绘图       | HTML5 Canvas 2D API               | 原生高性能                             |
| 输入处理   | Pointer Events API                | 统一鼠标/触控/手写笔，支持压感         |
| 本地存储   | IndexedDB + localStorage          | 大容量画作 + 轻量设置                  |
| 素材格式   | SVG (内嵌 path)                   | 矢量无损、易着色                       |

## 项目结构

```
huaban/
├── index.html                     # 单页入口（viewport meta 禁缩放）
├── package.json
├── vite.config.js                 # 含 vite-plugin-pwa 配置
├── public/
│   ├── manifest.json              # PWA manifest（图标、启动画面）
│   ├── icons/                     # PWA 图标 (192x192, 512x512, apple-touch-icon)
│   │   ├── icon-192.png
│   │   ├── icon-512.png
│   │   └── apple-touch-icon.png
│   └── sw.js                      # Service Worker (Workbox 生成)
├── src/
│   ├── main.js                    # 应用入口，初始化
│   ├── app.js                     # 应用状态管理、模式切换、屏幕方向检测
│   ├── canvas/
│   │   ├── DrawingCanvas.js       # Canvas 核心类（Pointer Events、绘制）
│   │   ├── tools.js               # 画笔/橡皮/填充工具逻辑
│   │   ├── history.js             # 撤销/重做快照栈
│   │   ├── gestureHandler.js      # 双指缩放/平移手势识别
│   │   └── pressurePen.js         # 手写笔压感处理
│   ├── ui/
│   │   ├── toolbar.js             # 工具栏渲染（横屏左侧/竖屏底部自适应）
│   │   ├── colorPicker.js         # 颜色选择器组件
│   │   ├── sizePicker.js          # 粗细选择器组件
│   │   ├── bottomBar.js           # 底部操作栏（新建/清空/保存/导出）
│   │   ├── modeSwitch.js          # 模式切换（自由绘画/涂色）
│   │   ├── gallery.js             # 画作列表弹层
│   │   ├── confirmDialog.js       # 确认弹层（清空/删除等危险操作）
│   │   └── touchFeedback.js       # 触觉/视觉反馈
│   ├── coloring/
│   │   ├── materialLib.js         # 简笔画素材注册与分类
│   │   ├── materialSelect.js      # 素材选择界面
│   │   └── floodFill.js           # BFS 洪水填充算法
│   ├── storage/
│   │   ├── db.js                  # IndexedDB 封装（增删改查）
│   │   └── autosave.js            # 自动保存（debounce + requestIdleCallback）
│   ├── export/
│   │   └── pngExport.js           # PNG 导出与下载
│   ├── pwa/
│   │   └── installPrompt.js       # PWA 安装提示（iPad/Android）
│   ├── assets/
│   │   ├── icons/                 # 工具图标 SVG
│   │   └── materials/             # 简笔画 SVG 素材（按分类子目录）
│   │       ├── animals/           # 动物（猫、狗、兔...）
│   │       ├── plants/            # 植物（花、树...）
│   │       ├── vehicles/          # 交通（车、飞机...）
│   │       ├── people/            # 人物（男孩、女孩...）
│   │       └── food/              # 食物（蛋糕、冰淇淋...）
│   └── styles/
│       ├── main.css               # 全局样式、CSS Variables、安全区域
│       ├── canvas.css             # 画布区域样式
│       ├── toolbar.css            # 工具栏样式（横屏/竖屏）
│       ├── gallery.css            # 画作列表样式
│       └── responsive.css         # 媒体查询（平板/桌面适配）
└── docs/
    ├── PRD-儿童画板.md
    ├── 技能说明文档.md
    └── dev-plan.md                # 本文件
```

---

## Phase 1: 项目搭建 + 画布基础 + 触控支持

> 交付物：iPad 和桌面均可运行的画板，手指/鼠标/手写笔能画出平滑线条

- [ ] **1.1 初始化项目** — `npm create vite@latest huaban -- --template vanilla`，安装 `vite-plugin-pwa`，配置 `vite.config.js`（端口 3000 + PWA 基础配置）
  → 验证：`npm run dev` 启动，iPad 同网络 Safari 打开 `http://<IP>:3000` 可访问

- [ ] **1.2 HTML 骨架 + Viewport 配置** — 编写 `index.html`，设置 `<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">`，禁止页面缩放和弹性滚动，包含画布容器 + 工具栏 + 底部栏
  → 验证：iPad 上双击页面不缩放，长按不弹出菜单，无弹性滚动

- [ ] **1.3 DrawingCanvas 类（Pointer Events）** — 创建 `src/canvas/DrawingCanvas.js`，用 Pointer Events API 统一处理鼠标/手指/手写笔输入，`quadraticCurveTo` 平滑线条，支持 `touch-action: none` 阻止浏览器默认手势
  → 验证：iPad 上手指绘画流畅无断点，桌面鼠标绘制正常

- [ ] **1.4 手写笔识别 + 手掌防误触** — 创建 `src/canvas/pressurePen.js`，通过 `event.pointerType === 'pen'` 识别手写笔，`event.pointerType === 'touch'` + 触点面积过滤手掌（`event.width > 阈值` 时忽略），读取 `event.pressure` 做压感线宽
  → 验证：Apple Pencil 绘制精确，手掌搁在屏幕上不产生笔迹，手指正常绘画

- [ ] **1.5 橡皮擦** — 在 `src/canvas/tools.js` 中实现橡皮擦模式（`globalCompositeOperation = 'destination-out'`），支持调整擦除半径
  → 验证：iPad 和桌面均可切换橡皮擦并擦除内容

---

## Phase 2: 工具栏 + 颜色/粗细 + 撤销重做 + 响应式

> 交付物：完整的自由绘画功能，iPad 横竖屏自适应

- [ ] **2.1 工具栏 UI** — 创建 `src/ui/toolbar.js`，渲染画笔/橡皮/填充图标按钮（SVG），选中态高亮。检测屏幕方向：横屏时左侧垂直排列，竖屏时底部水平排列
  → 验证：iPad 横屏工具栏在左侧，旋转到竖屏后工具栏移到底部

- [ ] **2.2 颜色选择器** — 创建 `src/ui/colorPicker.js`，12 色网格。平板端色块 44×44px、间距 8px；桌面端 32×32px、间距 4px
  → 验证：iPad 上色块大且易点击，桌面上紧凑合理

- [ ] **2.3 粗细选择器** — 创建 `src/ui/sizePicker.js`，4 档圆点（2px/5px/10px/20px）
  → 验证：切换粗细后线条宽度变化明显

- [ ] **2.4 撤销/重做** — 创建 `src/canvas/history.js`，`getImageData` 快照栈，20 步。桌面快捷键 Ctrl+Z/Ctrl+Shift+Z，iPad 上通过按钮触发
  → 验证：画 3 笔 → 撤销 2 次 → 只剩第 1 笔 → 重做 1 次 → 出现第 2 笔

- [ ] **2.5 响应式 CSS** — 编写 `src/styles/responsive.css`，媒体查询适配：≥768px 横屏布局（左工具栏），<768px 竖屏布局（底工具栏），CSS `env(safe-area-inset-*)` 处理刘海/安全区域
  → 验证：iPad 横竖屏切换布局自动调整，iPhone SE 模拟器上布局不错乱

---

## Phase 3: 简笔画涂色模式

> 交付物：可选择简笔画素材并点击区域填色

- [ ] **3.1 简笔画素材** — 在 `src/assets/materials/` 下按分类子目录创建至少 20 个 SVG 素材（animals 8+/plants 5+/vehicles 5+/people 3+/food 5+），每个为纯轮廓 path，线条封闭
  → 验证：所有 SVG 在浏览器中正常显示轮廓

- [ ] **3.2 素材库 + 选择界面** — 创建 `materialLib.js` + `materialSelect.js`，分类标签 + 缩略图网格，支持触屏横向滑动浏览，点击素材加载到画布
  → 验证：iPad 上横向滑动浏览流畅，点击素材画布显示轮廓

- [ ] **3.3 洪水填充算法** — 创建 `src/coloring/floodFill.js`，BFS 填充（容差 30），处理抗锯齿边界。iPad 上使用 Web Worker 防止大区域填充阻塞 UI
  → 验证：加载猫咪 → 选红色 → 点击身体区域 → 填充精确不溢出

- [ ] **3.4 模式切换** — 创建 `src/ui/modeSwitch.js`，底部栏 [自由绘画] [涂色模式] 按钮
  → 验证：模式切换正常，iPad 和桌面均可用

---

## Phase 4: 双指手势 + 本地存储

> 交付物：iPad 双指缩放/平移，关闭浏览器重开可恢复画作

- [ ] **4.1 双指缩放/平移** — 创建 `src/canvas/gestureHandler.js`，追踪 `pointerId`，活跃指针 ≥ 2 时进入手势模式（禁止绘画），计算双指距离变化做缩放（0.5x-3x），双指中点平移画布。单指恢复绘画
  → 验证：iPad 上双指捏合缩放画布，双指拖动平移，松开后单指继续绘画

- [ ] **4.2 IndexedDB 封装** — 创建 `src/storage/db.js`，打开 `kids-canvas` 数据库 + `drawings` 存储，实现 `save()` / `load()` / `loadAll()` / `remove()` 方法
  → 验证：DevTools → Application → IndexedDB 可看到写入数据

- [ ] **4.3 自动保存** — 创建 `src/storage/autosave.js`，每次 `pointerup` 或填充后 debounce 500ms 触发 `save()`。iPad 切换标签页/后台时 `visibilitychange` 事件触发立即保存
  → 验证：画几笔 → 等 1 秒 → 关闭标签页 → 重新打开 → 画作恢复

- [ ] **4.4 画作列表** — 创建 `src/ui/gallery.js`，缩略图网格展示历史画作，支持触屏滑动，点击加载继续编辑
  → 验证：iPad 上画作列表滑动流畅，点击缩略图加载成功

---

## Phase 5: PWA + 导出 + 清空 + UI 打磨

> 交付物：功能完整、PWA 可安装的可交付版本

- [ ] **5.1 PWA 配置** — 创建 `public/manifest.json`（name、icons、display: standalone、theme_color），配置 `vite-plugin-pwa` 的 Workbox 预缓存策略，生成 192/512 图标和 apple-touch-icon
  → 验证：iPad Safari「添加到主屏幕」→ 桌面出现图标 → 点击全屏启动，无浏览器地址栏

- [ ] **5.2 PWA 安装提示** — 创建 `src/pwa/installPrompt.js`，检测 `beforeinstallprompt` 事件（Android）或 Safari 特有提示引导（iPad），首次访问时显示「添加到主屏幕」引导气泡
  → 验证：Android 弹出安装提示；iPad 显示手动添加引导

- [ ] **5.3 离线可用** — Workbox 预缓存全部 HTML/CSS/JS/SVG 资源，`navigateFallback` 处理离线路由
  → 验证：首次加载后开启飞行模式 → 重新打开应用 → 正常使用所有功能

- [ ] **5.4 PNG 导出** — 创建 `src/export/pngExport.js`，`canvas.toBlob('image/png')` + `URL.createObjectURL()` + `<a download>`。iPad Safari 不支持 `<a download>`，降级为在新标签页打开图片供长按保存
  → 验证：桌面下载 PNG；iPad 上新标签页打开图片可长按保存到相册

- [ ] **5.5 清空/新建/全屏** — 清空弹出确认弹层（`src/ui/confirmDialog.js`），新建自动保存后创建空白画布，全屏使用 `requestFullscreen()` API
  → 验证：清空有确认提示；新建后画作列表多一条；iPad 全屏正常

- [ ] **5.6 UI 打磨** — 按钮触摸态（`:active` 缩放反馈）、选中动画、iPad 触觉反馈（`navigator.vibrate(10)`，Android 仅）、整体配色儿童友好（圆角 12px、鲜艳色、shadow 柔和）
  → 验证：iPad 上触摸按钮有视觉反馈，整体视觉符合儿童审美

---

## Phase 6: 测试 + 兼容性 + 优化

> 交付物：正式发布版本

- [ ] **6.1 功能测试** — 逐项验证 PRD P0 全部 16 项功能（含 iPad 专项 6 项）
  → 验证：P0 功能 checklist 全部通过

- [ ] **6.2 iPad 真机测试** — 在 iPad（Safari）上测试：手指绘画、Apple Pencil、双指缩放、PWA 安装、横竖屏切换、离线使用、导出保存
  → 验证：iPad 真机全流程无异常

- [ ] **6.3 浏览器兼容** — Chrome/Safari/Edge/Firefox 桌面版分别测试绘制/涂色/存储/导出
  → 验证：4 个桌面浏览器核心功能正常

- [ ] **6.4 Android 平板测试** — 在 Android 平板 Chrome 上测试触控绘画、PWA 安装、离线使用
  → 验证：Android 平板核心功能正常

- [ ] **6.5 性能优化** — Canvas 60fps、BFS 填充用 Web Worker、IndexedDB 写入性能、PWA 缓存命中率
  → 验证：iPad 上绘制流畅无卡顿，填充大区域不卡顿

- [ ] **6.6 构建部署** — `npm run build` 生成静态文件，部署到 HTTPS 托管（PWA 要求 HTTPS），验证线上环境
  → 验证：线上 HTTPS 地址可正常访问，PWA 可安装

---

## 完成标准

- [ ] PRD P0 (F-001 ~ F-010, F-025 ~ F-030) 全部功能验收通过
- [ ] iPad Safari 真机全流程可用（手指 + 手写笔 + 双指手势 + PWA）
- [ ] 4 大桌面浏览器兼容
- [ ] 首次加载 < 3 秒
- [ ] iPad 绘制流畅度 60fps
- [ ] 离线可用（PWA Service Worker）
- [ ] 关闭浏览器重开可恢复画作
- [ ] PNG 导出清晰完整（iPad + 桌面）

## 注意事项

- `<meta viewport>` 必须 `user-scalable=no` + `maximum-scale=1`，防止双击缩放干扰绘画
- `touch-action: none` 应用到 Canvas 元素，阻止浏览器默认手势
- CSS `overscroll-behavior: none` 防止页面弹性滚动
- `event.preventDefault()` 在 `touchstart`/`touchmove` 上阻止长按菜单
- iPad Safari PWA 存储可能 7 天后被清理，提示用户定期访问或导出画作
- Apple Pencil 2 双击切换工具可后续支持（监听 `pointerType` 变化）
- 所有图标/色块平板端 ≥ 44px (推荐 56px)，间距 ≥ 12px
- 简笔画 SVG 线条必须封闭，否则洪水填充会溢出
- IndexedDB 单条数据 ≤ 5MB（缩略图压缩至 200×150）
- 部署必须 HTTPS（PWA Service Worker 要求）
