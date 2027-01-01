/**
 * 灵品工具箱 · i18n 构建（把字典 + 运行时 + 语言切换器注入每个页面）
 * 用法：node _i18n/build.js [page.html outputDir]
 *   无参数：就地更新仓库根目录下所有 .html
 *   page.html outputDir：只构建单页并输出到指定目录（用于测试）
 * 可重复执行：会先清掉旧的注入块再重新写入。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = __dirname;

const pages = JSON.parse(fs.readFileSync(path.join(OUT, 'pages.json'), 'utf8'));
const all = JSON.parse(fs.readFileSync(path.join(OUT, 'all.json'), 'utf8'));
const ov = JSON.parse(fs.readFileSync(path.join(OUT, 'overrides.json'), 'utf8'));
const runtime = fs.readFileSync(path.join(OUT, 'runtime.js'), 'utf8');

const trFile = path.join(OUT, 'translations.json');
if (!fs.existsSync(trFile)) {
  console.error('！缺少 _i18n/translations.json。先执行 node _i18n/resync.js 从已有页面还原，或 node _i18n/translate.js 重新机器翻译。');
  process.exit(1);
}
const tr = JSON.parse(fs.readFileSync(trFile, 'utf8'));

const LANGS = ['zh-TW', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt', 'it', 'ru', 'uk', 'th', 'vi', 'id', 'tr', 'nl', 'pl'];
const COMMON = ['切换语言', '当前：浅色（点击切换深色）', '当前：深色（点击切换浅色）'];
const formOf = new Map(all.map((x) => [x.k, x.t]));
const COLOR_NAME = /^[A-Za-z][A-Za-z0-9 .+#/-]* · [\u4e00-\u9fff]+$/;

const args = process.argv.slice(2);
const only = args[0] && args[0] !== '*' ? args[0] : null;
const destDir = args[1] || (args[0] === '*' ? args[1] : null) || null;

// 品牌统一为 Lynkpin：无论机翻给了 Lingpin / 靈品 / リンピン，注入前一律改写
const BRAND_RULES = [
  [/Lingpin/gi, 'Lynkpin'],
  [/灵品工具箱/g, 'Lynkpin Toolbox'],
  [/灵品互娱/g, 'Lynkpin'],
  [/灵品/g, 'Lynkpin'],
  [/靈品工具箱首頁/g, 'Lynkpin Toolbox home'],
  [/靈品工具箱/g, 'Lynkpin Toolbox'],
  [/靈品互娛/g, 'Lynkpin'],
  [/霊品ツールボックス/g, 'Lynkpin Toolbox'],
  [/リンピン・エンターテインメント/g, 'Lynkpin'],
  [/リンピン/g, 'Lynkpin'],
  [/霊品/g, 'Lynkpin'],
  [/靈品/g, 'Lynkpin'],
];

function brand(text) {
  if (!text) return text;
  let v = text;
  for (const [re, to] of BRAND_RULES) v = v.replace(re, to);
  return v;
}

// 机翻兜底清理：提示前缀、残留中文括注、全角标点（繁体与日文保留原本习惯，不动）
const NOTE = {
  en: 'Note', fr: 'Remarque', de: 'Hinweis', es: 'Nota', pt: 'Nota', it: 'Nota', ko: '참고',
  ru: 'Примечание', uk: 'Примітка', th: 'หมายเหตุ', vi: 'Ghi chú', id: 'Catatan',
  tr: 'Not', nl: 'Opmerking', pl: 'Uwaga',
};

function polish(text, lang) {
  if (!text) return text;
  // 日文：只本地化提示词前缀，其他标点沿用日文习惯
  if (lang === 'ja') {
    let v = text;
    if (/^提示\s*[：:]/.test(v)) v = v.replace(/^提示\s*[：:]\s*/, 'ヒント：');
    else if (/^说明\s*[：:]/.test(v)) v = v.replace(/^说明\s*[：:]\s*/, '説明：');
    return v;
  }
  if (lang === 'zh-TW') return text;
  let v = text;
  if (NOTE[lang] && /^提示\s*[：:]/.test(v)) v = v.replace(/^提示\s*[：:]\s*/, NOTE[lang] + ': ');
  // 只去掉「末尾整段是中文括注」的情况，如 회전（旋转）
  v = v.replace(/\s*[（(]\s*[\u4e00-\u9fff][^）)]*[）)]\s*$/, '');
  v = v
    .replace(/；/g, '; ').replace(/：/g, ': ').replace(/，/g, ', ')
    .replace(/。/g, '. ').replace(/、/g, ', ')
    .replace(/（/g, ' (').replace(/）/g, ') ')
    .replace(/「/g, '"').replace(/」/g, '"');
  v = v.replace(/\s+([,.;:])/g, '$1').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
  v = v.replace(/ {2,}/g, ' ');
  return v.trim();
}

