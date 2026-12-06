# EVO75 Studio

塔塔次方 EVO75（TickType EVO75）的中文优先配置工具。基于开源 [VIA 3](https://github.com/the-via/app) 前端重做，增加原厂驱动缺失的桌面端、配置方案、灯效预设、宏模板与中文体验。

![EVO75 Studio 主界面](docs/screenshot-main.png)

## 为什么做这个

官方 `tabkb/via-app` 是 VIA 的网页分支，功能齐全但使用体验偏向“工程工具”：改键/层/宏的入口深，灯效参数要逐项调，没有保存多套配置的概念，而且只能在浏览器里通过 WebHID 使用。

EVO75 Studio 的目标是把 EVO75 常用的事情做成“点一下”：

- **桌面应用**：原生 Windows 程序，不需要浏览器授权弹窗，启动即自动识别键盘。
- **记住键盘**：桌面端第一次连上会请你给键盘起个名字，之后启动自动连接这把键盘；换键盘时直接从顶栏下拉选择，也可在菜单里随时改名。
- **2.4G 提示**：检测到 2.4G 接收器时明确提示“只能日常打字”，改键/宏/灯效/方案需切回 USB 有线。
- **中文优先**：界面、提示、方案/预设均为中文。
- **配置方案**：把键位、宏、灯效一起保存成一套方案，换游戏/换工作场景时一键切换。
- **灯效预设**：全关、纯白、暖白、冰蓝、呼吸、波浪、光谱、雨滴，一键同时设置灯带与单键灯。
- **宏模板**：复制/粘贴/窗口切换/截图/锁屏等常用操作，选槽位后一键写入，仍可在“宏”面板继续编辑。
- **键盘配色**：默认使用 EVO75 阳极暖银，右上角调色盘可切换全部 10 款官方配色（阳极暖银/冰蓝/淡绿/沙金/灰/紫，喷涂白/粉/小象灰/闪黑）。
- **可导入导出**：单套方案可导出为 JSON，换机器或分享给朋友。
- **网页版可用**：同一套前端也可以在 Chrome/Edge 中通过 WebHID 运行；但“记住键盘/自动连接/序列号识别”仅桌面端提供，原因见下方说明。

## 已实现

| 功能 | 状态 |
| --- | --- |
| 自动识别 EVO75（USB，VID `0x36B0` / PID `0x30A9`） | ✅ |
| 记住键盘 / 启动自动连接 / 首次命名（桌面端） | ✅ |
| 编辑键盘名称（桌面端，顶栏键盘名 → 下拉菜单） | ✅ |
| 2.4G 模式提示（桌面端） | ✅ |
| 改键、层、宏、灯效（沿用 VIA 3） | ✅ |
| 中文界面 | ✅ |
| 配置方案：保存/应用/覆盖/重命名/删除/导入/导出 | ✅ |
| 灯效预设（灯带 + 单键） | ✅ |
| 宏模板一键写入 | ✅ |
| 键盘配色快速切换（EVO75 官方 10 色） | ✅ |
| 桌面端（Tauri 2 + 原生 HID） | ✅ |
| 单文件 exe（无需安装） | ✅ |
| 网页版构建 | ✅（静态 `dist/`，不含设备记忆/命名） |

> 注意：EVO75 的 2.4G 接收器（PID `0x3002`）不是 VIA 配置接口；配置请使用 USB 有线连接。蓝牙/2.4G 下可以正常使用键盘，但改键、宏、灯效和配置方案需要 USB。
>
> 网页版为什么没有“记住键盘/自动连接/命名”：浏览器 WebHID 要求每次连接都由用户手势触发授权，且不提供稳定的设备序列号/后台轮询能力，无法可靠实现静默自动连接与同型号区分。因此这些能力只在桌面端提供；网页版适合作临时改键。

## 界面

v0.3 起提供两套皮肤，右上角太阳/月亮按钮切换：

- **玄潭黑**：炭黑底、淡紫强调、磨砂卡片，偏 iQunix 的高对比风格。
- **霜茶白**：浅灰底、黑白胶囊、大留白，偏迈从 M HUB 的轻盈风格。

按键、下拉、滑块、按钮、输入框与色板统一为迈从式圆角薄边控件。左侧“控制台”为固定侧边栏，键盘主舞台居中偏右，窗口变窄时仍保留足够的改键空间。

![深色主界面](docs/screenshot-main.png)

![浅色主界面](docs/screenshot-light.png)

![键盘配色切换](docs/screenshot-colorways.png)

![编辑键盘名称](docs/screenshot-rename.png)

![配置方案](docs/screenshot-profiles.png)

![宏模板](docs/screenshot-macros.png)

![灯效控制](docs/screenshot-lighting.png)

## 开发

### 环境

- Windows 10/11 x64
- Node.js >= 18（开发时使用 Node 24）
- Rust stable，MSVC target：`rustup default stable-x86_64-pc-windows-msvc`
- Visual Studio Build Tools（“使用 C++ 的桌面开发”工作负载）
- WebView2 Runtime（Windows 11 自带；Windows 10 如缺失需安装）

### 安装依赖

```bash
npm install
```

### 网页版开发

```bash
npm run dev
# http://localhost:5173
```

Chrome/Edge 会弹出 WebHID 设备授权，选择 `EVO75`（不是 `EVO75 2.4G`）。

### 桌面版开发

```bash
npm run tauri:dev
```

Tauri 会先启动 Vite，再打开原生窗口；原生 HID 桥会自动枚举 `usage_page=0xFF60 / usage=0x61` 的接口。

### 构建

```bash
# 网页静态文件 -> dist/
npm run build

# Windows 单文件 exe -> src-tauri/target/release/evo75-studio.exe
npm run tauri:build
```

`public/definitions/` 已随仓库提供（来自官方 `cfg.ticktype.com` 的定义数据，hash 见 `public/definitions/hash.json`），因此离线也能构建。

## 技术结构

- `src/`：VIA 3 React 前端（Vite + TypeScript + Redux Toolkit）
- `src/components/panes/configure-panes/profiles.tsx`：配置方案 UI
- `src/utils/profiles.ts`：方案的捕获/应用/持久化（localStorage）
- `src/components/panes/configure-panes/lighting-presets.tsx`：灯效预设
- `src/components/panes/configure-panes/macro-templates.tsx`：宏模板
- `src/shims/tauri-hid.ts`：Tauri 下的 WebHID 兼容层
- `src/shims/node-hid.ts`：WebHID / Tauri HID 统一入口
- `src/shims/usb-detection.ts`：Tauri 下的设备插拔轮询
- `src-tauri/src/hid.rs`：基于 `hidapi` 的原生 HID 桥（枚举/打开/读写/事件）

### 数据与隐私

- 方案保存在本机 `localStorage`，不上传服务器。
- 不需要账号，不收集按键内容。
- 应用只与键盘的 HID 接口通信；网页版需要浏览器 WebHID 授权。

## 上游与许可

本项目基于 [the-via/app](https://github.com/the-via/app)（GPL-3.0）修改，保留原项目版权与许可。EVO75 键盘定义数据来自塔塔次方官方配置站 `cfg.ticktype.com`，仅用于让本工具识别该键盘。

GPL-3.0，详见 [LICENSE](LICENSE)。
