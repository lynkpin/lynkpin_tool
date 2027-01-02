# AGENTS.md · 灵品工具箱开发规范

本文件是「灵品工具箱」项目的权威约定。当被要求**新建、修改或发布任一工具 HTML 页面**时，必须严格遵循本规范，保证全站风格、主题、结构、注册方式一致。

## 0. 项目本质与红线

- 每个工具是**一个独立的单文件 `.html`**：样式、脚本、图标、逻辑全部内联，禁止外链 CDN / 字体 / npm 包 / 图片资源；处理引擎（含算法）也必须内联在页面脚本里，不引入 WASM / 第三方二进制。
- **零构建、可离线**：双击即可运行，`file://` 与 `http://` 都要能正常工作。
- **本地隐私**：所有图片、文本、文件处理都在浏览器内完成，绝不向任何服务器上传数据。
- **互不影响**：工具之间除复用「设计令牌 + 主题脚本」外不共享运行时状态，可单独修改。
- 修改任一页面后**无需重新构建**，保存 HTML 刷新浏览器即可生效。

## 1. 命名与文件约定

- 文件名：小写 + 连字符，语义化，`.html` 结尾（例：`image-grid-collage.html`、`text-encoder.html`）。
- 页面 `<title>`：`{工具中文名} · 灵品工具箱`（首页 `index.html` 例外，固定为 `灵品工具箱`）。
- 面包屑 `.site-crumb`、正文 `<h1>`、导航页 `BUILTIN[].name`、README 名称 **四处必须完全一致**。
- 显示名称用中文简名，避免内部技术词（如已把「Unity 贴图尺寸检查」对外改名「图片宽高4的倍数」，仅副标题保留背景说明）。

## 2. 每个工具页必须包含的结构骨架

按以下顺序，且**逐字复用基准页的样式与脚本块**，不要重写或改设计令牌值。

### 2.1 设计令牌（`:root`，浅色基准）

```css
:root{
  --bg:#f4f6f9; --card:#ffffff; --panel:#ffffff;
  --border:#e3e8ef; --line:#e3e8ef;
  --text:#1f2937; --muted:#6b7280;
  --primary:#2563eb; --accent:#2563eb;
  --primary-hover:#1d4ed8; --primary-dark:#1d4ed8; --accent-hover:#1d4ed8;
  --primary-soft:#eff6ff; --accent-soft:#eff6ff;
  --on-primary:#fff; --primary-text:var(--primary);
  --radius:12px;
  --shadow:0 1px 2px rgba(16,24,40,.04), 0 4px 14px rgba(16,24,40,.03);
}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
  background:var(--bg); color:var(--text); line-height:1.5; padding:0;}
.wrap{max-width:100%; margin:0 auto; padding:24px 20px 60px;}
h1{font-size:22px;}
button{font-family:inherit; border-radius:8px;}
```

> **页面铺满全宽**：`.wrap` / `.page` / `.layout` 与页头 `.site-bar` / `header` 一律 `max-width:100%; box-sizing:border-box`，横向内边距统一 `20px`，让内容撑满视口左右两侧（不再有 1080/1120/1200/1440 等居中窄容器）。宽表格、左右分栏、三栏编辑器同样按此写法，靠内部栅格（`minmax(0,1fr)` + 固定侧栏）控制比例；≤900px 时回退上下排列。
> 需要窄列的只有"内容列"而非页面壳——例如 `memo-notes.html` 的编辑器正文 `.ed-body`、各页 `.subtitle` 导读、`metronome/pomodoro` 的仪表区，这些内层列宽可以保留。

### 2.2 主题系统 CSS（`/* ===== 灵品工具箱 · 主题系统 ===== */`）

必须包含统一的深浅变量块（深色基准）：