// 繁体（台湾）用词统一：机翻常把大陆用词直接转形，「檔案／匯出／儲存／設定／預設」更符合台湾习惯
const TW_TERMS = [
  [/文件夾/g, '資料夾'], [/文件夾/g, '資料夾'], [/文件/g, '檔案'], [/導出/g, '匯出'],
  [/保存/g, '儲存'], [/設置/g, '設定'], [/默認/g, '預設'], [/加載/g, '載入'],
  [/圖像/g, '圖片'], [/鼠標/g, '滑鼠'], [/打印/g, '列印'], [/視頻/g, '影片'],
  [/分辨率/g, '解析度'], [/像素點/g, '像素點'],
];
function twTerms(text) {
  if (!text) return text;
  let v = text;
  for (const [re, to] of TW_TERMS) v = v.replace(re, to);
  return v;
}

// 机翻偶发把「+」吞成空格（如「描边 + 外发光」→「描邊   外發光」），按源文的 + 数量补回
const stripTpl = (s) => s.replace(/\$\{[\s\S]*?\}/g, '');
function fixPlus(key, v) {
  if (!v || !key) return v;
  const need = (stripTpl(key).match(/ \+ /g) || []).length;
  const have = (v.match(/ \+ /g) || []).length;
  if (need <= have) return v;
  let out = v;
  for (let i = have; i < need; i++) {
    if (!/\s{2,}/.test(out)) break;
    out = out.replace(/\s{2,}/, ' + ');
  }
  return out;
}

// 括号里的「A + B」（如「（Rust + GPUI）」）机翻常把 + 吞掉，按源文补回
function fixPlusPairs(key, v) {
  if (!v || !key) return v;
  const pairs = [...key.matchAll(/[（(]([^（）()]{1,40}?\+[^（）()]{1,40}?)[）)]/g)].map((m) => m[1].trim());
  if (!pairs.length) return v;
  let out = v;
  for (const p of pairs) {
    const canon = p.replace(/\s*\+\s*/g, ' + ');
    const loose = p.replace(/\s*\+\s*/g, ' ').replace(/[.*+?^${}()|[\]\\]/g, (c) => '\\' + c).replace(/ /g, '\\s*');
    const re = new RegExp('[（(]\\s*' + loose + '\\s*[）)]');
    if (re.test(out)) out = out.replace(re, '(' + canon + ')');
  }
  return out;
}

