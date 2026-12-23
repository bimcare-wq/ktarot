/* 앱 화면들이 같이 쓰는 코드 (디자인 시안에서 옮김). tools/build_app.py 가 만들어요. */
/* _ktSync */
(globalThis.__ktSyncOn ? 0 : (globalThis.__ktSyncOn = 1, (function () { try {
    const R = globalThis.__ktRegs = new Set(); let last = null;
    const read = function () { try { return (localStorage.getItem('kt.p') || '') + '|' + (localStorage.getItem('kt.cfg') || ''); } catch (e) { return ''; } };
    globalThis.__ktReg = function (c) { R.add(c); if (last === null) last = read(); };
    const fire = function () { const now = read(); if (last === null || now === last) { last = now; return; } last = now; let ck = null; try { ck = globalThis.KTP ? globalThis.KTP().cookies : null; } catch (e) {} R.forEach(function (c) { try { const up = { __kts: Date.now() }; if (c.state && typeof c.state.cookies === 'number' && typeof ck === 'number') up.cookies = ck; c.setState(up); } catch (e) { R.delete(c); } }); };
    globalThis.__ktSync = fire;
    window.addEventListener('storage', function (e) { if (!e.key || e.key === 'kt.p' || e.key === 'kt.cfg') fire(); });
    window.addEventListener('focus', fire); document.addEventListener('visibilitychange', fire);
    document.addEventListener('pointerdown', function () { setTimeout(fire, 0); }, true);
    window.addEventListener('kt:p', function () { setTimeout(fire, 0); });
    setInterval(fire, 1200);
  } catch (e) {} })(), 0));