```css
:root{
  --panel-2:#f8fafc; --surface-2:#f1f5f9; --text-2:#4b5563; --hover:#eff6ff;
  --ok:#16a34a; --ok-soft:#f0fdf4; --danger:#dc2626; --danger-soft:#fef2f2;
  --checker:#e9edf1; --checker-alt:#ffffff;
}
:root[data-theme="dark"]{
  --bg:#0f1420; --card:#171e2e; --panel:#171e2e; --panel-2:#1f2739;
  --surface-2:#1f2739; --text:#e8edf7; --text-2:#b8c4cf; --muted:#93a1bd;
  --border:#2b3550; --line:#2b3550;
  --primary:#4f8cff; --accent:#4f8cff;
  --primary-hover:#6ba0ff; --primary-dark:#6ba0ff; --accent-hover:#6ba0ff;
  --primary-soft:#1c2a45; --accent-soft:#1c2a45; --hover:#22304a;
  --ok:#2ecc71; --ok-soft:#13362b; --warn:#f5a623; --danger:#ff5d5d; --danger-soft:#3a2029;
  --checker:#222a3c; --checker-alt:#171e2e;
  --shadow:0 1px 2px rgba(0,0,0,.28), 0 4px 14px rgba(16,24,40,.22);
}
```

并为本页组件写**逐条 `:root[data-theme="dark"]` 深色覆盖**（表单、按钮、卡片、棋盘格透明预览、状态色等），保证深浅两态都可读。透明预览棋盘格用固定高对比色 `#dfe6ee/#ffffff`，不随主题变暗。

### 2.3 颜色使用铁律（供主题色派生生效）

全站主题色可被用户在设置抽屉里替换，因此**禁止硬编码蓝色 `#2563eb`/`#4f8cff` 或其它强调色**，一律用变量：

- 实心主色按钮 / 激活标签文字 → `color:var(--on-primary)`（脚本会按 WCAG 对比度自动选白字或深墨字）。
- 主色文字 / 链接 / 图标 / hover 前景 → `color:var(--primary-text)`。
- 悬浮底色 → `var(--hover)`；柔和高亮底 → `var(--primary-soft)` / `var(--accent-soft)`。
- 聚焦环 → `var(--primary-ring)`；边框 → `var(--primary-border)`；阴影 → `var(--primary-shadow)`。
- Canvas 辅助线、拖放框等运行时读取的颜色从 `--primary` 实时取值（`getComputedStyle`），不要写死。
- 拖放区 `.dropzone` 统一为 `border:2px dashed var(--primary)`。

### 2.4 顶栏 `.site-bar`（品牌栏）

`<body>` 起始放置，**从左到右固定顺序**如下，子页面必须与首页 `index.html` 完全一致：

1. **品牌 logo 链接** `.brand-logo`（返回首页）：内嵌浅色/深色两套 LYNKPIN GAME 标志，禁止只放一套：

```html
<a class="brand-logo" href="index.html" title="灵品互娱信息科技有限公司">
  <img class="company-logo logo-light" src="assets/company-logo-black.png" alt="LYNKPIN GAME 标志">
  <img class="company-logo logo-dark" src="assets/company-logo-white.png" alt="LYNKPIN GAME 标志">
</a>
```

2. **工具箱品牌链接** `.site-brand`（内联 SVG 工具箱图标 + `<span>灵品工具箱</span>`，返回首页）。
3. 分隔符 `.site-sep`（`/`）+ 面包屑 `.site-crumb`（当前工具名，与 §1 名称一致）。
4. 「全部工具 ↗」`.site-home` → 「公司主页 ↗」`.site-company`(`https://lynkpin.github.io/web/`，`target="_blank" rel="noopener noreferrer"`)。
5. 语言切换器 `.lang-switch`（地球图标 + 原生 `<select id="langSelect">`，见 §2.7）—— 必须紧跟主题按钮**之前**。
6. 主题切换按钮 `.theme-toggle`（太阳/月亮双 SVG，靠 `.icon-sun/.icon-moon` 切换显隐）+ 设置按钮 `#settingsBtn`。

