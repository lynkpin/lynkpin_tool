# HTML 网页小工具集

一组纯前端、零依赖的单文件 HTML 小工具。每个工具都是一个独立的 `.html`，无需安装、无需构建打包，浏览器直接打开即可使用；处理过程在本地完成，数据不上传。

## 特性

- **单文件交付**：样式、脚本、资源全部内联，复制单个 HTML 即可使用。
- **零外部依赖**：不加载任何 CDN、字体或第三方库 / WASM，算法逻辑全部内联在页面脚本中，可离线运行。
- **本地隐私**：图片、音频、文本等均在浏览器内处理，不发送到服务器。
- **互不影响**：各工具相互独立，可单独使用、单独修改。
- **18 种语言**：顶栏语言切换器一键切换简体中文 / 繁體中文 / English / 日本語 / 한국어 / Français / Deutsch / Español / Português / Italiano / Русский / Українська / ไทย / Tiếng Việt / Bahasa Indonesia / Türkçe / Nederlands / Polski，首次访问按浏览器语言自动选择并记住偏好。译文随页面内联，离线可用。

## 多语言（i18n）

全部页面（首页 + 40 个工具页）都已内置 18 种语言：右上角地球图标切换，选择写入 `localStorage['lp-lang']`，刷新与跨标签均保持；切回「简体中文」会逐字还原原文。

- 页面源码文案统一写简体中文，作为翻译源语言；译文由 `_i18n/` 管线机翻（Bing 网页通道）+ `_i18n/overrides.json` 人工校正后**内联进页面**，运行时零网络请求。
- 页面内三块注入：`<style id="lp-i18n-style">`、`<div class="lang-switch">`（自绘切换按钮 + 纸面菜单，内含隐藏的原生 `<select id="langSelect">` 状态锚点）、`<script id="lp-i18n-data">`（字典）与 `<script id="lp-i18n-runtime">`（运行时 IIFE）。
- 运行时按「精确键 → 模板键（`${0}` 占位）→ 前缀合成」顺序匹配文本节点、`title/placeholder/aria-label/alt`、`document.title`，并监听 DOM 变化翻译后续生成的节点；输入框内容与工具输出数据不会被翻译。
- 翻译对象不含 RTL 语言（无阿拉伯语 / 希伯来语），全部按 LTR 排版。
- 品牌名统一显示为 **Lynkpin**：`灵品工具箱` → `Lynkpin Toolbox`、`灵品工具箱首页` → `Lynkpin Toolbox home`、`灵品互娱` → `Lynkpin`，公司全称 → `Lynkpin Interactive Entertainment Information Technology Co., Ltd.`（简体中文界面仍显示「灵品工具箱」原文案）。

改了中文文案或新增工具页后重跑（详见 `AGENTS.md` §4.3）：

```powershell
node _i18n/extract.js     # 抽取全部页面的中文文案
node _i18n/translate.js   # 只为新增文案补翻译（需要联网）
node _i18n/build.js       # 注入字典 + 切换器 + 运行时（幂等）
node _i18n/audit.js       # 译文质检，六项指标须全为 0
```

`audit.js` 的六项指标：非中日韩语种残留汉字、繁体残留简体字、日文残留简体专用字、占位符数量不匹配、空译文、技术记号里的 `+` 丢失；另外会检查繁体界面是否混用了大陆用词（默認/設置/導出/保存/加載）。

## 工具清单

