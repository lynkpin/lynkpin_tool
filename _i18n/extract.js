/**
 * 灵品工具箱 · i18n 文案抽取
 * 用法：node _i18n/extract.js
 * 扫描仓库根目录下所有 .html，抽出需要翻译的中文文案（文本节点 / 属性 / JS 字符串 / <title>），
 * 生成 _i18n/pages.json（每页键列表）与 _i18n/all.json（全局去重键 + 待翻译形式）。
 * 会自动忽略已注入的 i18n 数据块，可重复执行。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = __dirname;
const CJKONLY = /[\u4e00-\u9fff\u3400-\u4dbf]/;
const ATTRS = ['title', 'placeholder', 'alt', 'aria-label'];

// 不翻译（公司法定全称已由 overrides.json 统一给出 Lynkpin 品牌译名）
const SKIP = new Set([]);
// 每页都需要的通用键（含动态拼接后的整句）
const COMMON = ['切换语言', '当前：浅色（点击切换深色）', '当前：深色（点击切换浅色）', '当前生效：深色', '${0} 个工具', '${0} 个', '${0} 字符 / ${1} B', '共 ${0} 个尺寸'];
// 单页补充键（由代码拼接出的整句标签）
const PER_PAGE = {
  'text-encoder.html': (() => {
    const labels = ['Base64', 'Base64 URL', 'URL 编码', 'HTML 实体', 'Unicode 转义', '十六进制 Hex',
      '二进制 Binary', 'Base32', 'JSON 字符串', 'ROT13', '摩斯密码'];
    const out = [];
    for (const l of labels) {
      out.push('编码结果 · ' + l, '解码结果 · ' + l, '已编码为 ' + l + '。', '已解码为 ' + l + '。');
    }
    return out;
  })(),
  // 多轨音频剪辑：状态栏与轨道信息是代码拼接出来的整句，登记成模板键供运行时匹配
  'audio-multitrack-editor.html': [
    '正在解码 ${0} / ${1} …',
    '有一个文件解码失败（${0}）',
    '已导入 ${0} 个文件，共 ${1} 秒',
    '${0} 轨 · ${1} 片段 · 总时长 ${2}',
    '当前轨道：${0} · ${1} 个片段 · 音量 ${2}%',
    '循环区间：${0}',
    '已导出 WAV：${0}',
    '工程已载入：${0}',
    '渲染失败：${0}',
    '载入失败：${0}',
    '轨道 ${0}',
    '片段 ${0}',
  ],
};

function norm(s) {
  return s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

function placeholders(key) {
  let out = '';
  let i = 0;
  let n = 0;
  while (i < key.length) {
    if (key.startsWith('${', i)) {
      let depth = 0;
      let j = i + 1;
      for (; j < key.length; j++) {
        if (key[j] === '{') depth++;
        else if (key[j] === '}') { depth--; if (depth === 0) break; }
      }
      out += '{' + n++ + '}';
      i = j + 1;
      continue;
    }
    out += key[i++];
  }
  return out;
}

function acceptKey(raw) {
  if (!raw) return false;
  const k = norm(raw);
  if (!k || k.length > 400) return false;
  // 代码片段（如字符串里的 replace(/…/g, ' 或 markdown 表格解析片段）不是界面文案，跳过
  if (/replace\(|=>|\bregExp\b|\/\^/.test(k)) return false;
  if (/^[);}]/.test(k) || /(^|[\s;])(continue;|break;|return )/.test(k) || /indexOf\(|!==|===|&&|\|\|/.test(k)) return false;
  if (!CJKONLY.test(k)) return false;
  if (SKIP.has(k)) return false;
  if (/[<>]/.test(k)) return false;
  const literal = k.replace(/\$\{[\s\S]*?\}/g, '');
  if (!CJKONLY.test(literal)) return false;
  if (!/[^\s\p{P}\p{S}\d]/u.test(k)) return false;
  return true;
}

const ATTR_RE = new RegExp('\\b(?:' + ATTRS.join('|') + ')\\s*=\\s*("([^"]*)"|\'([^\']*)\')', 'gi');

function collect(file) {
  let src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  // 忽略已注入的 i18n 块，保证可重复抽取
  src = src.replace(/<script id="lp-i18n-data">[\s\S]*?<\/script>/g, '');
  src = src.replace(/<script id="lp-i18n-runtime">[\s\S]*?<\/script>/g, '');
  src = src.replace(/<style id="lp-i18n-style">[\s\S]*?<\/style>/g, '');

  const keys = new Map();
  const add = (raw) => {
    if (raw == null) return;
    const pieces = /[<>]/.test(raw) ? raw.split(/<[^>]*>/).map((x) => x.trim()).filter(Boolean) : [raw];
    for (const seg of pieces) {
      if (!acceptKey(seg)) continue;
      const k = norm(seg);
      if (!keys.has(k)) keys.set(k, placeholders(k));
    }
    if (/[<>]/.test(raw)) {
      ATTR_RE.lastIndex = 0;
      let am;
      while ((am = ATTR_RE.exec(raw))) {
        const v = am[2] !== undefined ? am[2] : am[3];
        if (v && acceptKey(v)) keys.set(norm(v), placeholders(norm(v)));
      }
    }
  };

  const codes = [];
  let rest = src.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (m, code) => { codes.push(code); return '<script></script>'; });
  rest = rest.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, () => '<style></style>');
  rest = rest.replace(/<!--[\s\S]*?-->/g, '');

  ATTR_RE.lastIndex = 0;
  let m;
  while ((m = ATTR_RE.exec(rest))) {
    const v = m[2] !== undefined ? m[2] : m[3];
    if (v && acceptKey(v)) keys.set(norm(v), placeholders(norm(v)));
  }
  for (const seg of rest.replace(/<[^>]+>/g, '\u0000').split('\u0000')) add(seg);

  const litRe = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
  const unescape = (s) => s.replace(/\\n/g, ' ').replace(/\\t/g, ' ').replace(/\\"/g, '"').replace(/\\'/g, "'").replace(/\\\\/g, '\\');

  for (const code of codes) {
    litRe.lastIndex = 0;
    while ((m = litRe.exec(code))) {
      const isTpl = m[3] !== undefined;
      const raw = m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3];
      if (!raw) continue;
      const val = unescape(raw);
      if (CJKONLY.test(val)) add(val);
      if (isTpl) {
        let pos = 0;
        while ((pos = raw.indexOf('${', pos)) !== -1) {
          let depth = 0;
          let end = -1;
          for (let j = pos + 1; j < raw.length; j++) {
            if (raw[j] === '{') depth++;
            else if (raw[j] === '}') { depth--; if (depth === 0) { end = j; break; } }
          }
          if (end < 0) break;
          const expr = raw.slice(pos + 2, end);
          const litRe2 = new RegExp(litRe.source, 'g');
          let em;
          while ((em = litRe2.exec(expr))) {
            const v3 = em[1] !== undefined ? em[1] : em[2] !== undefined ? em[2] : em[3];
            if (v3 && CJKONLY.test(v3)) add(unescape(v3));
          }
          pos = end + 1;
        }
      }
    }
  }

  const tm = /<title>([\s\S]*?)<\/title>/i.exec(src);
  if (tm) add(tm[1]);

  return keys;
}

const files = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();
const pages = {};
const all = new Map();
for (const f of files) {
  const keys = collect(f);
  pages[f] = [...keys.keys()];
  for (const [k, t] of keys) if (!all.has(k)) all.set(k, t);
}
for (const c of COMMON) if (!all.has(c)) all.set(c, placeholders(c));
for (const f of Object.keys(PER_PAGE)) {
  for (const k of PER_PAGE[f]) if (!all.has(k)) all.set(k, placeholders(k));
}
for (const f of Object.keys(pages)) {
  const extra = [...COMMON, ...(PER_PAGE[f] || [])];
  for (const k of extra) if (!pages[f].includes(k)) pages[f].push(k);
}

fs.writeFileSync(path.join(OUT, 'pages.json'), JSON.stringify(pages), 'utf8');
fs.writeFileSync(path.join(OUT, 'all.json'), JSON.stringify([...all.entries()].map(([k, t]) => ({ k, t }))), 'utf8');
console.log('pages', files.length, 'unique', all.size, 'page-key sum', Object.values(pages).reduce((a, x) => a + x.length, 0));