品牌 logo 配套 CSS（随主题切换显隐，高度 26px，宽度自适应）：

```css
.brand-logo{display:inline-flex;align-items:center;flex:none}
.brand-logo .company-logo{height:26px;width:auto;display:block}
:root[data-theme="dark"] .brand-logo .logo-light{display:none}
:root[data-theme="dark"] .brand-logo .logo-dark{display:block}
.brand-logo .logo-dark{display:none}
```

> 注意：`.brand-logo` 必须排在 `.site-brand` **之前**；logo 资源走相对路径 `assets/company-logo-*.png`，不要外链 CDN。基准页 `index.html` 顶栏与 `image-grid-collage.html` 可整段复制。

### 2.5 设置抽屉（外观设置）

在 `</body>` 前放置遮罩 `#settingsMask` 与抽屉 `#settingsDrawer`（`role="dialog" aria-modal="true"`，默认 `inert`）。抽屉含：主题模式（跟随系统/浅色/深色）、主题色（默认 + 8 预设色板 `data-color` + 取色器 `#customColor` + HEX 输入 `#hexInput`）、圆角滑块 `#radiusRange`、紧凑布局开关（工具页该组 `hidden`）、`#settingsReset`/`#settingsDone`。基准页第 1283–1342 行可整段复制。

**DOM ID 契约（脚本按 id 取元素，缺一即报错）**：
`settingsBtn` `settingsMask` `settingsDrawer` `settingsClose` `settingsDone` `settingsReset` `settingsModeHint` `customColor` `hexInput` `radiusRange` `radiusOutput` `compactSwitch`。

> 工具自己的业务控件（滑杆、输入框等）**严禁复用上述 id**，尤其不要把业务滑杆命名为 `radiusRange`——否则会和设置抽屉的「全站 UI 圆角」控件绑定，拖业务滑杆时连带改整页 UI 圆角。业务控件请用语义化前缀（如 `cornerRange`/`cornerRadius`）。
子元素用 `data-mode="auto|light|dark"` 与 `data-color="#rrggbb"|""`（默认空串）标记。

### 2.6 主题 / 设置脚本（同一份 IIFE）

必须注入**与基准页逐字一致**的 `灵品工具箱 · 主题系统` IIFE（基准页第 364–587 行）。其职责：

- 持久化：`localStorage['lp-settings']`（`{mode,color,radius,compact}`）与向后兼容写入 `localStorage['lp-theme']`。
- 首次访问且无存储时继承旧 `lp-theme`，否则按系统偏好；首屏同步执行一次 `apply()`（放在 `</head>` 前，避免闪烁）。
- 由用户所选主色**派生**整套强调色变量（`--primary/--on-primary/--primary-text/--primary-hover/.../--primary-shadow`），深色模式提亮过暗主色，浅/深色保证白字或深墨字 **对比度 ≥ 4.5:1**（WCAG 相对亮度）。**不要改动 `pickInk/primaryText/derive` 的对比度逻辑**。
- 主题切换按钮 `.theme-toggle` 为**浅色 ⇄ 深色两态**（不是三态循环），点击必定切到当前实际显示主题的相反态。
- 跨标签同步：监听 `storage` 事件与 `prefers-color-scheme` 变化，实时 `apply()`。

> 新建页面**严禁自创私有主题 key 或独立主题脚本**；必须并入上述统一机制。

### 2.7 多语言 i18n（18 种语言，必须内联）

整站支持 18 种语言：`zh-CN`（简体，源语言）`zh-TW` `en` `ja` `ko` `fr` `de` `es` `pt` `it` `ru` `uk` `th` `vi` `id` `tr` `nl` `pl`。**不含阿拉伯语等 RTL 语言**，全部按 LTR 排版，不做镜像。

**硬性约定：**

