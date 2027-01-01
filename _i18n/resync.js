/**
 * 灵品工具箱 · i18n 回填
 * 用法：node _i18n/resync.js
 * 从已构建的页面里把内联字典读回 _i18n/translations.json。
 * 用途：translations.json 丢失时可以不用联网就还原翻译记忆库。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = __dirname;
const LANGS = ['zh-TW', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt', 'it', 'ru', 'uk', 'th', 'vi', 'id', 'tr', 'nl', 'pl'];

function form(key) {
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

const files = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
const cache = {};
let pages = 0;

for (const f of files) {
  const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const m = /<script id="lp-i18n-data">window\.__LP_I18N=([\s\S]*?);<\/script>/.exec(html);
  if (!m) continue;
  let obj;
  try { obj = JSON.parse(m[1]); } catch (e) { console.log('skip', f, e.message.slice(0, 60)); continue; }
  pages++;
  for (const l of LANGS) {
    const arr = obj.data[l] || [];
    cache[l] = cache[l] || {};
    obj.keys.forEach((k, i) => {
      const v = arr[i];
      if (!v) return;
      const fm = form(k);
      if (!cache[l][fm]) cache[l][fm] = v;
    });
  }
}

fs.writeFileSync(path.join(OUT, 'translations.json'), JSON.stringify(cache), 'utf8');
console.log('pages', pages, 'langs', Object.keys(cache).length,
  'entries', Object.values(cache).reduce((a, o) => a + Object.keys(o).length, 0));
