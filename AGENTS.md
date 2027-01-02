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
  --bg:#ece8df; --card:#fbf9f3; --panel:#fbf9f3;
  --border:#dcd5c6; --line:#e0d9cb;
  --text:#1c1b17; --text-2:#3d3c35; --muted:#5c5e56;
  --primary:#9fee2f; --accent:#9fee2f;
  --primary-hover:#8ce212; --primary-dark:#8ce212; --accent-hover:#8ce212;
  --primary-soft:#e6e8d1; --accent-soft:#e6e8d1;
  --primary-border:#dee9bf; --primary-ring:rgba(159,238,47,.14);
  --on-primary:#111827; --primary-text:#457107;
  --radius:4px;
  --shadow:none;
  --sans:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
  --display:"Palatino Linotype",Palatino,"Iowan Old Style",Georgia,"Songti SC","Source Han Serif SC","Noto Serif CJK SC","STSong","SimSun",serif;
}
body{font-family:var(--sans);
  background:var(--bg); color:var(--text); line-height:1.55; padding:0;}
.wrap{max-width:100%; margin:0 auto; padding:24px 20px 60px;}
h1{font-family:var(--display); font-size:clamp(27px,2.5vw,35px); font-weight:600;}
button{font-family:inherit; border-radius:3px;}
```

> **方向层**：现网默认视觉是「**索引纸本 · 铅印定稿（Index on Paper v3 / Letterpress Proof）**」——暖白纸面下沉一档（`#ece8df` 纸、`#fbf9f3` 面板）+ 墨色正文 + 一道发丝线 + 单一印色，零投影；标题换衬线铅字（西文 Palatino / 中文宋体一族 `--display`），正文仍是无衬线。三条铁律不变：**① 一张纸只有一种印色**（默认青柠 `#9fee2f`，深色下直接作前景/实心底「`--on-primary` #11100d」，浅色下行内文字自动压深为橄榄绿 `#457107` 保对比度；不出现第二个强调色）；**② 形状用直角**（`--radius:4px`，控件 3px、面板 `calc(var(--radius) + 2px)`；6–16px 的老圆角已由 `apply.js` 归一，不新增胶囊、不用 12px 大圆角）；**③ 层级靠线与字重，不靠阴影和色块**（`--shadow:none`，悬浮是发丝线加深 + 纸面 `--panel-2`，不是投影）。（2027-01-02 三次改版：v2 索引纸本 → v3 铅印定稿；**默认外观为深色主题 + 青柠主题色**，主题脚本 `DEFAULTS.mode='dark'`、`color='#9fee2f'`，派生函数按页面实际 `--bg` 计算柔底与边框色；历史版本提到的 AI 蓝 `#2563eb` / 冷灰 `#f1f4f6` / 旧深松绿 `#14554a` 均不得再出现在页面里。）
>
> 各页 `<style id="lp-a11y">` 之后追加的 `<style id="lp-direction">` 是权威的默认值来源（全站同一份，来自 `.workbuddy/design/direction-v2.css`，用 `node .workbuddy/design/apply.js` 幂等注入）；首页另有 `<style id="lp-direction-cards">` 承载账本式目录（`cards-v2.css`）。**新页照抄这两块，不要再写回蓝色或 12px 圆角**。
>
> 方向层还统一了这些默认行为，写页面时不要与之打架：`.btn` 落墨、同排第二个及以后的普通 `.btn` 自动降为一道线（一屏只留一个实心主操作）；`.tabs` / `.pane-tabs` / `.mode-switch` 一律下划线标签页，分段控件的选中态是「纸面 + 印色字」而非实心色块；`.dropzone` 是 1px 虚线 + `--panel-2` 纸底；`.hint` 是左侧一道引线；`.status.ok/.err` 是「透明底 + 2px 左色边」；字段行 `.row` 用定宽列网格对齐；元信息（文件名、尺寸、计数、快捷键）一律 `--mono` + 大写 + `.1em` 字距。
>
> **页面自有组件样式必须写进页面自己的 `<style>`（`lp-a11y` 之前那块），严禁加进 `<style id="lp-direction">` 块内**——方向层由 `apply.js` 从 `direction-v2.css` 整块重写，夹在里面的页面级规则会在下一次注入时被整段覆盖丢掉（表现为「刚写的布局刷新就变回原样」，avatar-extractor 2027-01-02 踩过）。同理，页面需要覆盖方向层默认值时，用自己的更具体选择器放在页面 `<style>` 里（如 `.param-grid .field input[type="number"]` 压过 `:root input[type="number"]`），不要改方向层本身。