- 页面**源码文案一律写简体中文**，翻译通过构建脚本注入，不手写译文。新增/修改任何中文文案后，必须重跑 `_i18n` 管线（见 §4.3）。
- 每个页面 `<body>` 结束前必须有两块内联脚本，且 **id 固定、顺序固定**：

```html
<script id="lp-i18n-data">window.__LP_I18N={"keys":[...],"data":{"zh-TW":[...],"en":[...], ...}};</script>
<script id="lp-i18n-runtime">/* ===== 灵品工具箱 · 多语言运行时 ===== */ ... </script>
```

- 语言切换器固定放在第一个 `<button class="theme-toggle"` **之前**，结构与基准一致：

```html
<label class="lang-switch" data-lp-ignore="1" title="切换语言" aria-label="切换语言">
  <svg ...地球图标.../>
  <select id="langSelect" class="lang-select"></select>
</label>
```

- 切换器样式由 `<style id="lp-i18n-style">`（插在 `</head>` 前）提供，仿 `.theme-toggle` 尺寸与配色，全部走主题变量；**不要**给 `.lang-switch` 写私有蓝色或固定色。`≤640px` 时顶栏 `flex-wrap:wrap`，切换器 `margin-left:auto` 独占一行尾部。
- 切换器是 `<label>` 里套 `<select>`，极易被页面自己的全局 `label{}` / `select{}` 规则命中（曾导致 `flex-direction:column`、`min-width:140px` 把胶囊撑高撑宽）。因此每页 `<head>` 末尾都要有一段 `<style id="lp-lang-isolate">`，用 `.site-bar .lang-switch` / `.site-bar .lang-switch .lang-select` 两个更高优先级的选择器把 `display/flex-direction/height/min-width/padding/border/background/appearance` 冻结成规范值。新增页面时照抄现有页面的这一段，不要删。
- 内置下拉选项是**各语言的原生名称**（简体中文 / 繁體中文 / English / 日本語 …），由运行时生成，不参与翻译，外层 `data-lp-ignore="1"` 用于让运行时跳过该子树。

**运行时能力（`_i18n/runtime.js`，勿改语义）：**

- 对外 API：`LP_T(str)` 翻译任意串、`LP_LANG()` 当前语言、`LP_SET_LANG(lang)` 切换并持久化；切换时派发 `lp-lang-change` 事件。
- 持久化键 `localStorage['lp-lang']`；首访按 `navigator.language` 判定（`zh-Hant/zh-TW/zh-HK` → `zh-TW`，其余按主语言匹配，兜底 `zh-CN`）；同步 `<html lang>`。
- 翻译对象：文本节点、`title/placeholder/aria-label/alt` 属性、`document.title`、以及 `MutationObserver` 新增的节点与上述属性变更。跳过 `SCRIPT/STYLE/NOSCRIPT/CODE/PRE/TEXTAREA/CANVAS/SVG/IFRAME` 与 `[data-lp-ignore]` 子树；**用户输入框的内容与工具输出的数据不会被翻译**。
- 匹配优先级：精确键 → 模板键（键中含 `${...}`，编译为正则，按字面量长度降序）→ 前缀合成（`收藏` + 动态工具名）。用 `WeakMap` 记录原文，切回 `zh-CN` 时逐字还原。
- 动态拼接文案（如 `当前：浅色（点击切换深色）`、`43 个工具`、`收藏 图片九宫格`）必须由 `_i18n/overrides.json` 或 `_i18n/extract.js` 里的 `COMMON`/`PER_PAGE` 补全整句键，否则会漏翻。

**注意事项：**

- 工具自己动态生成的内容（统计数字、文件名、示例文档、编码结果等）**允许保持原样**，不必强行翻译。
- 新增 UI 文案若含 `<…>` 片段（如 `<b>提示</b>`），运行时按标签切段翻译，不要在文案里混排整段 HTML。
- 翻译源语言固定 `zh-Hans`，机翻通道为 Bing 网页版 `ttranslatev3`（脚本已封装在 `_i18n/translate.js`，需要联网）；**不要**改用 `translate.googleapis.com`（不可达）或 `www.bing.com`（返回空 body）。

