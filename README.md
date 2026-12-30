# HTML 网页小工具集

一组纯前端、零依赖的单文件 HTML 小工具。每个工具都是一个独立的 `.html`，无需安装、无需构建打包，浏览器直接打开即可使用；处理过程在本地完成，数据不上传。

## 特性

- **单文件交付**：样式、脚本、资源全部内联，复制单个 HTML 即可使用。
- **零外部依赖**：除 `vtracer.html` 内嵌的 WASM 矢量转换引擎外，不加载任何 CDN、字体或第三方库，可离线运行。
- **本地隐私**：图片、音频、文本等均在浏览器内处理，不发送到服务器。
- **互不影响**：各工具相互独立，可单独使用、单独修改。

## 工具清单

| 文件 | 名称 | 功能说明 |
| --- | --- | --- |
| `index.html` | 灵品工具箱 | 导航首页，按分类展示全部工具，支持搜索、复制链接与新标签打开；通过本地服务器访问时自动发现新增 HTML。 |
| `vtracer.html` | 位图转矢量图 | 基于内嵌 VTracer WASM，把图片转成 SVG 矢量图。提供高保真 / 标准 / 极致还原 / 海报插画 / 照片卡通 / 均衡优化 / 黑白线条等预设，支持颜色聚类与分水岭、轮廓曲线平滑、去碎边、颜色精度与分层差调节，转换前后对比预览，可下载 SVG 与 PNG。 |
| `svg-to-png.html` | 矢量图转位图 | 粘贴 SVG 源码，可选 1×–5× 倍率或自定义尺寸（留空则按倍数），渲染为高清 PNG 并下载。 |
| `ico-generator.html` | ICO 生成与解析 | 双分页工具。**生成页**：上传 / 拖入 / 粘贴图片，批量生成 16–256px 多尺寸图标并打包为标准 `.ico`；支持尺寸预设与自定义、居中适配 / 裁切 / 拉伸、边缘留白、透明或纯色背景、PNG / BMP 内嵌编码、分步高质量缩小、单尺寸 PNG 导出与标签页图标预览。**解析页**：载入 `.ico` / `.cur`，逐条解析 ICONDIR 与目录项，拆出 PNG 内嵌与 BMP（DIB）内嵌图片（含调色板、XOR 位图、AND 透明掩码），显示尺寸 / 位深 / 编码 / 偏移等元信息，支持放大预览、单张或批量导出 PNG。 |
| `image-grid-collage.html` | 图片排列合并 | 选择或拖入文件夹，将图片按指定行列数拼合到一张图中；超出容量自动分页，默认 PNG 透明底，支持点击放大预览。 |
| `texture-size-check.html` | 图片宽高4的倍数 | 拖入文件夹检查图片宽高是否为 4 的倍数（可选 2 / 8 / 16），对不合规图片通过扩大画布批量补齐（左上/居中/右下等锚点，透明或纯色填充），不拉伸、不裁切原图；支持保持原格式、逐张下载或打包为 ZIP 同名替换。 |
| `slice.html` | 图片九宫格 | 上传图片后调整切割线，将四角 / 分块靠拢合并，预览拼接结果并下载合并后的 PNG。 |
| `sprite-player.html` | 序列图播放器 | 拖入一张雪碧图，设置行列数后按帧循环播放；支持帧率调节、正反放、单步跳转、进度拖拽、带编号的分帧网格核对，可导出当前帧 PNG。 |
| `image-grayscale.html` | 图片批量置灰 | 选择或拖入文件夹 / 图片，将其中所有图片批量转为灰度（置灰程度 0%–100% 可调），保持或指定输出格式，下载文件名自动追加 `_gray` 后缀，支持逐张下载与保留子目录的零依赖 ZIP 打包。 |
| `atlas-splitter.html` | 图集切分 | 上传图集 / 雪碧图，按指定行列均匀切分，或智能识别透明与空白间隙拆出每张子图；支持去除透明 / 空白边、PNG / WebP / JPEG 输出，可逐张下载或零依赖打包 ZIP。 |
| `image-resize.html` | 图片批量缩放 | 选择或拖入文件夹 / 图片，批量缩放到指定宽高（如 128×128），支持拉伸铺满、完整显示留白、铺满裁切三种方式，透明底或纯色背景，下载沿用源文件名，支持逐张下载与保留子目录的零依赖 ZIP 打包。 |
| `image-outline-glow.html` | 图片描边发光 | 选择或拖入文件夹 / 图片，批量为图片添加描边与外发光：描边支持外侧 / 居中 / 内侧，宽度、颜色可调，发光范围、颜色与强度可调；按效果自动向外扩大画布，原图不拉伸不裁切，下载文件名追加 `_outline` / `_glow` / `_outline_glow` 后缀，支持逐张下载与保留子目录的零依赖 ZIP 打包。 |
| `gif-editor.html` | GIF编辑器 | 载入 GIF 动图逐帧管理：抽帧隔帧取样、删除或勾选帧、合并相似帧、反转帧序、裁剪帧范围，调整帧率与尺寸、调色板量化，导出新 GIF 或将帧抽成 PNG 打包 ZIP。 |
| `image-color-adjust.html` | 图片批量调色 | 选择或拖入文件夹 / 图片，批量调整亮度（明暗）、对比度与饱和度，滑杆即时重算预览，输出文件名追加 `_adjust` 后缀，支持逐张下载与保留子目录的零依赖 ZIP 打包。 |
| `color-extractor.html` | 图片主色提取 | 选择文件夹或多张图片，批量提取主色板（HEX / RGB / HSL），按像素占比排序，支持忽略透明 / 灰度 / 近黑近白、全局配色聚合与 CSV / JSON / TXT 导出。 |
| `pixelate.html` | 图片像素化 | 选择文件夹或拖入图片，批量转成像素风格；可调像素块大小（2–48px）与调色板颜色数量（2–64 色或保留原色），保持原尺寸硬边放大，透明底或纯色背景，下载文件名追加 `_pixel` 后缀，支持逐张下载与保留子目录的零依赖 ZIP 打包。 |
| `json-tool.html` | JSON工具 | 解析校验、格式化、压缩成一行、压缩转义、JSON 着色视图、Unicode 中文互转、JSON / XML 互转、实体编码 / 解码、两段 JSON 对比。 |
| `text-encoder.html` | 文本编码工具 | 对文本进行 Base64、Base64 URL、URL 百分号、HTML 实体、Unicode 转义、Hex、Binary、Base32、JSON 字符串、ROT13、摩斯密码的编码与解码；支持中文与 Emoji，实时转换、交换输入输出、全部编码一览与一键复制。 |
| `markdown-editor.html` | Markdown 编辑器 | 左侧编辑、右侧实时预览，工具栏支持标题、加粗、斜体、删除线、代码、列表、编号、任务清单、引用等；可导入 / 导出 `.md`，复制 Markdown 或 HTML，内置示例文档。 |
| `color-picker.html` | 拾色器 | HSV 面板选色，RGB / HEX / HSL 互转与复制，预设色板、历史颜色记录；Chrome / Edge 可直接拾取屏幕颜色。颜色数据仅保存在本地。 |
| `password-generator.html` | 密码生成器 | 按字符集与长度生成密码，可自定义排除字符（如易混淆的 `0 o O`），批量生成并保留本次生成记录。 |
| `hash-tool.html` | 文件哈希计算器 | 拖入文件（支持多个），分块流式计算 MD5 / SHA-1 / SHA-256 / SHA-384 / SHA-512 / CRC32；支持算法勾选、大小写切换、粘贴预期哈希自动比对匹配、复制单项或全部、导出 TXT。 |

