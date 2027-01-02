/* 灵品工具箱 · 多语言运行时（构建脚本会把它内联进每个工具页） */
(function () {
  var NS = window.__LP_I18N;
  if (!NS || !NS.keys) return;

  var KEYS = NS.keys;
  var TRANS = NS.data || {};
  var LANGS = [
    ['zh-CN', '简体中文'], ['zh-TW', '繁體中文'], ['en', 'English'], ['ja', '日本語'],
    ['ko', '한국어'], ['fr', 'Français'], ['de', 'Deutsch'], ['es', 'Español'],
    ['pt', 'Português'], ['it', 'Italiano'], ['ru', 'Русский'], ['uk', 'Українська'],
    ['th', 'ไทย'], ['vi', 'Tiếng Việt'], ['id', 'Bahasa Indonesia'], ['tr', 'Türkçe'],
    ['nl', 'Nederlands'], ['pl', 'Polski']
  ];
  var STORE = 'lp-lang';
  var CUR = 'zh-CN';
  var CJK = /[\u4e00-\u9fff\u3400-\u4dbf]/;
  var ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, PRE: 1, TEXTAREA: 1, CANVAS: 1, SVG: 1, IFRAME: 1 };

  var exact = Object.create(null);
  var tpl = [];
  var prefixKeys = [];
  var textRec = new WeakMap();
  var attrRec = new WeakMap();
  var titleSrc = document.title || '';
  var applying = false;

  function normText(s) {
    return s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function escRe(c) {
    return /[.*+?^${}()|[\]\\]/.test(c) ? '\\' + c : c;
  }

  function compile(k) {
    var out = '^';
    var i = 0;
    while (i < k.length) {
      if (k.charAt(i) === '$' && k.charAt(i + 1) === '{') {
        var d = 0;
        var j = i + 1;
        for (; j < k.length; j++) {
          var c = k.charAt(j);
          if (c === '{') d++;
          else if (c === '}') { d--; if (!d) break; }
        }
        out += '([\\s\\S]*?)';
        i = j + 1;
        continue;
      }
      out += escRe(k.charAt(i));
      i++;
    }
    try { return new RegExp(out + '$'); } catch (e) { return null; }
  }

  function buildIndex(lang) {
    exact = Object.create(null);
    tpl = [];
    prefixKeys = [];
    var arr = TRANS[lang];
    if (!arr) return;
    for (var i = 0; i < KEYS.length; i++) {
      var k = KEYS[i];
      var v = arr[i];
      if (!v || v === k) continue;
      if (k.indexOf('${') >= 0) {
        var re = compile(k);
        if (re) tpl.push({ re: re, v: v, lit: k.replace(/\$\{[\s\S]*?\}/g, '').length });
      } else {
        exact[k] = v;
      }
    }
    tpl.sort(function (a, b) { return (b.lit - a.lit) || (b.re.source.length - a.re.source.length); });
    prefixKeys = Object.keys(exact).filter(function (k) { return k.length >= 2; })
      .sort(function (a, b) { return b.length - a.length; });
  }

  function fill(v, m) {
    return v.replace(/\{(\d+)\}/g, function (all, d) {
      var x = m[Number(d) + 1];
      return x == null ? '' : x;
    });
  }

  function lookup(src) {
    var t = normText(src);
    if (!t) return null;
    if (exact[t] != null) return exact[t];
    for (var i = 0; i < tpl.length; i++) {
      var m = tpl[i].re.exec(t);
      if (m) return fill(tpl[i].v, m);
    }
    for (var j = 0; j < prefixKeys.length; j++) {
      var pk = prefixKeys[j];
      if (t.length > pk.length + 1 && t.charAt(pk.length) === ' ' && t.slice(0, pk.length) === pk) {
        var rest = t.slice(pk.length + 1);
        var restOut = exact[rest] != null ? exact[rest] : rest;
        return exact[pk] + ' ' + restOut;
      }
    }
    return null;
  }

  function wrap(src, core) {
    var lead = /^\s*/.exec(src)[0];
    var trail = /\s*$/.exec(src)[0];
    return lead + core + trail;
  }

  function applyText(node) {
    var val = node.nodeValue;
    if (val == null) return;
    var r = textRec.get(node);
    var src = (r && val === r.out) ? r.src : val;
    var out = src;
    if (CUR !== 'zh-CN' && CJK.test(src)) {
      var t = lookup(src);
      if (t != null) out = wrap(src, t);
    }
    textRec.set(node, { src: src, out: out });
    if (node.nodeValue !== out) node.nodeValue = out;
  }

  function applyAttr(el, a) {
    var val = el.getAttribute(a);
    if (val == null || val === '') return;
    var m = attrRec.get(el) || {};
    var r = m[a];
    var src = (r && val === r.out) ? r.src : val;
    var out = src;
    if (CUR !== 'zh-CN' && CJK.test(src)) {
      var t = lookup(src);
      if (t != null) out = wrap(src, t);
    }
    m[a] = { src: src, out: out };
    attrRec.set(el, m);
    if (val !== out) el.setAttribute(a, out);
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { applyText(root); return; }
    if (root.nodeType !== 1) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (n.nodeType === 1) {
          if (SKIP_TAGS[n.nodeName]) return NodeFilter.FILTER_REJECT;
          if (n.hasAttribute && n.hasAttribute('data-lp-ignore')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_SKIP;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n = walker.nextNode();
    while (n) { applyText(n); n = walker.nextNode(); }
  }

  function applyAttrs(root) {
    if (!root || root.nodeType !== 1) return;
    for (var i = 0; i < ATTRS.length; i++) {
      if (root.hasAttribute && root.hasAttribute(ATTRS[i])) applyAttr(root, ATTRS[i]);
    }
    if (!root.querySelectorAll) return;
    var list = root.querySelectorAll('[title],[placeholder],[aria-label],[alt]');
    for (var j = 0; j < list.length; j++) {
      for (var k = 0; k < ATTRS.length; k++) {
        if (list[j].hasAttribute(ATTRS[k])) applyAttr(list[j], ATTRS[k]);
      }
    }
  }

  function applyTitle() {
    var base = CUR === 'zh-CN' ? titleSrc : (function () {
      var t = lookup(titleSrc);
      return t == null ? titleSrc : t;
    })();
    var cur = document.title || '';
    // 保留页面在标题上动态追加/前置的内容（如倒计时、播放状态）。
    // 基准标题形如「工具名 · 品牌名」，动态标题可能去掉品牌名，
    // 因此同时按完整基准标题和首段工具名识别，命中即不覆盖。
    var baseNorm = normText(base), curNorm = normText(cur);
    var firstSeg = baseNorm.split('·')[0].trim();
    if (curNorm.indexOf(baseNorm) >= 0 || (firstSeg && curNorm.indexOf(firstSeg) >= 0)) return;
    if (cur !== base) document.title = base;
  }

  function applyAll() {
    if (!document.body) return;
    applying = true;
    try {
      walk(document.body);
      applyAttrs(document.body);
      applyTitle();
    } finally {
      applying = false;
    }
  }

  var timer = null;
  function schedule(nodes) {
    if (timer) return;
    var pending = nodes ? nodes.slice() : null;
    timer = setTimeout(function () {
      timer = null;
      if (CUR === 'zh-CN' && (!pending || !pending.length)) return;
      applying = true;
      try {
        if (pending && pending.length) {
          for (var i = 0; i < pending.length; i++) { walk(pending[i]); applyAttrs(pending[i]); }
        } else {
          walk(document.body);
          applyAttrs(document.body);
        }
        applyTitle();
      } finally {
        applying = false;
      }
    }, 30);
  }

  function observe() {
    if (!document.body || !window.MutationObserver) return;
    var mo = new MutationObserver(function (records) {
      if (applying) return;
      var added = [];
      var full = false;
      for (var i = 0; i < records.length; i++) {
        var r = records[i];
        if (r.type === 'childList') {
          for (var j = 0; j < r.addedNodes.length; j++) {
            var nd = r.addedNodes[j];
            if (nd.nodeType === 1 || nd.nodeType === 3) added.push(nd);
          }
        } else if (r.type === 'attributes') {
          full = true;
        }
      }
      if (full) { applyAll(); return; }
      if (added.length) schedule(added);
    });
    mo.observe(document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ATTRS
    });
  }

  function setLang(lang, save) {
    var ok = false;
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === lang) ok = true;
    if (!ok) lang = 'zh-CN';
    CUR = lang;
    if (save) { try { localStorage.setItem(STORE, lang); } catch (e) { } }
    try { document.documentElement.setAttribute('lang', lang); } catch (e) { }
    buildIndex(lang);
    var sel = document.getElementById('langSelect');
    if (sel && sel.value !== lang) sel.value = lang;
    applyAll();
    try {
      window.dispatchEvent(new CustomEvent('lp-lang-change', { detail: { lang: lang } }));
    } catch (e) { }
  }

  function detect() {
    var saved = null;
    try { saved = localStorage.getItem(STORE); } catch (e) { }
    if (saved) {
      for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === saved) return saved;
    }
    var nav = (navigator.language || navigator.userLanguage || 'zh-CN').replace(/_/g, '-');
    var low = nav.toLowerCase();
    for (var j = 0; j < LANGS.length; j++) if (LANGS[j][0].toLowerCase() === low) return LANGS[j][0];
    var base = low.split('-')[0];
    if (base === 'zh') return /hant|tw|hk|mo/.test(low) ? 'zh-TW' : 'zh-CN';
    for (var k = 0; k < LANGS.length; k++) if (LANGS[k][0] === base) return base;
    return 'zh-CN';
  }

  function buildSelect() {
    var sel = document.getElementById('langSelect');
    if (!sel) return;
    var html = '';
    for (var i = 0; i < LANGS.length; i++) {
      html += '<option value="' + LANGS[i][0] + '">' + LANGS[i][1] + '</option>';
    }
    sel.innerHTML = html;
    sel.value = CUR;
    sel.addEventListener('change', function () { setLang(sel.value, true); });
    buildSwitcher(sel);
  }

  // 自绘语言切换器：原生 select 隐藏作状态锚点，可见的是顶栏按钮 + 纸面菜单（listbox），
  // 避免系统下拉框的灰块高亮与硬边框破坏纸面观感；键盘 / 读屏 / 跨标签同步仍走 select 与 setLang。
  function buildSwitcher(sel) {
    var wrap = sel.parentNode;
    while (wrap && wrap.nodeType === 1 && !(wrap.classList && wrap.classList.contains('lang-switch'))) wrap = wrap.parentNode;
    if (!wrap || wrap.nodeType !== 1) return;
    var btn = wrap.querySelector('.lang-trigger');
    var menu = wrap.querySelector('.lang-menu');
    var list = menu && menu.querySelector('.lang-list');
    var cur = btn && btn.querySelector('.lang-cur');
    if (!btn || !menu || !list) return;

    var SVGNS = 'http://www.w3.org/2000/svg';
    var opts = [];
    for (var i = 0; i < LANGS.length; i++) {
      (function (code, label) {
        var o = document.createElement('button');
        o.type = 'button';
        o.className = 'lang-opt';
        o.setAttribute('role', 'option');
        o.setAttribute('data-lang', code);
        o.setAttribute('tabindex', '-1');
        var nm = document.createElement('span');
        nm.className = 'lang-name';
        nm.textContent = label;
        var tk = document.createElementNS(SVGNS, 'svg');
        tk.setAttribute('class', 'lang-tick');
        tk.setAttribute('viewBox', '0 0 12 10');
        tk.setAttribute('aria-hidden', 'true');
        var pth = document.createElementNS(SVGNS, 'path');
        pth.setAttribute('d', 'M1.4 5.2l3.1 3.1 6.1-6.6');
        pth.setAttribute('fill', 'none');
        pth.setAttribute('stroke', 'currentColor');
        pth.setAttribute('stroke-width', '1.8');
        pth.setAttribute('stroke-linecap', 'round');
        pth.setAttribute('stroke-linejoin', 'round');
        tk.appendChild(pth);
        o.appendChild(nm);
        o.appendChild(tk);
        o.addEventListener('click', function () { choose(code); });
        list.appendChild(o);
        opts.push(o);
      })(LANGS[i][0], LANGS[i][1]);
    }

    var open = false;

    function labelOf(code) {
      for (var j = 0; j < LANGS.length; j++) if (LANGS[j][0] === code) return LANGS[j][1];
      return LANGS[0][1];
    }

    function sync() {
      var v = sel.value || CUR;
      if (cur) cur.textContent = labelOf(v);
      for (var j = 0; j < opts.length; j++) {
        opts[j].setAttribute('aria-selected', opts[j].getAttribute('data-lang') === v ? 'true' : 'false');
      }
    }

    function reveal(o) {
      var top = o.offsetTop, h = o.offsetHeight;
      if (top < menu.scrollTop) menu.scrollTop = Math.max(0, top - 5);
      else if (top + h > menu.scrollTop + menu.clientHeight) menu.scrollTop = top + h - menu.clientHeight + 5;
    }

    function setOpen(v) {
      if (open === v) return;
      open = v;
      if (v) {
        menu.hidden = false;
        wrap.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        var active = list.querySelector('[aria-selected="true"]') || opts[0];
        if (active) {
          try { active.focus({ preventScroll: true }); } catch (e) { active.focus(); }
          reveal(active);
        }
      } else {
        menu.hidden = true;
        wrap.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    }

    function choose(code) {
      if (sel.value !== code) {
        sel.value = code;
        setLang(code, true);
      }
      sync();
      setOpen(false);
      try { btn.focus({ preventScroll: true }); } catch (e) { btn.focus(); }
    }

    function move(delta) {
      var n = opts.length;
      var idx = opts.indexOf(document.activeElement);
      if (idx < 0) idx = 0;
      idx = (idx + delta + n) % n;
      opts[idx].focus();
      reveal(opts[idx]);
    }

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      setOpen(!open);
    });
    btn.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); setOpen(true); }
      else if (k === 'Escape' && open) { e.preventDefault(); setOpen(false); }
    });
    menu.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'Escape') { e.preventDefault(); setOpen(false); btn.focus(); return; }
      if (k === 'Tab') { setOpen(false); btn.focus(); return; }
      if (k === 'Enter' || k === ' ' || k === 'Spacebar') {
        e.preventDefault();
        var curOpt = document.activeElement;
        if (curOpt && curOpt.getAttribute && curOpt.getAttribute('data-lang')) choose(curOpt.getAttribute('data-lang'));
        return;
      }
      if (k === 'ArrowDown') { e.preventDefault(); move(1); return; }
      if (k === 'ArrowUp') { e.preventDefault(); move(-1); return; }
      if (k === 'Home') { e.preventDefault(); opts[0].focus(); reveal(opts[0]); return; }
      if (k === 'End') { e.preventDefault(); opts[opts.length - 1].focus(); reveal(opts[opts.length - 1]); return; }
      if (k && k.length === 1 && /\S/.test(k) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var ch = k.toLowerCase();
        var start = opts.indexOf(document.activeElement);
        for (var s = 1; s <= opts.length; s++) {
          var cand = opts[(start + s) % opts.length];
          if ((cand.textContent || '').toLowerCase().charAt(0) === ch) {
            e.preventDefault();
            cand.focus();
            reveal(cand);
            break;
          }
        }
      }
    });
    document.addEventListener('pointerdown', function (e) {
      if (open && e.target !== wrap && !wrap.contains(e.target)) setOpen(false);
    }, true);
    window.addEventListener('lp-lang-change', sync);
    sync();
  }

  function boot() {
    CUR = detect();
    buildIndex(CUR);
    buildSelect();
    try { document.documentElement.setAttribute('lang', CUR); } catch (e) { }
    applyAll();
    observe();
    window.addEventListener('load', function () { applyAll(); });
    window.addEventListener('storage', function (e) {
      if (e.key === STORE && e.newValue) setLang(e.newValue, false);
    });
  }

  window.LP_T = function (s) {
    if (CUR === 'zh-CN' || !s) return s;
    var t = lookup(s);
    return t == null ? s : t;
  };
  window.LP_LANG = function () { return CUR; };
  window.LP_SET_LANG = function (l) { setLang(l, true); };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
