/*
 * K-TAROT 웹 베타 앱 엔진.
 * 디자인 시안의 화면 파일(.dc.html)을 그대로 돌리기 위한 작은 엔진이에요.
 *  - 템플릿: {{이름}}, <sc-if value>, <sc-for list as>, onClick/onInput/onChange/onSubmit
 *  - 화면 코드: class Component extends DCLogic { constructor, renderVals(), setState() }
 *  - 화면 전환: <a href="App3_Home.dc.html"> 를 누르면 #/App3_Home 으로 바꿔 보여 줘요.
 */
(function () {
  'use strict';
  var W = 390, H = 844;
  var defs = {}, patches = {}, tplCache = {};
  var stage, screenEl, styleEl, current = null, currentName = '', pending = false;
  var BUILT = (window.KT_APP && window.KT_APP.screens) || [];
  var HOME = (window.KT_APP && window.KT_APP.start) || 'App1C_Peek';

  /* ---------- 화면 코드의 부모 클래스 ---------- */
  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (u, cb) {
    if (typeof u === 'function') u = u(this.state, this.props);
    if (u && typeof u === 'object') this.state = Object.assign({}, this.state, u);
    schedule(this);
    if (typeof cb === 'function') setTimeout(cb, 0);
  };
  DCLogic.prototype.forceUpdate = function () { schedule(this); };

  /* ---------- 템플릿 ---------- */
  var ONE = /^\{\{\s*([^{}]+?)\s*\}\}$/, MANY = /\{\{\s*([^{}]+?)\s*\}\}/g;
  function look(scope, expr) {
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return +expr;
    var parts = expr.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function str(v) { return v == null || v === false ? '' : String(v); }
  function fill(text, scope) {
    var m = ONE.exec(text);
    if (m) return look(scope, m[1]);
    return text.replace(MANY, function (_, e) { return str(look(scope, e)); });
  }
  function compile(name, tpl) {
    if (tplCache[name]) return tplCache[name];
    var t = document.createElement('template');
    // on클릭 같은 속성은 보안 정책(CSP)이 막으니, 파싱 전에 kt-on-* 로 이름을 바꿔 둬요 (엔진이 직접 연결)
    t.innerHTML = tpl.replace(/(\s)on([A-Za-z]+)=(["'])\{\{/g, '$1kt-on-$2=$3{{');
    return (tplCache[name] = t.content);
  }

  // 템플릿 노드 → 새 DOM 노드 목록
  function build(node, scope, out) {
    if (node.nodeType === 3) {
      var tv = node.nodeValue;
      out.push(document.createTextNode(tv.indexOf('{{') < 0 ? tv : str(fill(tv, scope))));
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'sc-if') {
      if (truthy(fill(node.getAttribute('value') || '', scope))) kids(node, scope, out);
      return;
    }
    if (tag === 'sc-for') {
      var list = fill(node.getAttribute('list') || '', scope), as = node.getAttribute('as') || 'item';
      if (list && list.length) {
        for (var i = 0; i < list.length; i++) {
          var sc = Object.create(scope); sc[as] = list[i]; sc[as + 'Index'] = i;
          kids(node, sc, out);
        }
      }
      return;
    }
    var el = node.cloneNode(false), attrs = node.attributes;
    for (var a = attrs.length - 1; a >= 0; a--) {
      var at = attrs[a], n = at.name, v = at.value;
      if (n.indexOf('hint-placeholder') === 0) { el.removeAttribute(n); continue; }
      if (n.slice(0, 6) === 'kt-on-' && v.indexOf('{{') >= 0) {
        el.removeAttribute(n);
        var fn = fill(v, scope);
        if (typeof fn === 'function') { var ev = n.slice(6).toLowerCase(); (el.__h || (el.__h = {}))[ev] = fn; el['on' + ev] = handler; }
        continue;
      }
      if (v.indexOf('{{') >= 0) {
        var val = fill(v, scope);
        if (val === false || val == null) el.removeAttribute(n);
        else if (val === true) el.setAttribute(n, n.indexOf('aria-') === 0 ? 'true' : '');
        else el.setAttribute(n, String(val));
      }
    }
    var content = node.localName === 'template' ? node.content : node;
    var sub = [];
    kids(content, scope, sub);
    for (var k = 0; k < sub.length; k++) el.appendChild(sub[k]);
    out.push(el);
  }
  function kids(node, scope, out) { for (var c = node.firstChild; c; c = c.nextSibling) build(c, scope, out); }
  function truthy(v) { return Array.isArray(v) ? v.length > 0 : !!v; }

  /* ---------- 바뀐 곳만 고치기 ---------- */
  function handler(e) {
    var f = this.__h && this.__h[e.type]; if (!f) return;
    var r = f.call(this, e);
    if (pending) { pending = false; draw(); }   // React 처럼 누르거나 입력한 직후 바로 다시 그려요 (다음 입력이 새 값을 보게)
    return r;
  }
  var EVENTS = ['click', 'input', 'change', 'submit', 'keydown', 'pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'load', 'error', 'scroll', 'focus', 'blur'];
  function syncHandlers(o, n) {
    var nh = n.__h || null, oh = o.__h || null;
    if (!nh && !oh) return;
    o.__h = nh;
    for (var i = 0; i < EVENTS.length; i++) {
      var ev = EVENTS[i], want = !!(nh && nh[ev]);
      if (want && o['on' + ev] !== handler) o['on' + ev] = handler;
      else if (!want && o['on' + ev] === handler) o['on' + ev] = null;
    }
  }
  function syncAttrs(o, n) {
    var na = n.attributes, oa = o.attributes, i;
    for (i = oa.length - 1; i >= 0; i--) { var nm = oa[i].name; if (!n.hasAttribute(nm) && !(o.__koA && nm in o.__koA)) o.removeAttribute(nm); }
    for (i = 0; i < na.length; i++) {
      var a = na[i];
      if (o.__koA && o.__koA[a.name] === a.value) continue; // 영어로 바꿔 둔 글은 그대로
      if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value);
    }
    if ((o.tagName === 'INPUT' || o.tagName === 'TEXTAREA' || o.tagName === 'SELECT') && n.hasAttribute('value')) {
      var nv = n.getAttribute('value');
      if (o.value !== nv) o.value = nv;
    }
    if (o.tagName === 'INPUT' && (o.type === 'checkbox' || o.type === 'radio')) o.checked = n.hasAttribute('checked');
  }
  function same(o, n) { return o.nodeType === n.nodeType && (o.nodeType !== 1 || (o.namespaceURI === n.namespaceURI && o.localName === n.localName)); }
  function morph(parent, list) {
    var i = 0, o = parent.firstChild;
    for (; i < list.length; i++) {
      var n = list[i];
      if (!o) { parent.appendChild(n); continue; }
      if (!same(o, n)) { parent.replaceChild(n, o); o = n.nextSibling; continue; }
      if (o.nodeType === 3) {
        var nv = n.nodeValue;
        if (o.nodeValue !== nv && !(o.__ko === nv)) o.nodeValue = nv;
      } else if (o.nodeType === 1) {
        syncAttrs(o, n); syncHandlers(o, n);
        var kidsN = []; for (var c = n.firstChild; c; c = c.nextSibling) kidsN.push(c);
        morph(o, kidsN);
      }
      o = o.nextSibling;
    }
    while (o) { var nx = o.nextSibling; parent.removeChild(o); o = nx; }
  }

  /* ---------- 그리기 ---------- */
  function schedule(c) {
    if (c !== current || pending) return;
    pending = true;
    (window.requestAnimationFrame || setTimeout)(function () { if (!pending) return; pending = false; draw(); });
  }
  function draw() {
    if (!current) return;
    var vals;
    try { vals = current.renderVals() || {}; } catch (e) { console.error('[K-TAROT] 화면 그리기 오류 ' + currentName, e); return; }
    var out = [];
    kids(compile(currentName, defs[currentName].tpl), vals, out);
    morph(screenEl, out);
  }

  /* ---------- 화면 불러오기 ---------- */
  var loading = {};
  function load(name) {
    if (defs[name]) return Promise.resolve();
    if (loading[name]) return loading[name];
    return (loading[name] = new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = 'screens/' + name + '.js?v=' + ((window.KT_APP && window.KT_APP.v) || '1');
      s.onload = function () { defs[name] ? ok() : no(new Error('화면이 없어요: ' + name)); };
      s.onerror = function () { delete loading[name]; no(new Error('불러오지 못했어요: ' + name)); };
      document.head.appendChild(s);
    }));
  }
  var wanted = '';
  // 운영 조율판(Admin)은 관리자 페이지(/app/admin) 안에 끼워 열 때만 보여요. 저장 권한은 서버(kt_is_admin)가 따로 확인해요.
  // 운영자가 조율판에서 끈 화면 (kt.cfg.off, js/cfg.js 가 서버에서 받아요). 조율판 안에서는 다 보여요
  // 조율판 설정을 아직 못 받았을 때(첫 방문·서버 끊김)도 서버가 필요한 화면은 닫아 둬요 (12/18 운영자 배포 계획 2·3차)
  var DEFAULT_OFF = ['App6_Map', 'App9_Crew', 'App12_Concert', 'App25_Alerts', 'App27_Gift', 'App28_Community', 'App31_Goods', 'App37_Maum'];
  function isOff(name) { if (inAdmin()) return false; try { var c = JSON.parse(localStorage.getItem('kt.cfg') || '{}') || {}; return (Array.isArray(c.off) ? c.off : DEFAULT_OFF).indexOf(name) >= 0; } catch (e) { return DEFAULT_OFF.indexOf(name) >= 0; } }
  function inAdmin() { try { return window.top !== window && /^\/app\/admin/.test(window.top.location.pathname); } catch (e) { return false; } }
  function mount(name) {
    wanted = name;
    if (name === 'App29_Gosa' || name === 'App29_GosaAdmin' || name === 'App29_Admin') {   // 개업고사는 따로 된 화면이에요 (gosa/). 로그인 마무리를 기다렸다가 넘어가요
      var c = window.KTAuth && KTAuth.client;
      (c ? c.auth.getSession() : Promise.resolve()).then(null, function () {}).then(function () { setTimeout(function () { location.replace(name === 'App29_Admin' ? 'admin/' : name === 'App29_GosaAdmin' ? 'gosa/admin.html' : 'gosa/'); }, 300); });
      return;
    }
    if (BUILT.indexOf(name) < 0 || (name === 'Admin' ? !inAdmin() : isOff(name))) { soon(name); return; }
    load(name).then(function () {
      if (wanted !== name) return;   // 그사이 다른 화면으로 넘어갔어요
      var d = defs[name];
      if (!d.cls) {
        var C = d.make(DCLogic);
        (patches[name] || []).forEach(function (p) { C = p(C) || C; });
        d.cls = C;
      }
      unmount();
      currentName = name;
      styleEl.textContent = d.css || '';
      screenEl.textContent = '';
      screenEl.scrollTop = 0;
      document.documentElement.setAttribute('data-screen', name);
      fit();
      try { current = new d.cls({}); } catch (e) { console.error('[K-TAROT] 화면 시작 오류 ' + name, e); return; }
      draw();
      try { current.componentDidMount && current.componentDidMount(); } catch (e) { console.error(e); }
      window.dispatchEvent(new CustomEvent('kt:screen', { detail: name }));
    }).catch(function (e) { console.error(e); if (wanted === name) soon(name, true); });
  }
  function unmount() {
    if (!current) return;
    try { current.componentWillUnmount && current.componentWillUnmount(); } catch (e) {}
    try { globalThis.__ktRegs && globalThis.__ktRegs.delete(current); } catch (e) {}
    current = null;
  }

  /* ---------- 아직 열지 않은 화면 ---------- */
  function soon(name, failed) {
    unmount();
    currentName = '';
    styleEl.textContent = '';
    document.documentElement.setAttribute('data-screen', 'soon');
    var en = document.documentElement.lang === 'en';
    try { en = localStorage.getItem('kt.lang') === 'en' || en; } catch (_) {}
    screenEl.innerHTML =
      '<div class="kt-soon"><p class="kt-soon-eye">K-TAROT BETA</p>' +
      '<h1>' + (failed ? '화면을 불러오지 못했어요' : '곧 열려요') + '</h1>' +
      '<p>' + (failed ? '인터넷 연결을 확인하고 다시 시도해 주세요.' : '이 문은 베타 기간 중에 차례로 열려요.<br>먼저 열린 곳부터 둘러봐 주세요.') + '</p>' +
      '<a class="kt-soon-btn" href="App3_Home.dc.html">홈으로</a>' +
      '<button type="button" class="kt-soon-back">뒤로</button></div>';
    var heading = screenEl.querySelector('h1');
    if (en) {
      heading.textContent = failed ? 'Could not load this screen' : 'Coming soon';
      screenEl.querySelector('h1 + p').textContent = failed ? 'Check your connection and try again.' : 'More screens will open during the beta.';
      screenEl.querySelector('a').textContent = 'Home';
      screenEl.querySelector('button').textContent = 'Back';
    }
    heading.tabIndex = -1;
    heading.focus();
    screenEl.querySelector('.kt-soon-back').addEventListener('click', function () { history.back(); });
  }

  /* ---------- 화면 전환 ---------- */
  function routeName() {
    var h = (location.hash || '').replace(/^#\/?/, '').split(/[?&#]/)[0];
    return /^App\w+$/.test(h) || h === 'Admin' ? h : '';
  }
  function go(name, replace) {
    var url = '#/' + name;
    if (location.hash === url) { mount(name); return; }
    if (replace) { history.replaceState(null, '', url); mount(name); } else location.hash = url;
  }
  function onRoute() { var n = routeName() || (window.KT_APP && window.KT_APP.home && window.KT_APP.home()) || HOME; mount(n); }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/^#[A-Za-z][\w-]*$/.test(href)) {   // 화면 안 이동(#codex 등): 주소창 화면 이름은 그대로 두고 그 자리로 스크롤
      var t = document.getElementById(href.slice(1));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      return;
    }
    var m = /^(?:\.\/)?(App\w+)\.dc\.html(#.*)?$/.exec(href);
    if (!m) return;
    e.preventDefault();
    go(m[1]);
  });

  var FULL = ['App39_WorldCodex'];   // 넓은 웹 페이지로 만든 화면
  /* ---------- 화면 크기 맞추기 (390×844 디자인을 화면에 꽉 차게) ---------- */
  function fit() {
    var vw = window.innerWidth, vh = window.innerHeight;
    if (currentName === 'Admin' || FULL.indexOf(currentName) >= 0) {   // 운영 조율판·세계관 도감은 화면 크기 그대로 (줄이지 않음)
      stage.style.width = vw + 'px'; stage.style.height = vh + 'px'; stage.style.transform = 'none'; stage.style.left = stage.style.top = '0px';
      document.documentElement.style.setProperty('--kt-scale', 1);
      return;
    }
    stage.style.width = stage.style.height = '';
    var s = Math.min(vw / W, vh / H);
    if (vw <= 500) s = Math.min(vw / W, vh / H); // 휴대폰
    stage.style.transform = 'scale(' + s + ')';
    stage.style.left = Math.round((vw - W * s) / 2) + 'px';
    stage.style.top = Math.max(0, Math.round((vh - H * s) / 2)) + 'px';
    document.documentElement.style.setProperty('--kt-scale', s);
  }

  /* ---------- 공개 ---------- */
  window.DC = {
    define: function (name, def) { defs[name] = def; },
    patch: function (name, fn) { (patches[name] || (patches[name] = [])).push(fn); },
    go: go,
    redraw: function () { if (current) schedule(current); },
    refreshAvailability: function () {
      if (wanted && BUILT.indexOf(wanted) >= 0 && wanted !== 'Admin' &&
          (isOff(wanted) || !currentName)) mount(wanted);
      else if (current) schedule(current);
    },
    current: function () { return currentName; },
    component: function () { return current; },
    start: function () {
      stage = document.getElementById('kt-stage');
      screenEl = document.getElementById('kt-screen');
      styleEl = document.getElementById('kt-screen-css');
      fit();
      window.addEventListener('resize', fit);
      window.addEventListener('hashchange', onRoute);
      onRoute();
    }
  };
})();