## 3. 文件/文件夹处理类工具：拖放模块

图片/文件类工具需要处理拖入文件夹时，复用经测试的 **DataTransfer 同步快照**方案（受限预览环境只传 0 字节占位 File，且异步 `drop` 后 DataTransfer 被清空）：

1. 拖拽监听扩展到**整页**，不只某个 `#dropzone`。
2. 在 `drop` 事件**同步阶段**立即快照 `e.dataTransfer.files`、`items` 的 `webkitGetAsEntry()`、以及 `getAsFileSystemHandle()` 的 Promise；异步阶段只用快照。
3. 过滤文件夹占位 File；识别到占位符时自动唤起 `<input type="file" webkitdirectory>` 兜底。
4. 统一 `webkitdirectory` 与拖放的相对路径规范化（兼容反斜杠 `\`）；`readEntry` 加空批次/异常容错与降级读取。
5. 用自增 `inputSeq` 防止异步读取竞态覆盖；`compose`/主流程加 `finally` 恢复按钮状态。
6. 诊断信息（条目读出、文件/条目/句柄数）保留，便于定位环境问题。

## 4. 新工具的「三处登记」——必须同步

新建一个工具页后，**除自身 HTML 外，一定要同步更新以下两处**（否则首页与文档找不到它）：

### 4.1 `index.html` 的 `BUILTIN` 数组

在数组中追加一行（放在同分类末尾）：

```js
{ file:'your-tool.html', name:'工具中文名', desc:'一句话功能说明（含关键能力点，句号结尾），全文不超过 4 行。', cat:'image', icon:'grid' },
```

- `cat` 取值：`image`（图片处理）｜`text`（文本与数据）｜`util`（实用工具）｜`other`。
- `icon` 为首页卡片图标。**每个本地工具卡片的图标必须互不相同**：先在 `index.html` 的 `ICONS` 里挑一个尚未被占用、语义贴合的 key；现有 key 都不合适时，在 `ICONS` 里新增一条 24×24 描边 SVG path（`stroke="currentColor"`、`stroke-width="1.8"`、`round` 线帽/圆角，与现有风格一致），不要把 path 内联到 `BUILTIN` 数据里。
- **禁止两个本地工具复用同一个 `icon` key**；新增工具前先核对 `ICONS` 与现有 `BUILTIN.icon` 占用，避免重复。开源卡片（`url` 项）用 `iconUrl` 自带品牌 Logo，不计入本地图标集合。
- `icon` 取值见 `index.html` 的 `ICONS` 定义（`vector / png / ico / grid / crop / film / braces / code / doc / picker / key / resize / pixel / sliders / outline / corner / avatar / pen / layout / music / check / clock / sticky / memo / calendar / palette / ico …` 及后续新增项），以代码内实际清单为准。
- `index.html` 在 `http(s)` 下会自动 fetch 目录页补充新增 HTML，但 `file://` 双击时只用内置清单——所以**内置清单 `BUILTIN` 必须手工维护**。

#### 4.1.1 卡片简介不得超过 4 行（简体中文硬性规范）

首页每张工具卡的简介（`BUILTIN[].desc`，同时用于分类清单与搜索）**统一限制为简体中文 4 行以内**，全站口径一致，不允许个别卡片写成功能清单式的长段落。