> **动效层**：统一节奏令牌 `--m-1:120ms`（按下/微反馈）、`--m-2:200ms`（状态切换）、`--m-3:340ms`（位移）、`--m-4:620ms`（开场），曲线 `--e-decel`（到达，默认）、`--e-accel`（离开，取到达的 60–70%）、`--e-spring`（只用于收藏这类"个人化"反馈）。开口只在首页做编排（报头线生长、卡片按列 45ms 错峰落位、计数从 0 数到总数）；**工具页不做入场淡入**（加载即用），只保留 `button:not(:disabled):active{filter:brightness(.95)}` 的按下反馈。动效一律只动 `transform` / `opacity`，禁止动画 `width/height/top/left`；一处状态变化只允许一个元素承载（如筛选下划线是共享元素，不是每个标签各长一条）；`prefers-reduced-motion` 下 JS 动画直接跳过、CSS 由 `lp-a11y` 降级为 0.01ms。

> **页面铺满全宽**：`.wrap` / `.page` / `.layout` 与页头 `.site-bar` / `header` 一律 `max-width:100%; box-sizing:border-box`，横向内边距统一 `20px`，让内容撑满视口左右两侧（不再有 1080/1120/1200/1440 等居中窄容器）。宽表格、左右分栏、三栏编辑器同样按此写法，靠内部栅格（`minmax(0,1fr)` + 固定侧栏）控制比例；≤900px 时回退上下排列。
> 需要窄列的只有"内容列"而非页面壳——例如 `metronome/pomodoro` 的仪表区，这些内层列宽可以保留；编辑器正文区（如 memo-notes）默认铺满所在面板的左右宽度，不再套 `max-width` 居中窄列。
> **页头导读 `.subtitle` 与提示 `.hint` 不设 `max-width` 上限**（曾用 640px / 920px 收窄，在 1700px 宽的页面上表现为"半句话就换行、下面那道发丝线却拉满"的莫名其妙折行）。要控制行长就改字号或行高，不要用宽度截断；需要避免孤字时用 `text-wrap:pretty`。

### 2.2 主题系统 CSS（`/* ===== 灵品工具箱 · 主题系统 ===== */`）

必须包含统一的深浅变量块（深色基准）：

```css
:root{
  --panel-2:#f4f0e6; --surface-2:#e6e0d3; --text-2:#3d3c35; --hover:#e3ece7;
  --ok:#2f6f43; --ok-soft:#e8f1ea; --danger:#a33321; --danger-soft:#f8e8e4; --warn:#a35a12;
  --border-strong:#938a76;
  --checker:#e4dfd5; --checker-alt:#fffefc;
}
:root[data-theme="dark"]{
  --bg:#131210; --card:#1a1815; --panel:#1a1815; --panel-2:#211e19;
  --surface-2:#282419; --text:#ece8de; --text-2:#c9c3b6; --muted:#a69e90;
  --border:#2e2923; --line:#2a2620; --border-strong:#7a7162;
  --primary:#9fee2f; --accent:#9fee2f;
  --primary-hover:#b0f155; --primary-dark:#b0f155; --accent-hover:#b0f155;
  --primary-soft:#2f3e16; --accent-soft:#2f3e16; --hover:#2f3e16;
  --primary-border:#4e6e1d; --primary-ring:rgba(159,238,47,.24);
  --primary-text:#9fee2f; --on-primary:#11100d;
  --ok:#57c07f; --ok-soft:#13291c; --warn:#e0a35a; --danger:#f08169; --danger-soft:#31201c;
  --checker:#22201b; --checker-alt:#1a1815;
  --shadow:none;
}
```

并为本页组件写**逐条 `:root[data-theme="dark"]` 深色覆盖**（表单、按钮、卡片、棋盘格透明预览、状态色等），保证深浅两态都可读。透明预览棋盘格用主题令牌：浅色 `#e4dfd5/#fffefc`，深色 `#22201b/#1a1815`（暖炭格，不再出现冷蓝格 `#dfe6ee/#222a3c`）。

### 2.3 颜色使用铁律（供主题色派生生效）

全站主题色可被用户在设置抽屉里替换，因此**禁止硬编码蓝色 `#2563eb`/`#4f8cff` 或其它强调色**，一律用变量：