### 开源工具（外部项目，外链 GitHub 仓库）

| 项目 | 名称 | 说明 |
| --- | --- | --- |
| [Arke](https://github.com/Koimsurai/Arke) | Arke | Rust + GPUI 构建的 Windows 极速文件管理器，GPU 渲染、标签页与双栏对照，内置文件名索引与即时搜索，无遥测、无广告。 |
| [Argus](https://github.com/Ray-lea/Argus) | Argus | 现代 Windows 任务管理器（Rust + GPUI），进程树与资源占用一览，CPU / 内存 / 磁盘 / 网络 / GPU 实时曲线，端口连接与硬件传感器监控。 |
| [Tools3000](https://github.com/yuan278501381/Tools3000) | Tools3000 | 纯原生 C++20 / Rust 的 Windows 一体化效率套件，含秒级文件与全文搜索、剪贴板、离线 OCR 翻译、截图贴图、快速预览、待办与窗口布局等，零 Electron。 |
| [MangoDisk](https://github.com/harry0703/MangoDisk) | MangoDisk | 跨 macOS / Windows / Linux 的磁盘清理与空间分析工具，重复文件清理、应用卸载、开机项管理与系统优化，安全优先、无广告。 |
| [Roomy](https://github.com/krezio/roomy) | Roomy | 面向 Windows 的磁盘空间清理工具，用通俗语言说明每项占用是什么、是否安全，一键清理缓存、临时文件与更新残留，附空间分布图。 |
| [marktext](https://github.com/marktext/marktext) | marktext | 简洁优雅的跨平台 Markdown 编辑器，所见即所得实时预览，支持数学公式、表情符号、多种主题与打字机 / 专注模式，可导出 HTML 与 PDF。 |

## 使用方式

### 方式一：直接打开（推荐）

直接双击对应的 `.html` 文件，或将其拖入 Chrome / Edge 浏览器即可。

### 方式二：本地静态服务器（可选）

如果希望通过 `http://` 方式访问，在本目录启动一个静态服务器：

```powershell
cd J:\AIWorkSpace\Tool
python -m http.server 8080
```

然后在浏览器打开 <http://localhost:8080/>，点击对应工具页面即可。

## 目录结构

```
Tool/
├── index.html              # 灵品工具箱 · 导航首页
├── vtracer.html            # 位图转矢量图（内嵌 WASM）
├── svg-to-png.html         # 矢量图转位图，高清 PNG 导出
├── ico-generator.html      # ICO 生成与解析（双分页）
├── image-grid-collage.html # 图片排列合并
├── texture-size-check.html  # 图片宽高4的倍数（检查与画布补齐）
├── slice.html              # 图片九宫格
├── sprite-player.html      # 序列图播放器
├── image-grayscale.html    # 图片批量置灰（灰度 + _gray 后缀 + ZIP）
├── atlas-splitter.html     # 图集切分（行列切分 / 智能识别 + ZIP）
├── image-resize.html        # 图片批量缩放（指定宽高 + 拉伸/留白/裁切 + ZIP）
├── image-outline-glow.html   # 图片描边发光（描边位置/宽度 + 外发光范围/强度 + ZIP）
├── gif-editor.html         # GIF编辑器（抽帧/删帧/去重/反转/裁剪 + GIF/PNG 导出）
├── image-color-adjust.html # 图片批量调色（亮度/对比度/饱和度 + _adjust 后缀 + ZIP）
├── color-extractor.html    # 图片主色提取（主色板 + 全局聚合 + CSV/JSON/TXT 导出）
├── pixelate.html           # 图片像素化（像素块大小 + 调色板量化 + _pixel 后缀 + ZIP）
├── json-tool.html          # JSON工具
├── text-encoder.html       # 文本编码工具（Base64 / URL / 实体 / Unicode / Hex 等）
├── markdown-editor.html    # Markdown 编辑器
├── hash-tool.html          # 文件哈希计算器（MD5 / SHA 系列 / CRC32）
├── color-picker.html       # 拾色器
├── password-generator.html # 密码生成器
├── README.md               # 项目说明
# 以下为首页「开源工具」分组的外部项目，仅在 index.html 内置清单中以 GitHub 外链卡片展示，本地无对应 HTML：
#   Arke / Argus / Tools3000 / MangoDisk / Roomy / marktext（见 README「开源工具」小节链接）
```

## 浏览器兼容

- 推荐使用最新版 **Chrome / Edge**（Chromium 内核）。
- 「屏幕取色」功能依赖 Chromium 内核，其他浏览器仍可使用面板选色。
- 图片处理依赖浏览器 Canvas 能力，矢量转换依赖 WebAssembly 与 Web Worker。

## 备注

- `vtracer.html` 的矢量转换在本地 WASM 引擎中完成，不会把图片上传到远端。
- 修改任一工具时，无需重新构建；保存 HTML 后刷新浏览器即可生效。