// 机翻串语种残留词的定点修正 + 头像用词统一（游戏角色头像 → avatar 类词，而不是「profile picture」）
const REPAIR = {
  pt: [[/соответствente/g, 'correspondentemente'], [/соответств\w*/g, 'correspondente'],
    [/fotos de perfil/gi, 'avatares'], [/foto de perfil/gi, 'avatar'], [/\bcanvas\b/gi, 'tela']],
  en: [[/\bprofile pictures?\b/gi, (m) => (/s$/i.test(m) ? 'avatars' : 'avatar')]],
  de: [[/Profilbilder\b/g, 'Avatare'], [/Profilbild\b/g, 'Avatar'], [/\bCanvas\b/g, 'Leinwand']],
  es: [[/fotos de perfil/gi, 'avatares'], [/foto de perfil/gi, 'avatar'], [/\bcanvas\b/gi, 'lienzo']],
  pl: [[/zdjęć profilowych/gi, 'awatarów'], [/zdjęcia profilowe/gi, 'awatary'], [/zdjęcie profilowe/gi, 'awatar']],
  ja: [[/プロフィール写真/g, 'アバター'], [/プロフィール画像/g, 'アバター']],
  nl: [[/profielfoto's/gi, "avatars"], [/profielfoto/gi, 'avatar']],
  // 「画布」一词在同一语种里保持单一译法
  it: [[/\bcanvas\b/gi, 'tela']],
  uk: [[/\bcanvas\b/gi, 'полотно']],
  id: [[/\btela\b/gi, 'kanvas'], [/foto profil/gi, 'avatar']],
  th: [[/รูปโปรไฟล์/g, 'อวาตาร์']],
};
function repair(text, lang) {
  if (!text || !REPAIR[lang]) return text;
  let v = text;
  for (const [re, to] of REPAIR[lang]) v = v.replace(re, to);
  return v;
}

function valueOf(key, lang) {
  if (ov[key] && ov[key][lang]) return brand(ov[key][lang]);
  // 页面标题模板「工具名 · 灵品工具箱」：工具名照译，品牌尾巴统一拼 Lynkpin Toolbox，
  // 避免机翻把品牌段译成「灵品 도구 상자」这类半中半外的东西
  const TAIL = ' · 灵品工具箱';
  if (key.endsWith(TAIL)) {
    const head = key.slice(0, -TAIL.length);
    const headOut = (tr[lang] && tr[lang][head]) || head;
    return brand(headOut) + ' · Lynkpin Toolbox';
  }
  // 调色板色名「Blue · 蓝」：非中文语种只保留前半的本地色名，避免「Синий · 蓝」这种中文尾巴
  if (COLOR_NAME.test(key) && lang !== 'zh-TW' && lang !== 'ja') {
    const v = brand((tr[lang] && tr[lang][formOf.get(key) || key]) || '');
    const cut = v.split(' · ')[0];
    if (cut && !/[\u4e00-\u9fff]/.test(cut)) return cut;
  }
  const form = formOf.get(key) || key;
  const raw = (tr[lang] && tr[lang][form]) || '';
  const out = polish(brand(raw), lang);
  return fixPlusPairs(key, fixPlus(key, repair(lang === 'zh-TW' ? twTerms(out) : out, lang)));
}

const STYLE = `<style id="lp-i18n-style">
  .lang-switch{position:relative;display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 22px 0 8px;
    border:1px solid var(--border);background:var(--panel);color:var(--muted);border-radius:8px;font-size:12px;
    flex:none;cursor:pointer;transition:.15s}
  .lang-switch:hover{border-color:var(--primary);color:var(--primary-text);background:var(--primary-soft)}
  .lang-switch:focus-within{border-color:var(--primary);box-shadow:0 0 0 3px var(--primary-soft)}
  .lang-switch svg{width:14px;height:14px;flex:none}
  .lang-switch .lang-select{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:inherit;
    font:inherit;font-size:12px;line-height:1.2;padding:0;margin:0;max-width:104px;cursor:pointer;outline:none;
    text-overflow:ellipsis}
  .lang-switch .lang-select option{background:var(--panel);color:var(--text)}
  .lang-switch:after{content:"";position:absolute;right:9px;top:50%;width:5px;height:5px;margin-top:-4px;
    border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);pointer-events:none}
  :root[data-theme="dark"] .lang-switch{color:var(--muted)}
  :root[data-theme="dark"] .lang-switch .lang-select{color:var(--text)}
  @media (max-width:720px){.lang-switch svg{display:none}.lang-switch{padding:0 18px 0 8px}.lang-switch .lang-select{max-width:76px}}
  @media (max-width:640px){.site-bar{flex-wrap:wrap;row-gap:8px}.lang-switch{margin-left:auto}}
</style>`;

const SWITCH = `<label class="lang-switch" data-lp-ignore="1" title="切换语言" aria-label="切换语言">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="4.4" ry="9"/></svg>
  <select id="langSelect" class="lang-select"></select>
</label>
  `;

function transform(f, html) {
  let keys = (pages[f] || []).slice();
  for (const c of COMMON) if (!keys.includes(c)) keys.push(c);
  keys = keys.filter((k) => LANGS.some((l) => valueOf(k, l)));

  const data = {};
  for (const l of LANGS) data[l] = keys.map((k) => valueOf(k, l));

  const nsJson = JSON.stringify({ keys: keys, data: data })
    .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const dataBlock = `<script id="lp-i18n-data">window.__LP_I18N=${nsJson};</script>`;
  const runBlock = `<script id="lp-i18n-runtime">\n${runtime}\n</script>`;

  html = html.replace(/<script id="lp-i18n-data">[\s\S]*?<\/script>\s*/g, () => '');
  html = html.replace(/<script id="lp-i18n-runtime">[\s\S]*?<\/script>\s*/g, () => '');
  html = html.replace(/<style id="lp-i18n-style">[\s\S]*?<\/style>\s*/g, () => '');
  html = html.replace(/<label class="lang-switch"[\s\S]*?<\/label>\s*/g, () => '');

  if (!/<\/head>/i.test(html) || !/<\/body>/i.test(html)) return { ok: false, reason: 'structure' };
  html = html.replace(/<\/head>/i, () => STYLE + '\n</head>');
  const btn = html.search(/<button class="theme-toggle"/);
  if (btn < 0) return { ok: false, reason: 'no theme-toggle' };
  html = html.slice(0, btn) + SWITCH + html.slice(btn);
  html = html.replace(/<\/body>/i, () => dataBlock + '\n' + runBlock + '\n</body>');
  return { ok: true, html, keys: keys.length };
}

const files = fs.readdirSync(ROOT).filter((x) => x.endsWith('.html')).sort().filter((x) => !only || x === only);
const report = [];
for (const f of files) {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const r = transform(f, src);
  if (!r.ok) { console.log('!!', f, r.reason); continue; }
  const target = destDir ? path.join(destDir, f) : path.join(ROOT, f);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, r.html, 'utf8');
  report.push(`${f} keys=${r.keys} ${(r.html.length / 1024).toFixed(0)}KB`);
}
if (only) console.log(report.join('\n'));
else console.log('built', files.length, 'files, total', (report.reduce((a, r) => a + Number(r.match(/(\d+)KB$/)[1]), 0) / 1024).toFixed(1) + 'MB');
