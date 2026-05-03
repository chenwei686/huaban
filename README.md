# 儿童画板

面向 3-12 岁儿童的浏览器画板应用，以 iPad/平板为主要目标设备。无需登录、无后端、无广告，所有数据保存在本地浏览器中。

## 功能

- **自由绘画** — 画笔、橡皮擦、填充桶
- **模板工具** — 选择素材后拖动放置，拖动距离控制大小，包含动物、植物、交通工具、人物、食物 5 大分类
- **颜色选择** — 10 种预设色 + 彩虹条自定义取色（色相/明暗）
- **粗细调节** — 滑块实时预览
- **撤销/重做** — 最多 20 步历史记录
- **自动保存** — 绘画操作后 500ms 自动存储到 IndexedDB
- **画廊管理** — 查看所有画作，支持打开、删除
- **离线可用** — PWA 支持，可添加到主屏幕

## 技术栈

- **Vite** + Vanilla JS（ES6+），无框架
- **HTML5 Canvas 2D** — 所有绘画操作
- **Pointer Events** + **Touch Events** — 统一鼠标/手指/触控笔输入
- **IndexedDB** — 画作数据本地存储
- **vite-plugin-pwa (Workbox)** — 离线缓存与安装

## 开发

```bash
# 安装依赖
npm install

# 启动开发服务器（默认端口 3000，局域网可访问）
npm run dev

# 生产构建
npm run build

# 预览构建结果
npm run preview
```

iPad 测试：运行 `npm run dev` 后，在 iPad Safari 中打开 `http://<电脑局域网IP>:3000`。

## 项目结构

```
src/
├── canvas/          # 画布核心：DrawingCanvas、手势处理、历史记录
├── ui/              # UI 组件：颜色选择器、粗细选择器、确认弹框
├── coloring/        # 模板素材库、填充算法（BFS）
├── storage/         # IndexedDB 封装、自动保存
├── export/          # PNG 导出
├── styles/          # CSS 样式及响应式适配
└── main.js          # 应用入口
```

## 浏览器兼容

- Safari 12+（iOS 12+）
- Chrome / Edge / Firefox 最新版
- 支持 PWA 安装（Chrome、Safari）