| 文件 | 名称 | 功能说明 |
| --- | --- | --- |
| `index.html` | 灵品工具箱 | 导航首页，按分类展示全部工具，支持搜索、复制链接与新标签打开；通过本地服务器访问时自动发现新增 HTML。 |
| `vtracer.html` | 位图转矢量图 | 本地把图片描摹成 SVG 矢量路径（颜色量化 → 去碎块 → 四连通边界跟踪 → 轮廓简化 → 三次贝塞尔曲线拟合）。提供自动颜色 / 三色 / 六色 / 十六色 / 灰度 / 黑白 / 剪影 / 轮廓等预设，可调颜色数量、去碎块、路径保真度、尖角保留与轮廓平滑，转换前后对比预览，可下载 SVG 与 PNG。 |
| `svg-to-png.html` | 矢量图转位图 | 粘贴 SVG 源码，可选 1×–5× 倍率或自定义尺寸（留空则按倍数），渲染为高清 PNG 并下载。 |
| `ico-generator.html` | ICO 生成与解析 | 双分页工具。**生成页**：上传 / 拖入 / 粘贴图片，批量生成 16–256px 多尺寸图标并打包为标准 `.ico`；支持尺寸预设与自定义、居中适配 / 裁切 / 拉伸、边缘留白、透明或纯色背景、PNG / BMP 内嵌编码、分步高质量缩小、单尺寸 PNG 导出与标签页图标预览。**解析页**：载入 `.ico` / `.cur`，逐条解析 ICONDIR 与目录项，拆出 PNG 内嵌与 BMP（DIB）内嵌图片（含调色板、XOR 位图、AND 透明掩码），显示尺寸 / 位深 / 编码 / 偏移等元信息，支持放大预览、单张或批量导出 PNG。 |
| `image-grid-collage.html` | 图片排列合并 | 选择或拖入文件夹，将图片按指定行列数拼合到一张图中；超出容量自动分页，默认 PNG 透明底，支持点击放大预览。 |
| `layout-composer.html` | 画布层级排版 | 拖入多张图片并建立父子层级，类 Unity UGUI 调整锚点、轴心、位置与自适应适配，支持旋转缩放微调；多尺寸批量导出 PNG/WebP/分层 PSD，可保存 `.psdx` 项目继续编辑。 |
| `texture-size-check.html` | 图片宽高4的倍数 | 拖入文件夹检查图片宽高是否为 4 的倍数（可选 2 / 8 / 16），对不合规图片通过扩大画布批量补齐（左上/居中/右下等锚点，透明或纯色填充），不拉伸、不裁切原图；支持保持原格式、逐张下载或打包为 ZIP 同名替换。 |
| `slice.html` | 图片九宫格 | 上传图片后调整切割线，将四角 / 分块靠拢合并，预览拼接结果并下载合并后的 PNG。 |
| `sprite-player.html` | 序列图播放器 | 拖入一张雪碧图，设置行列数后按帧循环播放；支持帧率调节、正反放、单步跳转、进度拖拽、带编号的分帧网格核对，可导出当前帧 PNG。 |
| `image-grayscale.html` | 图片批量置灰 | 选择或拖入文件夹 / 图片，将其中所有图片批量转为灰度（置灰程度 0%–100% 可调），保持或指定输出格式，下载文件名自动追加 `_gray` 后缀，支持逐张下载与保留子目录的零依赖 ZIP 打包。 |
| `line-art-extractor.html` | 图片线稿提取 | 选择或拖入文件夹 / 图片，批量提取线稿：减淡线稿（反色 + 模糊 + 颜色减淡）与边缘轮廓（Sobel 梯度）两种方式，线条浓度、模糊半径、线条颜色与背景可调；点击结果左右对比原图与线稿，下载文件名追加 `_line` 后缀，支持逐张下载与保留子目录的零依赖 ZIP 打包。 |
| `atlas-splitter.html` | 图集切分 | 上传图集 / 雪碧图，按指定行列均匀切分，或智能识别透明与空白间隙拆出每张子图；支持去除透明 / 空白边、PNG / WebP / JPEG 输出，可逐张下载或零依赖打包 ZIP。 |
| `image-resize.html` | 图片批量缩放 | 选择或拖入文件夹 / 图片，批量缩放到指定宽高（如 128×128），支持拉伸铺满、完整显示留白、铺满裁切三种方式；完整显示的留白处可选透明/纯色填充、模糊背景填充（底层放大模糊、原图居中叠加）或边缘像素延展，模糊强度可调，下载沿用源文件名，支持逐张下载与保留子目录的零依赖 ZIP 打包。 |
| `image-outline-glow.html` | 图片描边发光 | 选择或拖入文件夹 / 图片，批量为图片添加描边与外发光：描边支持外侧 / 居中 / 内侧，宽度、颜色可调，发光范围、颜色与强度可调；按效果自动向外扩大画布，原图不拉伸不裁切，下载文件名追加 `_outline` / `_glow` / `_outline_glow` 后缀，支持逐张下载与保留子目录的零依赖 ZIP 打包。 |
| `image-corner-radius.html` | 图片圆角处理 | 选择或拖入文件夹 / 多张图片，批量为图片四角添加圆角；圆角半径可调，自动限制为不超过图片较短边的一半，保留原尺寸、不拉伸不裁切；支持 PNG / WebP / JPEG 输出与透明底或纯色背景，点击结果左右并排对比原图与圆角效果，下载文件名追加 `_radius` 后缀，支持逐张下载与零依赖 ZIP 打包。 |
| `image-crop.html` | 图片裁剪 | 舞台 + 属性的两栏编辑，属性栏顶部切图层：场景（输出格式与整体导出）、画布（裁剪框，可用 8 个手柄增减四边与四角）、图片（在画布上自由摆放与缩放，可锁定宽高比）三层分离；载入即自动裁掉四周空白（按透明度或空白颜色判定，容差与四周留白可调），拖动带磁吸对齐，滚轮缩放、空格 / 中键平移，被裁掉的部分淡显对照；导出 PNG / WebP / JPEG（透明或纯色底）并直接下载。 |
| `image-signature.html` | 图片签名 | 在图片二进制末尾追加签名块（魔数 + 长度 + CRC32 + JSON），像素数据一个字节都不改、图片照常打开；可填签名人与备注、写入时间戳、记录原文件 SHA-256，支持选择文件夹或多选图片批量写入，已有签名可移除后重写或链式追加；解析页批量回读签名并重算摘要，给出「校验一致 / 已被修改」，可导出 CSV / JSON、取回原始文件，写入结果支持逐张下载与零依赖 ZIP 打包。 |
| `photo-studio.html` | 修图工作室 | 浏览器本地的轻量图层修图：画笔、橡皮擦、直线、矩形、椭圆、油漆桶、文字、取色器与裁剪；支持图层新建 / 复制 / 删除 / 向下合并与不透明度，亮度、对比度、饱和度、色相调整及灰度、反色、怀旧、模糊预设，撤销 / 重做，滚轮缩放与平移，打开图片或拖放导入，导出 PNG / JPEG / WebP。 |
| `gif-editor.html` | GIF编辑器 | 载入 GIF 动图或视频文件（MP4/WebM/MOV）自动抽帧，逐帧管理：隔帧取样、删除或勾选帧、合并相似帧、反转帧序、裁剪帧范围，调整帧率与尺寸、调色板量化，导出新 GIF 或将帧抽成 PNG 打包 ZIP。 |
| `image-color-adjust.html` | 图片批量调色 | 选择或拖入文件夹 / 图片，批量调整亮度（明暗）、对比度与饱和度，滑杆即时重算预览，输出文件名追加 `_adjust` 后缀，支持逐张下载与保留子目录的零依赖 ZIP 打包。 |
| `color-extractor.html` | 图片主色提取 | 选择文件夹或多张图片，批量提取主色板（HEX / RGB / HSL），按像素占比排序，支持忽略透明 / 灰度 / 近黑近白、全局配色聚合与 CSV / JSON / TXT 导出。 |
| `pixelate.html` | 图片像素化 | 选择文件夹或拖入图片，批量转成像素风格；可调像素块大小（2–48px）与调色板颜色数量（2–64 色或保留原色），保持原尺寸硬边放大，透明底或纯色背景，下载文件名追加 `_pixel` 后缀，支持逐张下载与保留子目录的零依赖 ZIP 打包。 |
| `avatar-extractor.html` | 角色头像提取 | 选择或拖入文件夹 / 图片，批量把角色图、立绘裁成统一头像：画布默认 128×128（可选 64–512 或自定义宽高），每张画布可按住拖动构图、滚轮以鼠标位置为中心缩放或拖动滑杆缩放，提供适应 / 铺满 / 顶部 / 居中 / 主体包围盒居中 / 重置取景与批量套用、统一缩放，输出 PNG / WebP / JPEG（透明底或纯色底，可关闭平滑缩放做像素风），文件名默认追加 `_128x128` 尺寸后缀，支持逐张下载与保留子目录的零依赖 ZIP 打包。 |
| `json-tool.html` | JSON工具 | 解析校验、格式化、压缩成一行、压缩转义、JSON 着色视图、Unicode 中文互转、JSON / XML 互转、实体编码 / 解码、两段 JSON 对比。 |
| `text-encoder.html` | 文本编码工具 | 对文本进行 Base64、Base64 URL、URL 百分号、HTML 实体、Unicode 转义、Hex、Binary、Base32、JSON 字符串、ROT13、摩斯密码的编码与解码；支持中文与 Emoji，实时转换、交换输入输出、全部编码一览与一键复制。 |
| `markdown-editor.html` | Markdown 编辑器 | 左侧编辑、右侧实时预览，工具栏支持标题、加粗、斜体、删除线、代码、列表、编号、任务清单、引用等；可导入 / 导出 `.md`，复制 Markdown 或 HTML，内置示例文档。 |
| `color-picker.html` | 拾色器 | HSV 面板选色，「调色盘」标签页内置 Material、Tailwind、Nord、Solarized 等多套著名配色组合可一键取用，RGB / HEX / HSL 互转与复制，历史颜色记录；Chrome / Edge 可直接拾取屏幕颜色。颜色数据仅保存在本地。 |
| `password-generator.html` | 密码生成器 | 按字符集与长度生成密码，可自定义排除字符（如易混淆的 `0 o O`），批量生成并保留本次生成记录。 |
| `pomodoro-timer.html` | 番茄钟 | 专注 / 短休息 / 长休息循环计时，可设专注与休息时长、长休息间隔；支持自动开始下一段、结束提示音（音量可调）、桌面通知、任务清单与当前任务，统计今日番茄、专注分钟、累计番茄与连续天数，数据仅保存在本地。 |
| `timer-tool.html` | 计时器 | 正计时 / 倒计时双模式：正计时显示到百分秒并可计次记录单圈与总计（支持复制、清空）；倒计时按时 / 分 / 秒设定并内置 1 分钟–1 小时常用预设，环形进度随剩余时间收缩、最后 10 秒转红；支持暂停续计、结束时三声提示音与桌面通知，空格 / R / L 快捷键，设置保存在本机浏览器。 |
| `todo-list.html` | 待办清单 | 本地待办清单，列表与四象限两种视图：添加、勾选完成、双击改写、删除，按「重要 / 紧急」两个轴分类（重要且紧急 / 重要不紧急 / 紧急不重要 / 不重要不紧急），四象限视图里可把任务拖进对应象限，支持全部 / 进行中 / 已完成筛选、关键字搜索、手动拖拽或按象限 / 创建时间排序；数据保存在本机浏览器（`localStorage`），可导出 / 导入 JSON 与导出、复制 Markdown，清空需二次确认。 |
| `sticky-notes.html` | 便签工具 | 本地便签板（瀑布流照片墙自适应排版，卡片按长短自动补位、不留大空白）：新建、置顶、六种配色、搜索、多种排序，排列模式可切换「照片墙模式（保留各卡所在列，只往下挤，可点整理排列重排）/ 整齐网格」并支持最大列数控制（自动 / 最多 1~6 列，窄屏自动减列，偏好本地记忆），内容自动保存到本机浏览器（`localStorage`），支持导出 JSON / TXT 与导入备份，清空需二次确认。 |
| `memo-notes.html` | 备忘录 | 三栏式信息管理：左侧分类树（新建 / 重命名 / 删除），中间列表按标签云、关键字搜索（命中高亮）与「最近修改 / 最近创建 / 按标题」排序筛选，右侧直接编辑并支持 Markdown 实时预览（标题、粗体、列表、任务项、引用、代码块、链接）；列表条目悬停即可置顶 / 收藏 / 删除，删除后 6 秒内可「撤销」找回；每条备忘可置顶、收藏、打最多 8 个标签，显示字符数与创建时间；多标签页自动同步，排序偏好记忆；支持导出单条 / 全部 Markdown、导出 JSON 备份与导入合并、清空二次确认、`Ctrl N` / `Ctrl S` / `Ctrl F` / `↑ ↓` / `Esc` 快捷键；数据保存在本机浏览器（`localStorage`），全程离线。 |
| `habit-checkin.html` | 每日习惯打卡 | 本地习惯打卡：新建习惯（图标可选 / 一键套用常用习惯），点圆形按钮完成今日打卡、点右侧 7 个格子回补或撤销最近 7 天，点开热力图里的任意一天可逐条补打或批量打卡；自动统计今日完成率、当前与最长连续天数、累计次数与坚持天数，热力图回顾近 12 周；支持调整习惯顺序、更换图标、双击改名、删除可撤销与清空二次确认，数据保存在本机浏览器（`localStorage`），可导出 / 导入 JSON 与导出 Markdown。 |
| `music-player.html` | 音乐播放器 | 拖入音频文件或整个文件夹（含子目录）即建立本地播放列表，自动解析 MP3 标签（标题 / 歌手 / 专辑 / 内嵌专辑封面），无标签时从文件名推测；支持进度拖拽、上一首 / 下一首、音量与静音、0.5×–2× 倍速、顺序 / 列表循环 / 单曲循环 / 随机播放四种模式、实时频谱可视化、搜索过滤与移除单曲，播放参数保存在本机，音频不上传任何服务器。 |
| `audio-multitrack-editor.html` | 多轨音频剪辑 | 左中右三栏：左侧素材库以清单列出音频、双击或 ＋ 加入时间线、也可直接把素材拖到某条轨道上的落点，中间多轨编辑区，右侧片段与轨道属性；拖入文件即成为片段，可拖动移动（可上下换轨）、拖边修剪、在播放头分割、复制与删除，逐片段设淡入淡出与增益；轨道可在当前轨下方新建、可删除（均支持撤销），并可改名、调音色（原声 / 低沉 / 温暖 / 明亮 / 通透 / 人声 / 电话 / 复古 + 强度）、调音量、声像、静音与独奏，可拖标尺设循环区间、Ctrl + 滚轮缩放、按网格吸附；播放用 Web Audio 按段预排，导出用 OfflineAudioContext 离线渲染 44.1 kHz / 16 bit 立体声 WAV；工程可存为含音频数据的 JSON 再载入。全程本地处理，音频不上传。 |
| `video-editor.html` | 多轨视频剪辑 | 多轨时间线剪辑：素材库可一键向左收纳成窄条给预览让位，把视频、音频、图片与文字片段拖到轨道上，可新建视频轨/音频轨、在轨道头一键删除轨道（右键可清空或删除，同类型至少保留一条），轨道片段带缩略图/胶片条，可拖动移动（上下换轨）、拖边修剪、在播放头分割、复制与删除，每个片段可设入场与出场动画（右侧面板分「属性 / 动画」两个标签页；淡入淡出、四向飞入飞出、缩放入场 / 缩小消失、旋转入场 / 旋转消失，各占时长一半以内），两个片段接缝可加过渡（交叉溶解 / 黑场 / 横向擦除 / 滑动推入 / 缩放溶解），磁吸吸附与缩放；Canvas 逐轨合成（画面适配、位移、缩放、旋转、翻转、不透明度，文字片段可调字号颜色对齐）实时预览；导出用 canvas.captureStream + MediaRecorder 实时录制 VP9 或 VP8 + Opus 的 WebM 成片，可选码率与监听。全程本地处理，素材不上传。 |
| `metronome.html` | 节拍器 | 练琴用的电子节拍器：20–300 BPM 可调，支持每小节拍数（2–16 拍）、每拍细分（1 / 2 / 3 / 4 击）、自定义重音拍与五种合成音色（木质点击 / 电子嘀声 / 鼓组 / 沙锤 / 牛铃），音量实时可调；带摆锤与拍点动画、小节计数、Tap 测速、渐快练习（每 N 小节按 1 / 2 / 5 BPM 步进提速）、开始前 1–2 小节预备拍、+ − 长按连续调速、空格与 ↑↓ ←→ / T 快捷键，用 Web Audio 精确定时，全程离线、设置仅存本机。 |
| `guitar-tuner.html` | 吉他调音器 | 麦克风实时调音：McLeod Pitch Method（NSDF 归一化平方差 + 抛物线插值）检测基频，显示音名、音分偏差、指针刻度盘与「偏低拧紧 / 偏高拧松」提示；吉他与尤克里里一键切换，内置标准 / Drop D / 降半音 / Open G / Open D / DADGAD 六种吉他调弦与标准 / 低音 G / D 调弦 / 巴里东四种尤克里里调法，可自动识别弦或手动锁定，A4 基准 415–466 Hz 可调，附合成拨弦参考音；音频只在本地分析，纯离线可用。 |
| `world-clock.html` | 世界时钟 | 同时查看北京、纽约、伦敦等多个时区的当前时间：自动识别本机时区并以大号时钟显示本机时间，每张卡片显示城市与国家 / 地区、当地时分秒、日期星期、UTC 偏移与相对本机的时间差，并按当地时段（凌晨 / 早上 / 上午 / 下午 / 晚上 / 夜晚）自动配色与标注，一眼看出早晚；每张卡片都带一条一天进度条，本机卡片则用彩带显示 0 → 24 点的位置并给出「今天已过 xx%」；跨日城市额外标注「比本机快 / 慢一天」；内置 70 余个常用城市，搜索框可检索 `Intl` 提供的全部时区 ID 添加，最多同时查看 24 个；支持 24 / 12 小时制、显示秒、显示日期开关，一键复制全部时间，可恢复默认城市。时差与夏令时由浏览器时区数据库计算，选择与开关保存在本机浏览器，全程离线。 |
| `hash-tool.html` | 文件哈希计算器 | 拖入文件（支持多个），分块流式计算 MD5 / SHA-1 / SHA-256 / SHA-384 / SHA-512 / CRC32；支持算法勾选、大小写切换、粘贴预期哈希自动比对匹配、复制单项或全部、导出 TXT。 |
| `ip-lookup.html` | IP 查询 | 默认打开自动同时查询本机公网 IPv4（走 IPv4 专用端点）、公网 IPv6 与内网 IPv4，展示归属地与运营商；支持任意 IPv4 / IPv6 / 域名（自动 DoH 解析）与多目标批量查询、查询历史（仅内存）、一键复制与 CSV 导出；归属地主备多接口容错，离线打开界面仍可用。 |
| `text-diff.html` | 文本 Diff 对比 | 逐行对比两段文本差异（Myers 算法），新增 / 删除 / 修改三色标注、统一与分栏视图、修改行内单词级高亮；可忽略大小写、行尾空白与空行，支持拖入文本文件、复制结果与导出标准 unified `.diff` 补丁。 |
| `text-dedup.html` | 文字去重 | 默认逐字去掉重复的字、字母或符号（保留首次出现顺序，Emoji 不拆碎），也可切换按换行、空白或自定义分隔符的条目去重；可忽略大小写、首尾空白、全角 / 半角差异与空格换行，支持保留末次出现、只留唯一项或排序输出，列出重复项与出现次数，一键复制或导出 `.txt`。 |
| `excel-converter.html` | 表格转换 | 拖入 `.xlsx` / `.xlsm` / `.csv` / `.tsv` 后在本地解析：展开 ZIP 取工作表 XML（共享字符串、样式日期格式、inlineStr、布尔与公式值），按 A1 引用还原二维表并分工作表预览；可导出 CSV / TSV（分隔符与 BOM 可选）、JSON（首行作键或二维数组）、HTML 表格、Markdown 表格，或回写为多工作表 `.xlsx`（inlineStr + 日期数字格式，手写 ZIP 打包），全部工作表导出时自动压缩为 ZIP。 |
| `publish-assistant.html` | 一文多发助手 | 用 Markdown 图文混排写一篇稿，实时生成小红书 / 小黑盒 / B站专栏三套成稿：按平台限制（标题字数、正文字数、图片张数）自查，Markdown 自动降级为带 ✦ 小标题的纯文本或保留富文本，图片自动压到平台合适尺寸；可一键复制成稿（B站附富文本 HTML）到剪贴板粘贴发布，或打包 ZIP（各平台文件夹含标题、正文与按编号命名的图片）用于批量上传。 |
| `calendar-tool.html` | 日历 | 公历 + 农历双历日历，**月 / 周 / 年 / 日程四视图**切换（年视图 12 个迷你月历可一键跳月，日程视图按日列出未来 60 天）；格子右上角标注法定节假日放假「休」与调休上班「班」（依据国务院办公厅通知，已收录 2025–2027 年），顶部假期条显示「假期第几天 / 距下个假期还有几天」；农历、传统节日与公历节日自动标注，可切换周一 / 周日起始、显示周数（ISO 周）；日程支持时间、备注、颜色标记与**重复规则**（每天 / 每周 / 每月 / 每年 / **每个工作日**——工作日规则自动跳过法定假期、把调休上班日算作工作日，可「取消这一次」或截至日期）、**完成勾选**、**到期提醒**（准时 / 提前 10 分钟 / 1 小时 / 1 天，可选桌面通知）、**全文搜索**、**拖拽改期**、键盘快捷键（←/→、T、1–4、/）；支持导出标准 iCalendar（.ics，含 RRULE / EXDATE / VALARM）与 **JSON 备份 / 恢复**，另附打印当前视图；农历由浏览器 `Intl` 中国历法计算，数据保存在本机浏览器（`localStorage`），全程离线。 |
| `calculator.html` | 科学计算器 | 标准 / 科学 / 进制三种模式：四则运算、括号、百分比与正负号，科学模式再加三角与反三角（DEG / RAD 可切）、ln / log、平方根、平方、任意乘方、阶乘、π、e、倒数与 Ans 引用上次结果；真算式解析器支持优先级、右结合乘方、省略乘号（2π、3(4+5)）与自动补全右括号，输入时实时预览结果，回车求值；保留 60 条历史记录（点击可回填算式，可一键清空），结果可复制，结果按 12 位有效数字显示、超范围转科学计数法；进制模式可在十进制 DEC、十六进制 HEX、八进制 OCT、二进制 BIN 之间输入互转（切换进制保持数值不变，逐项列出四种写法，点击任意一行复制，BigInt 支持任意长度整数，并给出二进制位数与字节数）；全键盘操作，记录与角度 / 进制设置只存本机。 |