- **判定基准**：卡片最小宽度 290px、内边距 18px → 正文可用宽度约 **252px**；`.card-desc` 字号 13px、行高 1.5。按此计算，**4 行约等于 76 个汉字**（含 ` / ` 等半角符号时字数可略多）。
- **推荐长度**：45–70 个汉字，一句说清「做什么 + 关键能力 + 输出方式」，句号结尾；专有名词（SVG / PNG / ZIP / Rust 等）优先于细节参数。
- **禁止**：把详情页的完整功能枚举搬进简介、用括号堆叠三四种模式、罗列全部可调参数、写「支持 A、B、C、D、E」式的长串——这些属于页面正文的内容。
- **实测方式**：新增或改动简介后必须验证行数，不能只凭目测。临时页面法：把描述放进 `font-size:13px;line-height:1.5;width:252px` 的 `div`，用无头 Chrome 渲染后取 `Range.getClientRects().length`（或量 `height ÷ 19.5` 取整），超过 4 行即需精简。
- 简介同时是 i18n 的源文案键，**改动后必须重跑 §4.3 管线**（`extract.js` → `translate.js` → `build.js`），否则非中文环境下该卡片会退回中文原文。

### 4.2 `README.md`

- 在「工具清单」表格追加一行：`| \`your-tool.html\` | 名称 | 功能说明 |`。
- 在「目录结构」代码块的对应分类位置加一行注释条目。

### 4.3 `_i18n` 多语言管线（新增/改动中文文案后必须重跑）

翻译与注入全部由 `_i18n/` 下的脚本完成，**不要手工编辑页面里的 `lp-i18n-data` 块**：

| 脚本 | 职责 | 是否需要联网 |
| --- | --- | --- |
| `extract.js` | 扫描全部 `.html` 抽取中文文案 → 生成 `pages.json`（每页键列表）与 `all.json`（去重键 + 待翻形式）。会自动跳过已注入的 i18n 块，可重复执行 | 否 |
| `translate.js` | 读取 `all.json`，把缺失的键机翻为 17 种目标语言，累积写入 `translations.json` | **是**（Bing 网页通道） |
| `resync.js` | 反向从已构建页面中读回字典，离线还原 `translations.json` | 否 |
| `build.js` | 把字典 + `.lang-switch` + `<style id="lp-i18n-style">` + 运行时注入每个页面；幂等，会先剥离旧注入 | 否 |
| `audit.js` | 译文质检：扫已注入页面，报残留汉字 / 占位符 / 空译文 / 缺 `+` / 繁体用词混用，全部为 0 才算通过 | 否 |

标准流程（新增工具页或改了中文文案）：

```powershell
node _i18n/extract.js        # 1. 抽取最新中文文案
node _i18n/translate.js      # 2. 只为新增的键补翻译（已有译文不会重复请求）
node _i18n/build.js          # 3. 注入全站
```

- `translations.json` 是 2.6MB 级别的翻译缓存，**不入库**（已在 `.gitignore` 忽略），首次克隆仓库后先跑 `node _i18n/resync.js` 从页面还原，再执行 `build.js`。
- **品牌名统一为 `Lynkpin`**（中文源文案写作「灵品」）。`build.js` 内置品牌改写表 `BRAND_RULES`，把机翻可能产生的 `Lingpin` / `靈品` / `霊品` / `リンピン` 等一律规范成 `Lynkpin` 系列命名：`灵品工具箱` → `Lynkpin Toolbox`（繁體同）、`灵品工具箱首页` → `Lynkpin Toolbox home`、`灵品互娱` → `Lynkpin`、公司全称 → `Lynkpin Interactive Entertainment Information Technology Co., Ltd.`。新增中文文案里若出现「灵品」，必须确认注入后的译文仍是 `Lynkpin`，必要时在 `BRAND_RULES` 加一条替换。
- 人工校正 / 品牌口径（页面标题模板、主题按钮动态 title、简体中文/繁體中文用语差异等）写在 `_i18n/overrides.json`，优先级高于机翻且同样过一遍品牌改写；改完重跑 `build.js` 即可。
- 单页调试：`node _i18n/build.js color-picker.html %TEMP%\out` 只构建一页到临时目录，不覆盖仓库。
- 抽出新键但译文暂缺时，`build.js` 会跳过该键（该文案在非中文下保持原文），不会写坏页面。
- **译文质检**：改完译文跑 `node _i18n/audit.js`，必须看到 `A 0 | B 0 | C 0 | PH 0 | EMPTY 0 | PLUS 0` 且「TW 单边用词：无」（A=非中日韩语种残留汉字、B=繁体含简体字、C=日文含简体专用字、PH=占位符不匹配、EMPTY=空译文、PLUS=技术记号里的 `+` 丢失）。
- 机翻通病与对应兜底（都在 `build.js`，**改动前先读注释**）：
  - `polish()`：本地化「提示：」前缀（各语种 NOTE 表 + 日文 `ヒント：`）、剥离末尾中文括注、非中日韩语种全角标点转半角。
  - `fixPlus()` / `fixPlusPairs()`：机翻把「描边 + 外发光」「（Rust + GPUI）」里的 `+` 吞成空格，按源文补回。
  - `TW_TERMS`：繁体用词统一为台湾习惯（檔案／匯出／儲存／設定／預設／載入／資料夾）。
  - `REPAIR`：定点修正（串语种的俄文残词、头像统一译作 avatar 类词、「画布」在同一语种里只保留一种译法）。
  - `COLOR_NAME`：调色板色名 `Blue · 蓝` 只取前半，避免中文尾巴。
