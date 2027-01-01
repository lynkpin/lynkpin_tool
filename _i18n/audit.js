/**
 * 灵品工具箱 · 译文质检
 * 用法：node _i18n/audit.js
 * 直接读已注入的 26 个页面，检查用户真正会看到的译文：
 *   A 非中日韩语种残留汉字 / B 繁体残留简体字 / C 日文残留简体专用字
 *   PH 占位符数量不匹配 / EMPTY 空译文 / PLUS 源文有「+」而译文丢失 / TW 繁体用词混用
 * 全部为 0 才算通过（B/C 的字表只收「该语种不会使用」的简化字，避免误报）。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const RE = /<script id="lp-i18n-data">window\.__LP_I18N=([\s\S]*?);<\/script>/;
const LANGS = ['zh-TW', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt', 'it', 'ru', 'uk', 'th', 'vi', 'id', 'tr', 'nl', 'pl'];

// 繁体不会出现的简体专用字
const SIMP_TW = '图设个这说读写处画宽质参数删时间当认输预览颜边缘缩转换选择类钮击滚轮圆阴发网帧环进条块项签标页键编码账录语题浅观导单错误败载复为与业东两严临义乐习乡书买乱争于云亚产亲亿仅从仓们价众优会传伤体侧侨尽层尝属岁岛币师带帮广庆库应开异弃强归张弯弹彻径态总恶悬惊惧惯战执扩扫扬扰护报担拟拥挂挤挥损据拨挡拣捞捡较辆软轻辑辞达迁过运远违连迟适逻遗邮释针钉钢链锁长门闭问闻阅队阶阳陆陈险随难隐雾静顺须顾频颗额风飞饭饱马验骑鱼鸟鸣龙龟头时们几见间买卖与乐习书争云产亲亿仅从仓们价众优会传伤体余侧侨尽层尝岛币师带帮广庆库应开异弃强归张弯弹彻径态总恶悬惊惧惯战执扩扫扬扰护报担拟拥挂挤挥损据拨挡拣捞捡较辆软轻辑辞达迁过运远违连迟适逻遗邮释针钉钢链锁门闭问闻阅队阶阳陆陈险随难隐雾静顺须顾频颗额风飞饭饱马验骑鱼鸟鸣龙龟';
// 日文同样不会用到的简体专用字（不含「画/会/体/余/径/静」等日文合法字）
const SIMP_JA = '图设个这说读处宽质删认输预览颜边缘缩转换选择类钮击滚轮圆阴发网帧环进块项签页键编码账录题观导单错误败载复为业东两严临义乐习乡书买云亚产亲亿仅从仓们价众优传伤侧侨层尝岁岛币师带帮广庆库应开异弃强归张弯弹彻态总恶悬惊惧惯战执扩扫扬扰护报拟拥挂挤挥损据拨挡拣捞捡辆软轻辑达迁运远违连迟适逻遗邮释针钉钢链闭问闻阅队阶阳陈险随难隐雾顺须顾频颗额风飞饭饱马验骑鱼鸟鸣龙龟头时这';

const hasCJK = (s) => /[\u4e00-\u9fff\u3400-\u4dbf]/.test(s);
const purePunct = (s) => /^[\s,.;:!?，。；：！？、（）()\-–—…'"+\/]*$/.test(s);
const stripTpl = (s) => s.replace(/\$\{[\s\S]*?\}/g, '');
// 只把「技术记号」里的加号算进来（A + B 两端是拉丁字母/数字/占位），
// 中文句子里的「反色 + 模糊」译成 and 是正常表达，不算丢失
function techPlus(s) {
  const t = stripTpl(s);
  let n = 0;
  for (const m of t.matchAll(/ \+ /g)) {
    const left = t.slice(0, m.index).trimEnd().slice(-1);
    const right = t.slice(m.index + 3).trimStart().slice(0, 1);
    if (/[A-Za-z0-9)}]/.test(left) && /[A-Za-z0-9(]/.test(right)) n++;
  }
  return n;
}
const nPh = (k) => (k.match(/\$\{/g) || []).length;
const nV = (v) => (v.match(/\{\d+\}/g) || []).length;

const TW = new Set(SIMP_TW.split(''));
const JAS = new Set(SIMP_JA.split(''));

const bad = { A: [], B: [], C: [], PH: [], EMPTY: [], PLUS: [] };
const twMix = {};
const seen = new Set();

for (const f of fs.readdirSync(ROOT).filter((x) => x.endsWith('.html'))) {
  const m = RE.exec(fs.readFileSync(path.join(ROOT, f), 'utf8'));
  if (!m) continue;
  const o = JSON.parse(m[1]);
  o.keys.forEach((k, i) => {
    for (const l of LANGS) {
      const v = o.data[l] ? o.data[l][i] : '';
      if (!v) { bad.EMPTY.push([f, l, k]); continue; }
      if (purePunct(v)) continue;
      const id = l + '|' + k + '|' + v;
      if (seen.has(id)) continue;
      seen.add(id);
      if (l !== 'zh-TW' && l !== 'ja') { if (hasCJK(v)) bad.A.push([f, l, k, v]); }
      else if (l === 'zh-TW') {
        if (hasCJK(v) && [...v].some((c) => TW.has(c))) bad.B.push([f, l, k, v]);
        for (const [a, b] of [['默認', '預設'], ['設置', '設定'], ['導出', '匯出'], ['保存', '儲存'], ['加載', '載入']]) {
          if (v.includes(a) && !v.includes(b)) twMix[a] = (twMix[a] || 0) + 1;
        }
      } else { if (hasCJK(v) && [...v].some((c) => JAS.has(c))) bad.C.push([f, l, k, v]); }
      if (nPh(k) !== nV(v)) bad.PH.push([f, l, k, v]);
      const need = techPlus(k);
      if (need > (v.match(/ \+ /g) || []).length) bad.PLUS.push([f, l, k, v]);
    }
  });
}

const pad = (s) => (s + ':').padEnd(7);
console.log('A 残留汉字', bad.A.length, '| B 繁体含简体', bad.B.length, '| C 日文含简体', bad.C.length,
  '| PH 占位符', bad.PH.length, '| EMPTY 空译文', bad.EMPTY.length, '| PLUS 丢加号', bad.PLUS.length);
console.log('TW 单边用词：', Object.keys(twMix).length ? JSON.stringify(twMix) : '无');
for (const key of ['A', 'B', 'C', 'PH', 'EMPTY', 'PLUS']) {
  if (!bad[key].length) continue;
  console.log('\n===== ' + key + ' =====');
  bad[key].slice(0, 40).forEach(([f, l, k, v]) => console.log(pad(l) + f + ' | ' + String(k).slice(0, 40) + ' => ' + String(v || '').slice(0, 80)));
}
const total = Object.values(bad).reduce((a, x) => a + x.length, 0) + Object.values(twMix).reduce((a, x) => a + x, 0);
process.exit(total ? 1 : 0);