### 开源工具（外部项目，外链 GitHub 仓库）

> 卡片图标取自各仓库内的官方 logo，已缓存到本地 `assets/oss/` 目录（图片产物，不纳入版本库）；图标加载失败时回退为 GitHub 标识。

| 项目 | 名称 | 说明 |
| --- | --- | --- |
| [Arke](https://github.com/Koimsurai/Arke) | Arke | Rust + GPUI 构建的 Windows 极速文件管理器，GPU 渲染、标签页与双栏对照，内置文件名索引与即时搜索，无遥测、无广告。 |
| [Argus](https://github.com/Ray-lea/Argus) | Argus | 现代 Windows 任务管理器（Rust + GPUI），进程树与资源占用一览，CPU / 内存 / 磁盘 / 网络 / GPU 实时曲线，端口连接与硬件传感器监控。 |
| [Tools3000](https://github.com/yuan278501381/Tools3000) | Tools3000 | 纯原生 C++20 / Rust 的 Windows 一体化效率套件，含秒级文件与全文搜索、剪贴板、离线 OCR 翻译、截图贴图、快速预览、待办与窗口布局等，零 Electron。 |
| [MangoDisk](https://github.com/harry0703/MangoDisk) | MangoDisk | 跨 macOS / Windows / Linux 的磁盘清理与空间分析工具，重复文件清理、应用卸载、开机项管理与系统优化，安全优先、无广告。 |
| [Roomy](https://github.com/krezio/roomy) | Roomy | 面向 Windows 的磁盘空间清理工具，用通俗语言说明每项占用是什么、是否安全，一键清理缓存、临时文件与更新残留，附空间分布图。 |
| [marktext](https://github.com/marktext/marktext) | marktext | 简洁优雅的跨平台 Markdown 编辑器，所见即所得实时预览，支持数学公式、表情符号、多种主题与打字机 / 专注模式，可导出 HTML 与 PDF。 |
| [artcraft](https://github.com/storytold/artcraft) | artcraft | 面向艺术家、设计师与影视创作者的创作引擎，集成 3D 图形、AI 图像与视频生成等能力，统一编排创意素材与流程。 |
| [tailscale](https://github.com/tailscale/tailscale) | tailscale | 基于 WireGuard 的简易安全组网工具，零配置把多台设备连成私有虚拟网络，支持 2FA 与跨平台访问，打通家庭与办公设备。 |
| [crossdesk](https://github.com/kunkundi/crossdesk) | crossdesk | 轻量跨平台远程桌面软件，支持电脑、浏览器网页端与 iOS / Android 客户端控制 Windows、macOS、Linux，支持局域网直连与设备 ID 连接。 |
| [Flow.Launcher](https://github.com/Flow-Launcher/Flow.Launcher) | Flow.Launcher | Windows 快速文件搜索与应用启动器，支持 Everything 与系统索引、系统命令、Shell 命令及丰富的社区插件，绿色便携、键盘驱动。 |
| [LocalSend](https://github.com/localsend/localsend) | LocalSend | 开源跨平台局域网文件互传工具，无需联网、无需账号，支持手机与电脑间快速发送图片、文件与文本，可作为 AirDrop 的跨端替代。 |
| [Concat](https://github.com/jub0t/Concat) | Concat | 开源剪映（CapCut）替代视频编辑器，支持字幕剪辑、口播去废词、长视频转竖屏、自动字幕、踩点剪辑与 AI 语音，无水印、离线可用，附带 MCP。 |
| [photocraft](https://github.com/storytold/photocraft) | photocraft | 纯 Rust 从零编写的开源图像编辑器，类 Photoshop 工作流，支持图层、蒙版、调整层、图层样式、文字、矢量与画笔，可读写 PSD 文件，GPU 合成、离线可用。 |
| [wordcraft](https://github.com/storytold/wordcraft) | wordcraft | 纯 Rust 编写的开源文字处理器，类 Ribbon 界面，支持样式、表格、修订、引用与邮件合并，读写 .docx，原生运行于 macOS / Windows / Linux / BSD，也可在浏览器中通过 WebAssembly 使用。 |
| [gridcraft](https://github.com/storytold/gridcraft) | gridcraft | 纯 Rust 编写的高性能开源电子表格，含 500+ 函数、动态数组、LET/LAMBDA、条件格式、冻结表头、图表与数据透视，支持 xlsx/CSV/TSV 等格式，原生及 WebAssembly 运行。 |
| [pdfcraft](https://github.com/storytold/pdfcraft) | pdfcraft | 纯 Rust 编写的开源 PDF 阅读与编辑工作台，可阅读、整理、合并、拆分与加密 PDF，内置扫描 OCR 与文字校对，支持多平台与 Web 端。 |
| [vectorcraft](https://github.com/storytold/vectorcraft) | vectorcraft | 纯 Rust 编写的开源矢量绘图工具，钢笔与直接选择、贝塞尔锚点、路径运算、图层与智能参考线，支持 SVG / PDF / PNG 等导入导出，多线程高性能渲染。 |
| [7zip](https://github.com/ip7z/7zip) | 7zip | 经典开源文件压缩管理器，高压缩比的 7z 格式支持 LZMA/LZMA2，兼容 ZIP、RAR、TAR、GZ 等常见格式，支持 AES-256 加密压缩包与分卷压缩。 |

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
├── vtracer.html            # 位图转矢量图（本地描摹引擎，纯 JS）
├── svg-to-png.html         # 矢量图转位图，高清 PNG 导出
├── ico-generator.html      # ICO 生成与解析（双分页）
├── image-grid-collage.html # 图片排列合并
├── layout-composer.html     # 画布层级排版（UGUI 式 Anchors/Pivot/Position/铺满适配 + 父子层级 + 多尺寸 PNG/WebP/分层 PSD 导出 + .psdx 项目文件保存/打开）
├── texture-size-check.html  # 图片宽高4的倍数（检查与画布补齐）
├── slice.html              # 图片九宫格
├── sprite-player.html      # 序列图播放器
├── image-grayscale.html    # 图片批量置灰（灰度 + _gray 后缀 + ZIP）
├── line-art-extractor.html # 图片线稿提取（减淡/边缘轮廓 + 原图对比 + _line 后缀 + ZIP）
├── atlas-splitter.html     # 图集切分（行列切分 / 智能识别 + ZIP）
├── image-resize.html        # 图片批量缩放（指定宽高 + 拉伸/留白/裁切 + 留白纯色/模糊/边缘延展 + ZIP）
├── image-outline-glow.html   # 图片描边发光（描边位置/宽度 + 外发光范围/强度 + ZIP）
├── image-corner-radius.html # 图片圆角处理（圆角半径 + 透明/纯色背景 + 原图对比 + ZIP）
├── image-crop.html          # 图片裁剪（场景/画布/图片三层 + 属性栏切图层 + 自动去空白 + PNG/WebP/JPEG）
├── image-signature.html     # 图片签名（文件末尾写入签名 + 回读解析/SHA-256 校验 + 批量 + ZIP）
├── photo-studio.html        # 修图工作室（图层 + 画笔/形状/文字/取色/裁剪 + 调色滤镜 + 撤销重做 + PNG/JPEG/WebP）
├── gif-editor.html         # GIF编辑器（视频/GIF 抽帧、删帧/去重/反转/裁剪 + GIF/PNG 导出）
├── image-color-adjust.html # 图片批量调色（亮度/对比度/饱和度 + _adjust 后缀 + ZIP）
├── color-extractor.html    # 图片主色提取（主色板 + 全局聚合 + CSV/JSON/TXT 导出）
├── pixelate.html           # 图片像素化（像素块大小 + 调色板量化 + _pixel 后缀 + ZIP）
├── avatar-extractor.html   # 角色头像提取（128×128 头像画布 + 拖动构图/滚轮缩放 + 主体居中 + 尺寸后缀 + ZIP）
├── json-tool.html          # JSON工具
├── text-encoder.html       # 文本编码工具（Base64 / URL / 实体 / Unicode / Hex 等）
├── markdown-editor.html    # Markdown 编辑器
├── hash-tool.html          # 文件哈希计算器（MD5 / SHA 系列 / CRC32）
├── ip-lookup.html          # IP 查询（公网 IPv4 / IPv6 同显 + 归属地 + 内网 IPv4 + 域名 DoH / 批量查询）
├── text-diff.html          # 文本 Diff 对比（Myers 逐行差异 + 单词级高亮 + 统一 / 分栏视图 + .diff 导出）
├── text-dedup.html         # 文字去重（按行/空白/自定义分隔 + 归一化比较 + 重复项统计 + .txt 导出）
├── excel-converter.html    # 表格转换（xlsx/csv 解析 + 多表预览 + CSV/JSON/HTML/MD/xlsx 导出）
├── publish-assistant.html  # 一文多发助手（Markdown 图文混排 + 多平台成稿适配 + 发布包 ZIP）
├── color-picker.html       # 拾色器
├── password-generator.html # 密码生成器
├── pomodoro-timer.html     # 番茄钟（专注/休息循环 + 提示音/通知 + 任务清单 + 本地统计）
├── timer-tool.html          # 计时器（正计时计次 + 倒计时预设 + 环形进度 + 提示音/通知）
├── sticky-notes.html       # 便签工具（置顶 + 配色 + 搜索排序 + localStorage 自动保存 + JSON/TXT 导出导入）
├── memo-notes.html         # 备忘录（分类归档 + 标签筛选 + 全文搜索 + Markdown 预览 + localStorage 自动保存 + JSON/Markdown 导入导出）
├── todo-list.html          # 待办清单（优先级 + 筛选搜索 + 拖拽排序 + localStorage 自动保存 + JSON/Markdown 导入导出）
├── habit-checkin.html      # 每日习惯打卡（今日打卡 + 7 天回补 + 连续统计 + 12 周热力图 + localStorage + JSON 导入导出）
├── music-player.html       # 音乐播放器（拖放建列表 + ID3 标签/封面 + 倍速/循环/随机 + 频谱 + 纯本地）
├── audio-multitrack-editor.html # 多轨音频剪辑（素材库 + 三栏 + 拖动/修剪/分割 + 淡入淡出 + 音量声像 + 循环区间 + WAV 离线渲染导出 + 工程存取）
├── video-editor.html            # 多轨视频剪辑（多轨时间线 + 新建/删除轨道 + 拖动/跨轨/修剪/分割 + 片段缩略图 + 出入场动画 + 过渡转场 + 画布合成预览 + 文字片段 + WebM 实时录制导出）
├── metronome.html          # 节拍器（20–300 BPM + 拍数/细分/重音 + 5 种合成音色 + Tap 测速 + 预备拍 + 渐快练习 + 纯本地）
├── guitar-tuner.html       # 吉他调音器（麦克风测音高 + 音分刻度盘 + 吉他/尤克里里切换 + 6/4 种调弦 + A4 基准可调 + 参考音 + 纯本地）
├── world-clock.html        # 世界时钟（本机大时钟 + 多时区卡片 + 时差/夏令时换算 + 搜索添加时区 + 纯本地）
├── calendar-tool.html      # 日历（公历 + 农历 + 休/班 + 月/周/年/日程四视图 + 重复日程 + 完成/提醒 + 搜索/拖拽 + ICS/JSON 备份）
├── calculator.html         # 科学计算器（标准/科学/进制三种模式 + 真算式解析 + DEC/HEX/OCT/BIN 互转 + DEG/RAD + 历史记录 + 纯本地）
├── _i18n/                  # 多语言管线（抽取 / 机翻 / 回填 / 注入 / 质检，见「多语言」小节）
│   ├── extract.js          # 扫描页面抽中文文案 → pages.json + all.json
│   ├── translate.js        # 缺键机翻为 17 种语言 → translations.json（需联网）
│   ├── resync.js           # 从已构建页面离线还原 translations.json
│   ├── build.js            # 注入字典 + 语言切换器 + 运行时（幂等）
│   ├── audit.js            # 译文质检（残留汉字 / 占位符 / 空译文 / 丢加号 / 繁体用词）
│   ├── runtime.js          # 页面内联的多语言运行时 IIFE
│   ├── overrides.json      # 人工校正 / 品牌口径（优先于机翻）
│   ├── pages.json          # 每页键列表（extract 生成）
│   ├── all.json            # 全局去重键（extract 生成）
│   └── translations.json   # 翻译缓存（2.6MB，不入库，resync 可离线还原）
├── README.md               # 项目说明
# 以下为首页「开源工具」分组的外部项目，仅在 index.html 内置清单中以 GitHub 外链卡片展示，本地无对应 HTML：
#   Arke / Argus / Tools3000 / MangoDisk / Roomy / marktext（见 README「开源工具」小节链接）
# assets/oss/                 # 上述开源项目的官方 logo 缓存（svg/png，图片产物，已在 .gitignore 忽略）
# assets/company-logo-*.png   # 站点品牌 LYNKPIN GAME 标志（浅色/深色两套，顶栏左侧使用）
```

## 浏览器兼容

- 推荐使用最新版 **Chrome / Edge**（Chromium 内核）。
- 「屏幕取色」功能依赖 Chromium 内核，其他浏览器仍可使用面板选色。
- 图片处理依赖浏览器 Canvas 能力，矢量转换依赖 WebAssembly 与 Web Worker。

## 备注

- `vtracer.html` 的矢量描摹在浏览器本地脚本中完成，不会把图片上传到远端。
- 修改任一工具时，无需重新构建；保存 HTML 后刷新浏览器即可生效。
- 多语言译文已内联到各页面，运行时不发任何请求；只有改了中文文案、新增页面时才需要联网重跑 `_i18n/translate.js`。