- 实心主色按钮 / 激活标签文字 → `color:var(--on-primary)`（脚本会按 WCAG 对比度自动选白字或深墨字）。
- 主色文字 / 链接 / 图标 / hover 前景 → `color:var(--primary-text)`。
- 悬浮底色 → `var(--hover)`；柔和高亮底 → `var(--primary-soft)` / `var(--accent-soft)`。
- 聚焦环 → `var(--primary-ring)`；边框 → `var(--primary-border)`；阴影 → `var(--primary-shadow)`。
- Canvas 辅助线、拖放框等运行时读取的颜色从 `--primary` 实时取值（`getComputedStyle`），不要写死。
- 拖放区 `.dropzone` 统一为 `border:1px dashed var(--border-strong)` + `background:var(--panel-2)`（拖入时转实线并加深边框，不用色底）。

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
5. 语言切换器 `.lang-switch`（自绘按钮 `.lang-trigger` + 纸面菜单，内含隐藏的原生 `<select id="langSelect">` 状态锚点，见 §2.7）—— 必须紧跟主题按钮**之前**。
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
<div class="lang-switch" data-lp-ignore="1">
  <select id="langSelect" class="lang-select" tabindex="-1" aria-hidden="true"></select>
  <button class="lang-trigger" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="langMenu" title="切换语言" aria-label="切换语言">
    <svg class="lang-globe" ...地球图标.../>
    <span class="lang-cur">简体中文</span>
    <svg class="lang-caret" ...尖角.../>
  </button>
  <div class="lang-menu" id="langMenu" hidden>
    <div class="lang-list" role="listbox" aria-label="切换语言"></div>
  </div>
