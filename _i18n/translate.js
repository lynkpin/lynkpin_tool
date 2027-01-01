/**
 * 灵品工具箱 · i18n 翻译（机器翻译，需要联网）
 * 用法：node _i18n/translate.js
 * 读取 _i18n/all.json 中缺失的键，调用 Bing 翻译网页版接口批量翻译，
 * 结果累积写入 _i18n/translations.json（可多次执行，只补新增键）。
 */
const fs = require('fs');
const path = require('path');
const OUT = __dirname;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const HOST = 'cn.bing.com';

const LANGS = [
  ['zh-TW', 'zh-Hant'], ['en', 'en'], ['ja', 'ja'], ['ko', 'ko'], ['fr', 'fr'], ['de', 'de'],
  ['es', 'es'], ['pt', 'pt'], ['it', 'it'], ['ru', 'ru'], ['uk', 'uk'], ['th', 'th'],
  ['vi', 'vi'], ['id', 'id'], ['tr', 'tr'], ['nl', 'nl'], ['pl', 'pl'],
];

const all = JSON.parse(fs.readFileSync(path.join(OUT, 'all.json'), 'utf8'));
const cacheFile = path.join(OUT, 'translations.json');
const cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};

let sess = null;
async function newSession() {
  const res = await fetch(`https://${HOST}/translator`, { headers: { 'User-Agent': UA, 'Accept-Language': 'zh-CN,zh;q=0.9' } });
  const html = await res.text();
  const cookies = (res.headers.getSetCookie ? res.headers.getSetCookie() : []).map((c) => c.split(';')[0]).join('; ');
  const ig = /IG:"([A-F0-9]+)"/.exec(html)[1];
  const abuse = /params_AbusePreventionHelper\s*=\s*\[(\d+),"([^"]+)",(\d+)\]/.exec(html);
  sess = { cookies, ig, key: abuse[1], token: abuse[2], at: Date.now(), fail: 0 };
}

async function rawTranslate(text, to) {
  if (!sess || Date.now() - sess.at > 8 * 60 * 1000) await newSession();
  const p = new URLSearchParams();
  p.append('fromLang', 'zh-Hans');
  p.append('to', to);
  p.append('text', text);
  p.append('token', sess.token);
  p.append('key', sess.key);
  let r;
  try {
    r = await fetch(`https://${HOST}/ttranslatev3?isVertical=1&IG=${sess.ig}&IID=translator.5028.1`, {
      method: 'POST',
      headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded', 'Referer': `https://${HOST}/translator`, 'Origin': `https://${HOST}`, 'Cookie': sess.cookies },
      body: p.toString(),
    });
  } catch (e) {
    if (++sess.fail >= 3) await newSession();
    return null;
  }
  const txt = await r.text();
  if (r.status !== 200 || !txt) { if (++sess.fail >= 3) await newSession(); return null; }
  try {
    const j = JSON.parse(txt);
    const out = j[0] && j[0].translations && j[0].translations[0] && j[0].translations[0].text;
    sess.fail = 0;
    return out || null;
  } catch (e) {
    if (++sess.fail >= 3) await newSession();
    return null;
  }
}

const phSet = (s) => (s.match(/\{\d+\}/g) || []).sort().join(',');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function translateList(items, to) {
  const result = new Map();
  const queue = [...new Set(items)];
  const batches = [];
  let cur = [];
  let chars = 0;
  for (const it of queue) {
    if (cur.length >= 30 || (chars + it.length > 1100 && cur.length)) { batches.push(cur); cur = []; chars = 0; }
    cur.push(it);
    chars += it.length + 1;
  }
  if (cur.length) batches.push(cur);

  let idx = 0;
  const worker = async () => {
    while (idx < batches.length) {
      const batch = batches[idx++];
      const out = await rawTranslate(batch.join('\n'), to);
      const lines = out ? out.split('\n') : [];
      if (lines.length === batch.length) {
        for (let i = 0; i < batch.length; i++) {
          const src = batch[i];
          let val = lines[i].trim();
          if (!val) continue;
          if (phSet(src) !== phSet(val)) {
            const one = await rawTranslate(src, to);
            val = one && one.trim() ? one.trim() : val;
            if (phSet(src) !== phSet(val)) continue;
          }
          result.set(src, val);
        }
      } else {
        for (const src of batch) {
          let one = null;
          for (let k = 0; k < 2 && !one; k++) {
            one = await rawTranslate(src, to);
            if (one && phSet(src) !== phSet(one)) one = null;
            if (!one) await sleep(200);
          }
          if (one && one.trim()) result.set(src, one.trim());
        }
      }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  return result;
}

(async () => {
  const units = all.map((x) => x.t);
  for (const [lang, code] of LANGS) {
    cache[lang] = cache[lang] || {};
    const missing = units.filter((u) => !cache[lang][u]);
    if (!missing.length) { console.log(lang, 'complete', Object.keys(cache[lang]).length); continue; }
    const t0 = Date.now();
    const got = await translateList(missing, code);
    let n = 0;
    for (const [k, v] of got) { cache[lang][k] = v; n++; }
    fs.writeFileSync(cacheFile, JSON.stringify(cache), 'utf8');
    console.log(lang, 'added', n, '/', missing.length, 'in', ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  console.log('missing per lang:', JSON.stringify(LANGS.map(([l]) => [l, units.filter((u) => !cache[l] || !cache[l][u]).length])));
})().catch((e) => console.error('FATAL', e));