/* _ktTap */
(globalThis.__ktTapOn ? 0 : (globalThis.__ktTapOn = 1, (function () { try {
    const ctx = function () { try { if (localStorage.getItem('kt.mute') === '1') return null; } catch (e) {} const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; const A = globalThis.__ktTapAC || (globalThis.__ktTapAC = new C()); if (A.state === 'suspended') A.resume(); return A; };
    const tone = function (A, f, t, d, v, type, f2) { const o = A.createOscillator(), g = A.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + d + .05); };
    const noise = function (A, t, d, v, type, f, f2, q) { const len = Math.max(1, Math.floor(A.sampleRate * d)), b = A.createBuffer(1, len, A.sampleRate), x = b.getChannelData(0); for (let i = 0; i < len; i++) x[i] = Math.random() * 2 - 1; const s = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(); s.buffer = b; fl.type = type || 'bandpass'; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d); fl.Q.value = q || 1; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(fl); fl.connect(g); g.connect(A.destination); s.start(t); s.stop(t + d + .02); };
    const S = {
      tap: function (A, t) { tone(A, 668, t, .45, .08, 'triangle', 659); tone(A, 1318, t, .3, .03); },
      nav: function (A, t) { noise(A, t, .06, .12, 'bandpass', 1800, 0, 1.2); tone(A, 520, t, .12, .05, 'sine', 420); },
      paper: function (A, t) { noise(A, t, .22, .16, 'bandpass', 900, 3200, .9); },
      union: function (A, t) { noise(A, t, .09, .35, 'highpass', 2500, 0, .7); tone(A, 140, t, .5, .22, 'sine', 70); tone(A, 1975, t + .02, .35, .05, 'triangle'); noise(A, t + .1, .12, .18, 'highpass', 3500, 0, .7); },
      reart: function (A, t) { noise(A, t, .3, .22, 'bandpass', 600, 4200, 1.4); tone(A, 1567, t + .18, .7, .07); tone(A, 2349, t + .24, .6, .04); },
      box: function (A, t) { [0, .1].forEach(function (d) { tone(A, 210, t + d, .12, .2, 'triangle', 160); noise(A, t + d, .05, .12, 'bandpass', 1200, 0, 3); }); noise(A, t + .2, .18, .08, 'bandpass', 2600, 0, 4); },
      coin: function (A, t) { tone(A, 1318, t, .25, .1, 'square'); tone(A, 1760, t + .08, .5, .08, 'square'); },
      sansa: function (A, t) { [0, .16].forEach(function (d) { tone(A, 520, t + d, .14, .25, 'sine', 470); noise(A, t + d, .03, .12, 'bandpass', 900, 0, 2); }); tone(A, 2093, t + .3, 1.2, .05); tone(A, 2637, t + .34, 1.1, .03); },
      wish: function (A, t) { [784, 880, 1047, 1175, 1318].forEach(function (f, i) { tone(A, f, t + i * .06, .6, .06, 'triangle'); }); },
      treasure: function (A, t) { [1047, 1318, 1568, 2093].forEach(function (f, i) { tone(A, f, t + i * .05, .4, .06, 'triangle'); }); noise(A, t, .3, .04, 'highpass', 6000, 0, .7); },
      gong: function (A, t) { tone(A, 196, t, 1.2, .16, 'sine', 188); tone(A, 392, t, .9, .06, 'sine', 380); tone(A, 589, t, .6, .03); }
    };
    const MAP = { App4_Union: 'union', App5_ReArt: 'reart', App16_MaskBox: 'box', App26_WishBox: 'box', App23_Charge: 'coin', App13_Sansa: 'sansa', App22_SansaQuest: 'sansa', App14_Wish: 'wish', App6_Map: 'treasure', App32_FindNumber: 'treasure', App10_Hidden: 'treasure', App11_Immersive: 'treasure', App12_Concert: 'treasure', App29_Gosa: 'treasure', App17_Unknown: 'treasure', App3_Home: 'gong', App2_Destiny: 'gong', App19_Login: 'gong', App24_Onboarding: 'gong' };
    globalThis.KT_SCENE = function (kind) { const A = ctx(); if (!A) return; try { (S[kind] || S.tap)(A, A.currentTime + .005); globalThis.__ktLast = Date.now(); } catch (e) {} };
    const linkKind = function (el) { const h = el.getAttribute('href') || ''; const m = h.match(/(App[0-9A-Za-z_]+)\.dc\.html/); if (!m) return ''; if (el.closest('nav[aria-label="하단 메뉴"]')) return 'nav'; return MAP[m[1]] || 'paper'; };
    const early = function (e) { const el = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!el || el.hasAttribute('data-nosnd')) return; const k = linkKind(el); if (!k) return; if (el.__ktAt && Date.now() - el.__ktAt < 600) return; el.__ktAt = Date.now(); globalThis.KT_SCENE(k); try { localStorage.setItem('kt.arr', JSON.stringify({ k: k, t: Date.now() })); } catch (x) {} };
    document.addEventListener('pointerdown', early, true); document.addEventListener('touchstart', early, { passive: true, capture: true });
    document.addEventListener('click', function (e) { const el = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (el && linkKind(el) && !el.hasAttribute('data-nosnd') && !(el.__ktAt && Date.now() - el.__ktAt < 800)) early(e); }, true);
    document.addEventListener('click', function (e) { const el = e.target && e.target.closest ? e.target.closest('a,button,[role=button],[onclick],label,input[type=checkbox],input[type=radio]') : null; if (!el || el.hasAttribute('data-nosnd') || el.disabled) return; const t0 = Date.now();
      if (el.tagName === 'A' && linkKind(el)) return;
      if ((globalThis.__ktLast || 0) >= t0 - 30) return;
      globalThis.KT_SCENE('tap'); }, false);
    try { const ar = JSON.parse(localStorage.getItem('kt.arr') || 'null'); if (ar && Date.now() - ar.t < 2500 && ar.k !== 'nav') { localStorage.removeItem('kt.arr'); setTimeout(function () { globalThis.KT_SCENE(ar.k); }, 60); } } catch (x) {}
  } catch (e) {} })(), 0));