</div>
```

- 切换器是**自绘控件**：可见部分是顶栏按钮 `.lang-trigger`（地球图标 + 当前语言名 + 尖角）与纸面菜单 `.lang-menu`（`role="listbox"`，每项 `.lang-opt[role="option"]`），不再是浏览器原生下拉框（原生 `<select>` 的系统弹层无法与纸面风格统一，且会弹灰块高亮 + 硬边框）。整套样式由 `<style id="lp-i18n-style">`（插在 `</head>` 前，最后一个样式块）提供，仿 `.theme-toggle` 的 28px 高 / 3px 圆角 / 发丝线边框，全部走主题变量（选中项用 `--primary-text` + 左侧 2px 印条 + 对勾）；**不要**给切换器写私有色、固定色或投影。`≤640px` 顶栏 `flex-wrap:wrap`，切换器 `margin-left:auto`。
- 原生 `<select id="langSelect">` 仍保留在 DOM 中，作为多语言运行时的**状态锚点**（`tabindex="-1" aria-hidden="true"`，由样式视觉隐藏），`setLang` 写它的 `value`，运行时监听 `change`；不要删除，也不要改回 `<label class="lang-switch">` 包裹（点 label 会激活原生下拉）。
- 运行时 `buildSwitcher()` 会按 18 种语言生成菜单项并接管交互：点击/Enter/Space 打开，`↑ ↓ Home End` 移动，字母键定位，Enter/Space 选中，Esc 或点外部关闭后焦点回到按钮；跨标签页同步走 `lp-lang-change` / `storage` 事件。
- 切换器会被页面自己的全局 `button{}` / `select{}` 规则命中（曾导致尺寸异常、把胶囊撑高撑宽）。每页 `<head>` 末尾都要有一段 `<style id="lp-lang-isolate">`，用 `.site-bar .lang-switch` / `.site-bar .lang-switch .lang-select` 把外层盒模型与隐藏 select 冻结成规范值。新增页面时照抄现有页面的这一段，不要删。
- 菜单项是**各语言的原生名称**（简体中文 / 繁體中文 / English / 日本語 …），由运行时生成，不参与翻译，外层 `data-lp-ignore="1"` 用于让运行时跳过该子树。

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
- **列表/队列类 UI 的刷新**（播放列表、文件队列、处理结果集等）：批量导入时每条文件的标签、时长、缩略图都是异步返回的，此时**只增量 patch 对应行**（改该行的 `.t-name/.t-sub/.t-dur` 等），禁止整表重建——`box.textContent=''` 再逐行 `append` 会把滚动位置与 `:hover` 状态一起清掉，用户看到的就是"鼠标在列表上悬浮时闪"。必须整表重建时（增删、筛选、排序）前后要保存/恢复 `scrollTop`；同一帧内的多次刷新用 `requestAnimationFrame` 合并成一次。
- **列表容器不显示原生滚动条**：`scrollbar-width:none; -ms-overflow-style:none;` 加 `.playlist::-webkit-scrollbar{width:0;height:0}`，滚动仍由滚轮 / 触控板 / 键盘驱动；不要自绘滚动条，也不要靠 `overflow:hidden` 把内容切掉（那样滚不动）。
- **画布拖拽/缩放期间不许逐帧改 canvas 尺寸**（历史 bug：2027-01-02 image-crop 拖图片时"整个视口都在抖"）：
  - `canvas.width/height`（backing 尺寸）一旦赋值就是一次**重新分配 + 清屏**，在 `pointermove` 里每帧按内容包围盒改尺寸，会连续重分配整块位图（4K 照片在 2x DPR 下每帧上百 MB），表现出来就是画面抖动、掉帧、视图像在抖。
  - 正确做法：拖拽开始时把**元件 CSS 尺寸与 backing 尺寸一起冻结**（取「起点尺寸」与「铺满当前可见预览区」的较大值，含 `scrollLeft/Top` 位移），整段拖拽恒定不变，只改内容绘制；松手后再按最终状态重算一次。内容超出冻结区域的部分会被裁掉——它本来就在可视区外，不用为了它改尺寸。
  - 绘制起点（`translate`）必须与冻结的尺寸同源冻结（`bounds()` 里锁住 `minX/minY`），否则尺寸一变原点跟着变，画面会和鼠标反向漂移。
  - 高频鼠标（125Hz+）一帧内会来多次 `pointermove`：用 `requestAnimationFrame` 合并成一次 `draw()`（快照起始状态、只用最新坐标），松手前要先 flush 最后一条，否则丢掉最后一次位移。
  - 屏幕绘制用**降采样缓存**：按 `缩放 × devicePixelRatio` 把源图先缩到屏幕实际像素（边长上限 4096），每帧只做 1:1 贴图；导出仍用原图。禁止每帧对原图做 `imageSmoothingQuality:'high'` 的大图缩放。

### 5.1 控件文字不许换行，控件群不许被压扁（历史 bug：2027-01-02 color-extractor「选择文件夹」两行字顶破按钮）

**根因**：方向层把表单行改成定宽网格 `.row{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,220px))}`，列宽上限 **220px**；而按钮是**固定高度**（`.btn` 34px、`.tb-btn` 30px、`.adj-reset` 22px）。一旦"两个按钮 + 一段状态文字"被塞进这一列，flex 会把按钮压窄 → 文案换行 → 固定高度下文字**不会撑高按钮，而是直接溢出到框外**（截图里"选择文件夹"变成上下两行、溢出按钮边框）。

**硬性规则**：

1. **按钮文案一律不换行**：`.btn,.btn-primary,.btn-ghost,button{white-space:nowrap}`（图标 + 文字的工具栏按钮如 `.tb-btn` 同样加 `white-space:nowrap`）。
2. **控件群宁可整行换行，也不压缩单个控件**：`.picker,.actions,.toolbar` 等并排容器用 `flex-wrap:wrap`（可配 `row-gap:8px`）。
3. **含多个控件/按钮组的表单项要跨列**：给它 `class="field wide"`，并在方向层写 `.row>.field.wide{grid-column:span 2}`。只加 `nowrap` 不加宽是错的做法——文字会被挤到按钮外沿。
4. 同理适用于：预设色板、开关组、`date/time` 多段输入、带"重置 ↺"按钮的滑杆行、标签组（`.seg-item/.chip/.tab`）。**任何一列的可用宽度装不下它的最小内容宽度，就必须跨列或整行独占**。

**验收方法（禁止目测，必须实测）**：无头 Chrome 打开页面，注入脚本对每个可见按钮做"单行宽度 vs 可用宽度"比较——用 `getComputedStyle(el).font/letterSpacing` 造一个 `white-space:nowrap` 的隐藏 `span`，量出 `need`，与 `el.clientWidth - paddingLeft - paddingRight` 的 `avail` 比较，`need > avail` 即判定换行/溢出，并连同文案一起报出来。

```powershell
$probe='<script>setTimeout(function(){var bad=[],els=document.querySelectorAll("button,.btn,.btn-primary,.btn-ghost,.seg-item,.chip,.tab,.tb-btn");for(var i=0;i<els.length;i++){var el=els[i];if(!el.offsetParent)continue;var t=(el.textContent||"").replace(/\s+/g," ").trim();if(!t)continue;var cs=getComputedStyle(el),pad=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),avail=el.clientWidth-pad,sp=document.createElement("span");sp.style.cssText="position:absolute;left:-9999px;white-space:nowrap;font:"+cs.font+";letter-spacing:"+cs.letterSpacing;sp.textContent=t;document.body.appendChild(sp);var need=sp.getBoundingClientRect().width;sp.remove();if(need>avail+1)bad.push(t.slice(0,18)+"[need"+Math.round(need)+">avail"+Math.round(avail)+"]");}document.body.setAttribute("data-probe",bad.length?bad.join(" ; "):"OK");},900);</script>'
```

把这段注入页面临时副本的 `</body>` 前，`chrome.exe --headless=new --disable-gpu --virtual-time-budget=2500 --window-size=1400,900 --dump-dom` 后读 `data-probe`，非 `OK` 即为仍有控件被压窄。

> 判定注意：`22×22` 这类固定宽度纯图标按钮（如 `↺`）文字居中、溢出量落在内边距里，属正常，不算本规则违规；多行**故意**排版的卡片式按钮（如世界时钟的城市卡：城市名 + 时区 ID + 勾选图标）也不在检查范围内。

**操作按钮排一律放在面板上方（2027-01-02 约定）**：参数面板（`.card` / `.panel`）里的执行按钮排（`生成密码`、`开始处理`、`导出`、`播放/上一帧` 这类 `.actions` / `.toolbar`）放在**面板第一个子元素**的位置；若面板有标题（`h2` / `strong`），紧跟标题之后。参数字段放下面，用户改完参数往上一点就能执行，不用滚到底部找按钮。间距用下外边距（如 `.card>.actions{margin:0 0 18px}`），不要沿用底部时的 `margin-top`。
> 豁免：附属于输入/结果框的局部小按钮（如密码框里的复制/显隐图标、历史记录行内的「复制」、选择文件夹 `pickBtn` 这类内联选择按钮）位置不动；预设值标签（倒计时「1 分钟」）和列表项（时区 chips）不属于按钮排。已统一 13 页：`password-generator` `sprite-player` `gif-editor` `color-extractor` `atlas-splitter` 与 8 个批量图片工具（grayscale / resize / pixelate / corner-radius / color-adjust / outline-glow / line-art-extractor / grid-collage）。`vtracer` 原本就在顶部。

## 5.2 索引纸本 v2 的视觉约定（2027-01-02 全站改版，写页面时必须遵守）

这版把「每个控件都是一个带圆角边框的小盒子」的模板感去掉了，改成**纸 + 线 + 字重**的三层表达。落地时的判断标准只有一句：**这个元素如果去掉边框和底色还能被认出来，就不要给它边框和底色。**

1. **一屏一个实心主操作**。`.btn` 默认落墨；同排里第二个及以后的普通 `.btn` 由方向层自动降为「一道线」（选择器带了 `+` 相邻判定，并排除 `modal/dialog/drawer/sheet/popup/confirm` 容器，弹窗里的「取消 + 确定」保持等权）。写页面时**不要给主操作另加 `.primary` 类以外的实心样式**，也不要用背景色去抢主操作的注意力。
2. **形状只有两种**：控件 `3px`、面板 `calc(var(--radius) + 2px)`（`--radius` 默认 4）。`apply.js` 会把历史上 6–9px 的写法归一到 3px、10–16px 归一到面板圆角；`999px`/`50%`（真正的圆形、进度条端头）不动。**新增组件不要写 8px / 12px 的「卡片圆角」**。
3. **分段控件只用下划线或「纸面 + 印色字」**：`.tabs`、`.pane-tabs`、`.mode-switch`、`.xxx-seg` 的选中态禁止铺满 `--primary` 实心色块（方向层已用属性包含选择器统一收口，页面自己再写实心会被覆盖）。
4. **元信息用等宽**：文件名、尺寸、帧率、计数、快捷键、时间戳一律 `var(--mono)` + 小字 + `letter-spacing:.1~.2em`；正文与标题用 `var(--sans)`。标题可以带负字距（`-.03em`），正文不要。
5. **状态与提示不铺底**：`.status.ok/.err` 是「透明底 + 2px 左色边」，`.hint` 是「左侧一道引线」，`blockquote` 是「3px 左引线」。不要再用整条彩色底纹表示成功/失败。
6. **语义色只做文字与细边**：`ok/danger/warn` 只出现在文字色、左色边、图标上；不允许整块实心红/绿按钮（`button.danger` 已统一为透明 + 发丝边 + 红色文字）。
7. **纸张层次靠 `--panel` / `--panel-2` 两档**：交互悬浮用 `--panel-2`，不要加阴影、不要加渐变；深色模式两档差 3–4 个明度即可。
8. **彩色的例外清单**（这些是有意义的用户数据，保留原色，不纳入「一色印」）：拾色器的取色盘与预设色板、便签的纸色、图片工具的结果缩略图、棋盘格透明底。除此之外，页面里**不应再出现第三种强调色**——世界时钟的时相色已收成「纸 / 影」两档。
9. **参数面板按规格表排（`.param` / `.setup`）**：左栏上传区固定 360–400px，右侧参数区相邻项之间用 `border-top:1px solid var(--line)` 拉行线，字段名 11.5px `--muted` 常规字重（**不要和 `h2` 同级**，否则每行都像一个标题）；面板 `h2` 下加一道发丝线，序号用等宽印色并带竖线（渲染成 `1 │ 选择源图片`）。`select`/`input` 一律 `max-width:360px` 左对齐，**不要拉满整列**——同一屏里控件宽度必须一致，这是"Icon 参数"页曾经看起来乱的主因。多栏（`.setup`）不要用竖线把面板切成三段，最多「上传区 │ 参数区」一道。
10. **拖拽区与空态结果框同一套皮**：`.dropzone`、`.preview-box.is-empty` 一律 `1px dashed var(--border-strong)` + `--panel-2` 底，不要 `2px dashed var(--primary)` 那种大彩框；空态高度不超过 `clamp(190px,24vh,240px)`，别留一个三百像素的空白大方块。棋盘格改用 `--checker` / `--checker-alt`，不要写死 `#e9edf1`。