- 上线后若发现某条译文明显不通，**优先写 `overrides.json`**（按语种覆盖，值里用 `{0}`/`{1}` 表示占位），不要直接改页面。

> 改名/删除工具时，同样要同步 `index.html` 与 `README.md`，并清理全站对旧文件名的残留引用（改完记得重跑 `extract.js` → `build.js`，避免旧键残留在字典里）。

## 5. 交互与体验细则

- 拖放提示文本样式（全站统一）：主提示与副说明都用常规字重、`var(--muted)` 灰色、居中；主提示 `font-size:14px`，副说明 `.small`/`.s` `font-size:12px`。禁止把提示主行写成深色加粗或 `var(--text)`，也不要在 hover/悬浮态把提示文字改成 `var(--primary-text)` 蓝色（拖拽经过 `dragover` 的临时高亮除外）。新页面不要自创其它字号/字色/字重。
- 键盘：`/` 聚焦搜索（首页）、`Esc` 关闭灯箱/抽屉并清空（首页）。抽屉打开时对背景设 `inert` 做焦点隔离，关闭后焦点返回原元素。
- 结果预览：图片类结果提供点击放大灯箱（适应窗口 / 100% / 滚轮缩放 / 拖拽平移 / 多张切换 / 下载当前 / Esc 或点遮罩关闭；重跑时自动关闭）。灯箱为暗色查看器。
- 输出默认遵循用户常用偏好：图片导出默认 **PNG + 透明底**（记忆为 `transparentPref`），切 JPEG 自动禁用透明并回退背景填充。批量下载提供「逐张下载」与零依赖手写 **ZIP（STORE + CRC32 + UTF-8 文件名标志）** 打包，包内沿用原文件名，可选保留子目录结构。
- 不拉伸、不裁切原图；仅按原尺寸 `drawImage` 放大画布补齐；合规/未变更内容不重编码。
- 页面源码文案统一写**简体中文**（作为翻译源语言，17 种译文由 §2.7 / §4.3 的管线注入）；`toast()` 用于操作反馈（主题脚本已假定其可选存在，用 `typeof toast==='function'` 兜底）。

## 6. 完成前必须执行的验证（不得跳过）

改动保存后，逐页跑以下检查，全绿再交付：