## 5.3 铅印定稿 v3 的约定（2027-01-02 三次改版，写页面必须遵守）

在 §5.2 之上补的「设计感 / 去 AI 味」规则，全部由 `direction-v2.css` 的 v3 段统一下发，页面自身不要另起炉灶：

1. **标题用衬线铅字**：`--display`（Palatino → 宋体一族）只用于页面 `h1`（`.wrap>h1`、`.wrap>header h1`、`body>header h1`、`.hero h1`、`main.page>h1`、`.topbar .title h1`）、首页组名与 `h1`。**正文区/预览区里的 `h1`（`.md`、`#preview`）不换字体**；卡片标题、正文、按钮保持无衬线。不要再在 `h1` 左侧加彩色竖条（那是 AI 模板痕迹，已移除）。
2. **三种页头同一副面孔**：`.wrap>h1 + .subtitle`、`.wrap>header>h1+p`、`body>header`（位于 `.wrap` 之外的独立页头）、`main.page>h1+.subtitle` 统一为「衬线大标题（27–35px，首页 36–54px）+ 13.5px 灰色导读 + 一道 `--border-strong` 墨线收口」。新增页面选任一种骨架都要落在这套规则覆盖之内，不要自写 20px 小标题。
3. **字段标签回到正文体**：`.field label` 是 12px 无衬线灰字，不再用等宽大写（等宽只留给真正的元信息：文件名、尺寸、计数、快捷键、编号）。
4. **表单控件全部自绘**（全站统一，页面不要覆盖回原生外观）：`select` 自绘尖角（CSS data-URI 箭头，深浅两色分别定义，注意深色必须同时写 `background-color/repeat/position`，否则会被早期深色 `background` 简写打回平铺）；`input[type=range]` 2px 墨线轨道 + 13px 墨圈手柄（悬停落印）+ **命中区高 32px**（`height:32px;margin:-6px 0`：上下各 6px 透明可点带，负外边距抵掉多出的 12px，视觉轨道与 20px 排版占位都不变；页面里不要再给 `input[type=range]` 写 `height/margin/background`，也不要对滑杆单独设深色底，否则会盖掉方向层的透明底、露出整块色带）；`checkbox` 16px 纸面方格、选中墨底白勾（深色下勾为深墨）；`radio` 墨圈 + 印点。改这些规则必须同时检查浅色 / 深色截图。
5. **动效两件事**：按压 1px 下压（`translateY(1px)`）+ 下划线从左长出（`.tabs` / `.pane-tabs` 用 `background-size:0%→100%` 过渡，`--m-2`；首页筛选继续用共享元素 `.tab-ink`）。页面文字链接悬停用 `background:linear-gradient(currentColor,currentColor) left bottom/0 1px` 生长下划线。工具页仍不做入场淡入，`prefers-reduced-motion` 照旧全部降级。
6. **舞台与棋盘格暖色化**：画布类工作台 `--stage-bg` 用暖炭色（浅 `#2b2720` / 深 `#0e0d0b`，`--stage-canvas` `#fffefb` / `#1e1b16`），不得出现冷蓝灰；透明棋盘格一律走 `var(--checker)` / `var(--checker-alt)`，禁止写死 `#dfe6ee`、`#e9edf1`、`#222a3c` 等冷色。
7. **颜色清理口径**：页面 `<style>` 里的历史令牌（`#f1f4f6`、`#d5dee7`、`#111a21`、`#5b6874`、`#eef2f7`、`#0f5f4a`、`#45cfa4`、`#242d36`、`#16a34a`、`#dc2626` 等）2027-01-02 已统一替换为 v3 同义色；新页只用方向层令牌，不要把这些旧值写回来。世界时钟 24 小时进度条已从六色彩带收成一道墨线（`.day-bar`），不再用彩虹渐变。
8. **窄屏两栏骨架必须回退单列**：`.setup`（`.wrap .setup`）的 `400px minmax(0,1fr)` 只在 `min-width:981px` 生效；`.top-grid` 在 `max-width:980px` 回退 `minmax(0,1fr)`。历史上两条宽屏规则写在媒体查询之后，把手机端左栏锁死 400px、第二列宽度归零、横向溢出 553px——新增两栏布局务必在 390px 实测 `document.documentElement.scrollWidth ≤ 390`。ICO 的 `.active-sizes code` 用 `display:inline-block` 允许折行。
9. **实心主操作只有一个**：图片裁剪页的「选择图片」用 `.btn.secondary`、「自动去空白」走页内 `.btn-trim` 次级外观，只有「下载裁剪结果」实心落墨。新增工具时先数清同屏实心按钮数量。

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
9. **控件不换行**（§5.1）：用 §5.1 的无头探测脚本量所有可见按钮 / 分段控件，`data-probe` 必须为 `OK`；新增或改动任何"多控件并排"的表单项后必查，不得凭肉眼判断。
10. **索引纸本 v2 一致性**（§5.2）：一屏只有一个实心主操作；没有 6–16px 的旧圆角残留（`border-radius:` 里只应出现 `3px`、`calc(var(--radius) + 2px)`、`50%`、`999px`、`inherit`）；分段控件的选中态不是实心色块；除彩色例外清单外没有第二种强调色。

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
- [ ] 按钮 / 分段控件文案单行（`white-space:nowrap`），多控件并排的表单项已 `class="field wide"` 或 `flex-wrap:wrap`，§5.1 探测脚本返回 `OK`
- [ ] 符合 §5.2 索引纸本 v2：一屏一个实心主操作、只有 3px / 面板两种圆角、分段控件选中态非实心、元信息用等宽字、无第二种强调色
- [ ] 符合 §5.3 铅印定稿 v3：衬线 `h1`、页头一道墨线、自绘表单控件（select / range / checkbox / radio，滑杆命中区 32px 且页面无 height/margin/背景覆盖）、棋盘格走 `--checker` 令牌、390px 无横向溢出、`.tabs` 选中态是长出的下划线
- [ ] 已跑 `node .workbuddy/design/apply.js`（注入最新方向层）与 `node .workbuddy/design/verify.js`（0 问题）
- [ ] `README.md` 工具清单 + 目录结构已更新
- [ ] §6 全部验证通过

## 参考基准页

- 主题/设置/顶栏/抽屉最完整的**权威基准**：`image-grid-collage.html`（新页优先照抄其样式与脚本块）。
- 左右分栏宽布局参考：`hash-tool.html`。
- 双分页（tabs）参考：`ico-generator.html`。
- 首页/登记格式参考：`index.html`（`CATS`、`ICONS`、`BUILTIN` 定义处）。