1. **JS 语法**：抽出每段 `<script>`，用 Node 做语法检查（`node --check` 或等价）。
2. **CSS 花括号平衡**：`{` 与 `}` 数量一致。
3. **DOM 引用完整性**：脚本 `getElementById`/`querySelector` 引用的 id/class 在 HTML 中都存在（尤其 §2.5 的 ID 契约）。
4. **HTML 标签平衡**：关键容器开闭配对。
5. **主题一致性**：`lp-settings`/`lp-theme`、`.theme-toggle`、`.site-bar` 存在且与基准页逐字一致；顶栏含 `.brand-logo` 双色品牌标志（浅/深两套图都在）、顺序为 logo → `.site-brand` → 面包屑；无硬编码强调色。
6. **多语言完整性**：每页有 `#lp-i18n-data` / `#lp-i18n-runtime` / `.lang-switch` / `#lp-i18n-style` 且顺序正确（切换器在 `.theme-toggle` 之前）；`<html lang>` 会被运行时同步；切到 `en` 后除「工具动态生成内容、用户输入、公司法定名称、语言下拉里的原生语言名」外无残留中文；切回 `zh-CN` 必须与原文逐字一致；刷新后语言保持。
7. **功能冒烟**（图片/算法类）：优先用本机 Chrome headless 端到端跑一遍核心链路（如 `drawImage` 像素核对、导出下载、无 JS 报错），必要时截图核对深浅两态布局。
8. **登记一致性**：`index.html` `BUILTIN` 条目、各页 `title/h1/面包屑`、`README.md` 三处名称/描述一致；导航条目与磁盘 HTML 一一对应；**每张卡片简介（简体中文）实测不超过 4 行**（§4.1.1）。

## 7. 文件安全

- 批量修改或结构改造前，先把原文件备份到工作区之外（历史备份形如 `/tmp/lp-tools-*-backup`）。本目录受 Git 管理，改动可通过版本控制审阅回退。
- 删除文件用平台的「移到回收站」方式，禁止不可逆删除；`*.png/*.jpg/*.svg/*.zip` 等运行产物已在 `.gitignore` 忽略，不要提交。
- 不要提交 `.workbuddy/` 下内容。

## 8. 快速自检清单（新建一个工具页时逐项打勾）

- [ ] 单文件、零外链、可离线、纯本地处理
- [ ] `<title>` = `{中文名} · 灵品工具箱`；`.site-crumb`/`h1`/首页名/README 名一致
- [ ] 复制 §2.1 设计令牌、§2.2 主题系统 CSS + 深色覆盖
- [ ] 无硬编码强调色，全部走 `--primary/--on-primary/--primary-text/...`
- [ ] `.site-bar` 顶栏（品牌 logo `.brand-logo` 双色标志 / 工具箱品牌 / 面包屑 / 全部工具 / 公司主页 / 语言切换器 / 主题 / 设置）
- [ ] 设置抽屉 HTML + §2.5 DOM ID 齐全
- [ ] 注入与基准页逐字一致的主题 IIFE
- [ ] 已跑 `node _i18n/extract.js` → `translate.js` → `build.js`，页面含 `#lp-i18n-data` / `#lp-i18n-runtime` / `.lang-switch` / `#lp-i18n-style`
- [ ] 文件类工具复用 §3 拖放同步快照模块
- [ ] `index.html` `BUILTIN` 已登记（含 `cat`/`icon`），简介 ≤ 4 行（252px 宽实测，§4.1.1）
- [ ] 本地工具卡片图标互不重复：`BUILTIN.icon` 无重复 key；新语义才在 `ICONS` 补 SVG，不内联 path（§4.1）
- [ ] `README.md` 工具清单 + 目录结构已更新
- [ ] §6 全部验证通过

## 参考基准页

- 主题/设置/顶栏/抽屉最完整的**权威基准**：`image-grid-collage.html`（新页优先照抄其样式与脚本块）。
- 左右分栏宽布局参考：`hash-tool.html`。
- 双分页（tabs）参考：`ico-generator.html`。
- 首页/登记格式参考：`index.html`（`CATS`、`ICONS`、`BUILTIN` 定义处）。
