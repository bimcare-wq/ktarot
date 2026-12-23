/* 마음당 개업고사 · 연등 달기 (2027-01-01 정식 오픈 행사)
 * 서버: supabase/app_v5.sql (kt_gosa_state / kt_gosa_add / kt_gosa_mine)
 * 열리기 전에는 '미리 보기'만 돼요 (저장 안 함). 주소 끝에 ?preview=1 이면 예시 하늘을 보여 줘요. */
(function () {
  'use strict';
  var CFG = window.KT_CONFIG || {}, G = CFG.gosa || {};
  var $ = function (id) { return document.getElementById(id); };
  function lang() {
    try { var l = localStorage.getItem('kt.lang'); if (l === 'ko' || l === 'en') return l; } catch (e) {}
    var LS = [].concat(navigator.languages || [], navigator.language || []);
    return !LS.length || /^ko/i.test(LS[0]) ? 'ko' : 'en';
  }
  var EN = lang() === 'en';
  var L = function (ko, en) { return EN ? en : ko; };
  var T = [
    { k: 'm', nm: '마음만', en: 'Heart', pr: '무료', usd: 0, amt: 0, s: .7 },
    { k: '1', nm: '소원연등', en: 'Wish', pr: '1,000원', usd: 1, amt: 1000, s: .85 },
    { k: '3', nm: '복연등', en: 'Blessing', pr: '3,000원', usd: 3, amt: 3000, s: 1 },
    { k: '5', nm: '연꽃연등', en: 'Lotus', pr: '5,000원', usd: 5, amt: 5000, s: 1.15 },
    { k: '10', nm: '큰연등', en: 'Grand', pr: '10,000원', usd: 10, amt: 10000, s: 1.35 }
  ];
  var tName = function (t) { return EN ? t.en : t.nm; };
  var TK = {}; T.forEach(function (t, i) { TK[t.k] = i; });
  var img = function (k) { return 'l' + k + '.webp'; };
  var PREVIEW = /[?&]preview=1/.test(location.search);
  var HAS = { bank: !!(G.bank && G.account), paypal: !!G.paypal };
  var PAID = HAS.bank || HAS.paypal;
  var pay = (EN && HAS.paypal) || !HAS.bank ? 'paypal' : 'bank';
  var price = function (t, how) { return !t.amt ? L('무료', 'Free') : (how || pay) === 'paypal' ? '$' + t.usd : (EN ? '₩' + t.amt.toLocaleString('en-US') : t.pr); };
  var ppLink = function (usd) { return G.paypal.replace(/\/+$/, '') + '/' + usd + 'USD'; };
  // 정적 글자 바꾸기 (data-en)
  function applyLang() {
    document.documentElement.lang = EN ? 'en' : 'ko';
    document.querySelectorAll('[data-en]').forEach(function (e) { if (e.dataset.ko == null) e.dataset.ko = e.innerHTML; e.innerHTML = EN ? e.dataset.en : e.dataset.ko; });
    document.querySelectorAll('[data-en-ph]').forEach(function (e) { if (e.dataset.koPh == null) e.dataset.koPh = e.placeholder; e.placeholder = EN ? e.dataset.enPh : e.dataset.koPh; });
    var lb = document.getElementById('langBtn'); if (lb) { lb.textContent = EN ? '한국어' : 'EN'; lb.setAttribute('aria-label', EN ? '한국어로 보기' : 'View in English'); }
  }
  applyLang();
  var stage = $('stage'), world = $('world'), sky = $('sky'), ov = $('ov');
  var fit = function () { stage.style.setProperty('--w', stage.clientWidth + 'px'); };
  fit(); window.addEventListener('resize', fit);

  var state = { open: false, openAt: G.openAt ? new Date(G.openAt + 'T00:00:00+09:00') : new Date('2027-01-01T00:00:00+09:00'), count: 0, tiers: [], names: [] };
  var user = null, mine = [], tier = PAID ? 4 : 0, running = false;

  function toast(m) { var t = $('toast'); t.textContent = m; t.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(function () { t.className = ''; }, 3000); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  $('contact').textContent = CFG.contactEmail || '';

  /* ───── 서버 ───── */
  var sb = null;
  try {
    if (window.supabase && CFG.supabaseUrl && CFG.supabaseAnonKey)
      sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
        auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'kt.auth' }
      });
  } catch (e) { console.error(e); }
  function rpc(fn, args) {
    if (!sb) return Promise.reject(new Error('no server'));
    return sb.rpc(fn, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; });
  }

  /* ───── 하늘: 별 · 구름 · 떠오르는 연등 ───── */
  var seed = 5; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  (function () {
    var f = document.createDocumentFragment(), i, d;
    for (i = 0; i < 70; i++) { d = el('div', 'tw'); d.style.cssText = 'left:' + rnd() * 100 + '%;top:' + rnd() * 100 + '%;opacity:' + (.3 + rnd() * .6); f.appendChild(d); }
    for (i = 0; i < 7; i++) { d = el('div', 'cloud'); d.style.cssText = 'left:' + (rnd() * 90 - 5) + '%;top:' + (10 + rnd() * 85) + '%;width:' + (3 + rnd() * 5) + 'em'; f.appendChild(d); }
    sky.appendChild(f);
  })();
  var floaters = [];
  function paintFloaters(list) {   // list: 연등 종류 배열 (최대 46개 그려요)
    floaters.forEach(function (x) { x.remove(); }); floaters = [];
    list.slice(0, 46).forEach(function (k) {
      var t = T[TK[k] || 0], far = rnd(), d = el('div', 'fl');
      d.style.cssText = 'left:' + rnd() * 100 + '%;top:' + (8 + rnd() * 100) + '%;width:' + ((1.2 + far * 1.6) * t.s) + 'em;opacity:' + (.45 + far * .55) +
        ';filter:' + (far < .35 ? 'blur(1px)' : 'none') + ';animation-duration:' + (30 + rnd() * 30) + 's;animation-delay:' + (-rnd() * 40) + 's';
      var im = el('img'); im.src = img(t.k); im.alt = ''; d.appendChild(im); sky.appendChild(d); floaters.push(d);
    });
  }

  /* ───── K-TAROT 연등 글자 ───── */
  var F = { K: ['X..X', 'X.X.', 'XX..', 'XX..', 'X.X.', 'X..X'], '-': ['...', '...', 'XXX', '...', '...', '...'], T: ['XXX', '.X.', '.X.', '.X.', '.X.', '.X.'],
    A: ['.XX.', 'X..X', 'X..X', 'XXXX', 'X..X', 'X..X'], R: ['XXX.', 'X..X', 'XXX.', 'X.X.', 'X..X', 'X..X'], O: ['.XX.', 'X..X', 'X..X', 'X..X', 'X..X', '.XX.'] };
  var WORD = 'K-TAROT', cols = -1; WORD.split('').forEach(function (c) { cols += F[c][0].length + 1; });
  var LX = 2.5, RX = 97.5, CW = (RX - LX) / cols, CH = CW * 9 / 16 * 1.55, TOPY = 16;
  var slots = [], cx = 0;
  WORD.split('').forEach(function (c) {
    F[c].forEach(function (row, r) { row.split('').forEach(function (v, i) { if (v === 'X') slots.push([LX + (cx + i + .5) * CW, TOPY + r * CH]); }); });
    cx += F[c][0].length + 1;
  });
  // 왼쪽 K부터 오른쪽 T까지 켜지는 순서
  var order = slots.map(function (s, i) { return i; }).sort(function (a, b) { return slots[a][0] - slots[b][0] || slots[a][1] - slots[b][1]; });
  var hints = slots.map(function (s) { var d = el('div', 'slot'); d.style.left = s[0] + '%'; d.style.top = s[1] + '%'; ov.appendChild(d); return d; });
  var lamps = slots.map(function (s) { var d = el('div', 'dot'); d.style.left = s[0] + '%'; d.style.top = s[1] + '%'; var im = el('img'); im.alt = ''; d.appendChild(im); ov.appendChild(d); return d; });
  function setLamp(pos, k) { var d = lamps[order[pos]], t = T[TK[k] || 0]; d.firstChild.src = img(t.k); d.style.width = (CW * t.s * 1.05) + '%'; return d; }
  var previewTiers = null;
  function letterTiers(extra) {
    if (!state.open && !state.tiers.length) {   // 열리기 전 미리 보기: 예시로 글자를 채워 보여 줘요 (저장 안 함)
      if (!previewTiers) { previewTiers = []; var mix = ['m', '1', '1', '3', '3', '5', '10']; for (var i = 0; i < slots.length; i++) previewTiers.push(mix[Math.floor(rnd() * mix.length)]); }
      return previewTiers;
    }
    var a = state.tiers.slice(0, slots.length); if (extra && a.length < slots.length) a.push(extra); return a; }
  function hideLetters() { lamps.concat(hints).forEach(function (d) { d.getAnimations().forEach(function (a) { a.cancel(); }); d.style.opacity = 0; }); }
  function showLetters(list, ms) {
    hints.forEach(function (d, i) { d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: i * 4, fill: 'forwards' }); });
    list.forEach(function (k, p) { setLamp(p, k).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: (ms || 0) + p * 12, fill: 'forwards' }); });
  }

  /* ───── 주춧돌 이름 ───── */
  function paintNames(meName, inList) {   // inList: 방금 켜져서 이미 명단 맨 앞에 있음 (두 번 안 쓰게)
    var box = $('names'); box.textContent = '';
    var list = state.names.slice(inList ? 1 : 0, 18);
    if (meName) box.appendChild(el('b', 'me', meName));
    list.forEach(function (x) { box.appendChild(el('b', +x.t >= 5 ? 'big' : '', x.n)); });
    var total = state.count + (meName && !inList ? 1 : 0);
    var rest = total - list.length - (meName ? 1 : 0);
    $('more').textContent = total ? (rest > 0 ? L('외 ' + rest + '명 · ', '+' + rest + ' more · ') : '') + L('모두 보기 ›', 'See all ›') : L('첫 이름을 새겨 주세요', 'Carve the first name');
  }
  $('stone').addEventListener('click', function () {
    var a = $('allNames'); a.textContent = '';
    if (!state.names.length) a.appendChild(el('p', '', L('아직 새겨진 이름이 없어요.', 'No names yet.')));
    state.names.forEach(function (x) { a.appendChild(el('span', +x.t >= 5 ? 'big' : '', x.n)); });
    if (state.count > state.names.length) a.appendChild(el('span', '', L('… 외 ' + (state.count - state.names.length) + '명', '… and ' + (state.count - state.names.length) + ' more')));
    $('modal').hidden = false; $('mClose').focus();
  });
  $('mClose').addEventListener('click', function () { $('modal').hidden = true; });
  $('modal').addEventListener('click', function (e) { if (e.target === $('modal')) $('modal').hidden = true; });

  /* ───── 소리 (kt.mute 따라요) ───── */
  var AC = null;
  function muted() { try { return localStorage.getItem('kt.mute') === '1'; } catch (e) { return false; } }
  function paintMute() { $('muteBtn').classList.toggle('off', muted()); $('muteBtn').setAttribute('aria-label', muted() ? L('소리 켜기', 'Sound on') : L('소리 끄기', 'Sound off')); }
  $('muteBtn').addEventListener('click', function () { try { localStorage.setItem('kt.mute', muted() ? '0' : '1'); } catch (e) {} paintMute(); });
  paintMute();
  function bell(f, d, v) {
    if (muted()) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(v || .06, t); g.gain.exponentialRampToValueAtTime(.0001, t + (d || 1)); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + (d || 1));
    } catch (e) {}
  }
  function sparkle() { [1568, 2093, 2637, 3136].forEach(function (f, i) { setTimeout(function () { bell(f, .6, .03); }, i * 90); }); }

  /* ───── 의식 장면 ───── */
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var fade = function (e, to, ms) { return e.animate([{ opacity: getComputedStyle(e).opacity }, { opacity: to }], { duration: ms || 600, fill: 'forwards' }).finished; };
  function typeInto(e, text) {
    e.textContent = ''; var chars = Array.from(text), i = 0;
    return new Promise(function (ok) { (function step() { if (i >= chars.length) return ok(); e.textContent += chars[i]; setTimeout(step, chars[i++] === '\n' ? 220 : 70); })(); });
  }
  // The art is completed locally. Never add decorative lamps to the server tally.
  var realLamps = 0, justLit = false;
  function finaleTiers(k) {
    var lit = letterTiers(k).slice(0, slots.length); realLamps = lit.length;
    var fill = ['10', '3', '5', '10', '1', '3'];
    while (lit.length < slots.length) lit.push(fill[lit.length % fill.length]);
    return lit;
  }

  var lastWish, card, revision = 0, file, url;
  var IN_APP = /KAKAOTALK|Instagram|FBAN|FBAV|NAVER|Line\//i.test(navigator.userAgent);
  var KAKAO = /KAKAOTALK/i.test(navigator.userAgent), ext = $('wishExt');
  var dlg = $('wishDialog'), canvas = $('wishCanvas'), pic = $('wishPic'), send = $('wishSend'), save = $('wishSave');
  var art = {};
  function imageFor(src) {
    if (!art[src]) art[src] = new Promise(function (resolve, reject) {
      var im = new Image();
      im.onload = function () { resolve(im); };
      im.onerror = function () { delete art[src]; reject(new Error('image')); };
      im.src = src;
    });
    return art[src];
  }
  // 소원 카드 1080×1350: 하늘·K-TAROT·내 연등과 편지·소원·이름만 (건물·상은 뺌, 운영자 의견 12/16)
  var CW_ = 1080, CH_ = 1350;
  function drawCard(bg, lantern, gold, name, wish) {
    var c = canvas.getContext('2d');
    c.fillStyle = '#120C4B'; c.fillRect(0, 0, CW_, CH_);
    c.drawImage(bg, 0, 0, bg.width, bg.height * 760 / 1672, 0, 0, CW_, CW_ * (bg.height * 760 / 1672) / bg.width);
    var glow = c.createRadialGradient(540, 1350, 40, 540, 1350, 760);   // 아래쪽 은은한 등불 빛
    glow.addColorStop(0, '#FFB54D33'); glow.addColorStop(1, '#FFB54D00'); c.fillStyle = glow; c.fillRect(0, 0, CW_, CH_);
    for (var i = 0; i < 46; i++) { var sx = (i * 197) % 1060 + 10, sy = 880 + (i * 131) % 440; c.fillStyle = 'rgba(255,240,200,' + (.15 + (i % 5) * .08) + ')'; c.fillRect(sx, sy, i % 7 ? 3 : 5, i % 7 ? 3 : 5); }
    c.save();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    function line(s, y, size, color, max) {
      c.font = 'bold ' + size + 'px ChosunCentennial, serif';
      c.fillStyle = color;
      c.fillText(s, 540, y, max || 940);
    }
    line('2027   ·   01   ·   01', 120, 32, '#fce49d');
    c.shadowColor = '#ffaf37'; c.shadowBlur = 14;
    slots.forEach(function (s) {
      var x = 70 + s[0] * 9.4, y = 247 + (s[1] - TOPY) / CH * 41;
      c.drawImage(gold, x - 13, y - 20, 26, 40);
    });
    // 내 연등 + 편지(태극 봉인)
    c.shadowBlur = 50;
    var lh = 290, lw = lh * lantern.width / lantern.height, ly = 500;
    c.strokeStyle = '#d8b06a'; c.lineWidth = 3; c.beginPath(); c.moveTo(540, 440); c.lineTo(540, ly + 10); c.stroke();
    c.drawImage(lantern, 540 - lw / 2, ly, lw, lh);
    c.shadowBlur = 18; c.shadowColor = '#00000088';
    var ex = 470, ey = ly + lh + 6, ew = 140, eh = 92;
    c.strokeStyle = '#c9a25c'; c.lineWidth = 2; c.beginPath(); c.moveTo(540, ly + lh - 14); c.lineTo(540, ey); c.stroke();
    c.fillStyle = '#F6E7C6'; c.fillRect(ex, ey, ew, eh);
    c.shadowBlur = 0;
    c.strokeStyle = '#B8935A'; c.lineWidth = 2; c.strokeRect(ex, ey, ew, eh);
    c.beginPath(); c.moveTo(ex, ey); c.lineTo(540, ey + eh * .55); c.lineTo(ex + ew, ey); c.stroke();
    var tr = 17, tx = 540, ty = ey + eh * .55;   // 태극
    c.fillStyle = '#0047A0'; c.beginPath(); c.arc(tx, ty, tr, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#CD2E3A'; c.beginPath(); c.arc(tx, ty, tr, Math.PI, 0); c.fill();
    c.beginPath(); c.arc(tx - tr / 2, ty, tr / 2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#0047A0'; c.beginPath(); c.arc(tx + tr / 2, ty, tr / 2, 0, Math.PI * 2); c.fill();
    // 소원: 띄어쓰기 단위로 줄바꿈, 두 줄까지 크게
    var lines = [], size = 66, content = wish || L('그 소원이 하늘에 닿기를', 'May your wish reach the sky');
    do {
      lines = []; c.font = 'bold ' + size + 'px ChosunCentennial, serif';
      content.split(/\r?\n/).forEach(function (part) {
        var s = '';
        part.trim().split(/(\s+)/).forEach(function (w) {
          if (!w || (!s && /^\s+$/.test(w))) return;
          if (c.measureText(s + w).width <= 920) { s += w; return; }
          if (s.trim()) lines.push(s.trim());
          s = '';
          if (/^\s+$/.test(w)) return;
          Array.from(w).forEach(function (ch) {
            if (s && c.measureText(s + ch).width > 920) { lines.push(s); s = ''; }
            s += ch;
          });
        });
        if (s.trim()) lines.push(s.trim());
      });
      if (lines.length <= 2) break;
      size -= 3;
    } while (size > 34);
    if (lines.length > 3) lines = lines.slice(0, 3);
    c.shadowColor = '#000000aa'; c.shadowBlur = 10;
    var wy = 1040, gap = size * 1.3;
    lines.forEach(function (s, i) { line(s, wy + (i - (lines.length - 1) / 2) * gap, size, '#FFF0C7', 960); });
    if (name) line('—  ' + name + '  —', wy + (lines.length / 2) * gap + 62, 44, '#FFD98A');
    c.shadowBlur = 0;
    line(L('마음당 개업고사  ·  K-TAROT', 'Maeumdang Opening Rite  ·  K-TAROT'), 1296, 26, '#E8C77Aaa');
    c.restore();
  }
  function clearExport() {
    revision++; file = null;
    url = null; save.hidden = true; save.removeAttribute('href'); pic.hidden = true; pic.removeAttribute('src'); canvas.hidden = false; ext.hidden = true;
    send.hidden = true; send.disabled = true;
    canvas.getContext('2d').clearRect(0,0,CW_,CH_);
  }
  async function renderCard() {
    clearExport();
    var token = revision, item = card, sharing = item.sharing;
    var name = !sharing || $('wishName').checked ? item.name : '';
    var wish = !sharing || $('wishText').checked ? item.wish : '';
    $('wishNotice').textContent = L('그림을 준비하고 있어요.', 'Preparing image…');
    try {
      var images = await Promise.all([imageFor('bg.webp'), imageFor(img(item.k)), imageFor(img('10')),
        document.fonts ? document.fonts.load('bold 48px ChosunCentennial', (name || '') + (wish || '') + '마음당개업고사소원하늘').catch(function () {}) : null]);
      if (token !== revision) return;
      drawCard(images[0], images[1], images[2], name, wish);
      var blob = await new Promise(function (ok) { canvas.toBlob(ok, 'image/png'); });
      if (token !== revision) return;
      if (!blob) throw new Error('png');
      url = canvas.toDataURL('image/png'); save.href = url; pic.src = url;   // blob: 대신 data: (길게 눌러 저장·다운로드가 더 잘 됨)
      pic.hidden = false; canvas.hidden = true;
      save.textContent = sharing ? L('공유용 이미지 저장', 'Save share image') : L('내 기기에 저장 · PNG', 'Download PNG');
      save.hidden = false;
      if (KAKAO) {   // 카카오톡 안 브라우저는 내려받기를 막아요 → 기본 브라우저(크롬·사파리)로 넘겨서 저장
        save.hidden = true;
        var pack = btoa(unescape(encodeURIComponent(JSON.stringify({ n: item.name, w: item.wish, k: item.k, s: sharing ? 1 : 0 }))));
        var cardUrl = location.href.split('#')[0] + '#card=' + pack;
        try { history.replaceState(null, '', cardUrl); } catch (e) {}   // 카카오톡 ⋮ → '다른 브라우저로 열기'로 열어도 이 카드가 다시 떠요
        ext.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(cardUrl);
        ext.textContent = L('크롬·사파리로 열어 저장하기', 'Open in browser to save');
        ext.hidden = false;
      }
      var can = false;
      if (sharing && window.File && navigator.share && navigator.canShare) {
        try {
          file = new File([blob], 'KTAROT-Wish-2027.png', {type:'image/png'});
          can = navigator.canShare({files:[file]});
        } catch (_) { can = false; }
      }
      send.hidden = !can; send.disabled = !can;
      send.textContent = L('이 모습으로 공유하기', 'Share this image');
      $('wishNotice').textContent = sharing
        ? (can ? L('보이는 카드만 공유해요. 이름과 소원은 선택사항이에요.', 'Only the preview is shared. Name and wish are optional.')
               : L('이미지를 저장한 뒤 메신저에서 사진으로 보내세요.', 'Save this image and send it in your messenger.'))
        : L('이름과 소원이 담긴 개인 보관용이에요. 저장 후 사진 또는 파일 앱을 확인하세요.', 'This personal copy includes your name and wish. Check Photos or Files after saving.');
      if (KAKAO) $('wishNotice').textContent = L('카카오톡 안에서는 저장이 막혀 있어요. 아래 버튼을 누르거나, 화면 맨 위 오른쪽 ⋮ (또는 ⋯) → \'다른 브라우저로 열기\'를 누르면 이 카드가 크롬에서 다시 열려요.', 'KakaoTalk blocks downloads. Tap below, or use the top-right menu → Open in another browser, to reopen this card.');
      else if (IN_APP) $('wishNotice').textContent = L('그림을 길게 눌러 저장해 주세요. (메신저 안에서는 저장 버튼이 안 될 수 있어요)', 'Press and hold the image to save it.');
    } catch (_) {
      if (token === revision) $('wishNotice').textContent = L('이미지를 만들지 못했어요. 닫고 다시 시도해 주세요.', 'Please close and try again.');
    }
  }
  function openCard(record, sharing) {
    if (!record || dlg.open) return;
    card = {name:record.name, wish:record.wish, k:record.k, sharing:sharing};
    $('wishName').checked = $('wishText').checked = false;
    $('wishOptions').hidden = !sharing;
    $('wishHeading').textContent = sharing ? L('내 소원 자랑하기', 'Share my wish') : L('내 소원 간직하기', 'Save my wish');
    $('wishClose').setAttribute('aria-label', L('닫기','Close'));
    canvas.setAttribute('aria-label', L('연등 기념 카드','Wish lantern card')); pic.alt = L('연등 기념 카드','Wish lantern card');
    dlg.showModal(); renderCard();
  }
  $('wishText').onchange = $('wishName').onchange = renderCard;
  $('wishShare').onclick = function () { openCard(lastWish,true); };
  $('wishKeep').onclick = function () { openCard(lastWish,false); };
  $('wishClose').onclick = function () { dlg.close(); };
  ext.addEventListener('click', function (e) { e.preventDefault(); location.href = ext.href; });
  dlg.onclose = function () { clearExport(); card = null; if (/#card=/.test(location.hash)) try { history.replaceState(null, '', location.href.split('#')[0]); } catch (e) {} };
  save.addEventListener('click', function () {   // 저장 뒤 어디서 찾는지 알려 줘요
    setTimeout(function () { $('wishNotice').textContent = L('저장했어요. 갤러리의 \'다운로드(Download)\' 앨범이나 \'내 파일 › 다운로드\'에서 찾을 수 있어요. 안 보이면 그림을 길게 눌러 \'이미지 저장\'을 눌러 주세요.', 'Saved. Look in the Downloads album or Files › Downloads. If not, press and hold the image and choose Save image.'); }, 400);
  });
  send.onclick = async function () {
    if (!file || send.disabled) return;
    var token = revision; send.disabled = true;
    try { await navigator.share({files:[file]}); }
    catch (e) {
      if (token === revision && e.name !== 'AbortError') $('wishNotice').textContent = L('이미지를 저장해서 직접 공유해 주세요.', 'Save the image and share it manually.');
    } finally { if (token === revision) send.disabled = false; }
  };

  function reset() {
    $('wishActions').hidden = true;
    stage.classList.remove('finished');
    lastWish = null;
    ov.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
    floaters.forEach(function (f) { f.getAnimations().forEach(function (a) { if (a instanceof CSSAnimation) return; a.cancel(); }); });
    world.getAnimations().forEach(function (a) { a.cancel(); });
    ov.querySelectorAll('.ember').forEach(function (s) { s.remove(); });
    var env = $('env'); if (env.parentNode !== ov) ov.insertBefore(env, $('hero')); env.style.cssText = '';
    ['giwa', 'paper', 'env', 'cap'].forEach(function (id) { $(id).style.opacity = 0; });
    hideLetters();
    $('hero').style.top = '-30%'; $('title').style.opacity = 1; $('stone').style.opacity = 1; world.style.transform = 'translateY(-50%)';
  }
  var up = false;
  function toSky(ms) {
    up = true; $('skyBtn').textContent = L('마당 보기 ▼', 'Courtyard ▼');
    fade($('title'), 0, 400); fade($('stone'), 0, 400);
    return world.animate([{ transform: 'translateY(-50%)' }, { transform: 'translateY(0)' }], { duration: ms, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }).finished;
  }
  async function ceremony(name, wish, k, note) {
    if (running) return; running = true; reset();
    stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var t = T[TK[k]];
    $('heroImg').src = img(t.k); $('hero').style.width = (17 * t.s) + '%';
    $('title').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, fill: 'forwards' }); await sleep(1200);
    // 기와에 소원이 써져요
    await fade($('title'), 0, 500);
    $('gn').textContent = ''; $('gw').textContent = '';
    $('giwa').animate([{ opacity: 0, transform: 'translateY(8%)' }, { opacity: 1, transform: 'none' }], { duration: 700, fill: 'forwards' }); await sleep(600);
    await typeInto($('gw'), wish); $('gn').textContent = name; await sleep(700);
    // 한지 편지가 떠올라요
    $('pw').textContent = wish; $('pn').textContent = name;
    $('paper').animate([{ opacity: 0, transform: 'translateY(110%) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
    fade($('giwa'), 0, 900); bell(660, 1.2, .05); await sleep(1300);
    // 봉투로 접혀요
    await $('paper').animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.2,.35)' }], { duration: 600, easing: 'ease-in', fill: 'forwards' }).finished;
    $('env').animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.6)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 400, fill: 'forwards' }); await sleep(600);
    // 연등이 내려와 편지를 매달아요
    await $('hero').animate([{ top: '-30%' }, { top: '12%' }], { duration: 1400, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }).finished;
    $('hero').style.top = '12%';
    var hb = $('hero').getBoundingClientRect(), sbx = stage.getBoundingClientRect(), eb = $('env').getBoundingClientRect();
    await $('env').animate([{ top: '37%' }, { top: ((hb.bottom - sbx.top) / sbx.height * 100 - 1) + '%' }], { duration: 700, easing: 'ease-out', fill: 'forwards' }).finished;
    var env = $('env'); env.getAnimations().forEach(function (a) { a.cancel(); });
    env.style.cssText = 'opacity:1;left:50%;top:97%;width:' + (eb.width / hb.width * 100) + '%;transform:translate(-50%,0)';
    $('hero').appendChild(env);
    bell(988, 2, .07);
    $('hero').animate([{ filter: 'drop-shadow(0 0 2.4em #FFE7A8) brightness(1.5)' }, { filter: 'drop-shadow(0 0 1.2em #FFD27Acc)' }], { duration: 900 });
    var litNow = justLit; justLit = false; paintNames(name, litNow); await sleep(900);
    // 하늘로 올라가요
    $('hero').animate([{ top: '12%' }, { top: '26%', offset: .4 }, { top: '41%' }], { duration: 4200, easing: 'ease-in-out', fill: 'forwards' });
    await toSky(4200); world.style.transform = 'translateY(0)';
    // 불꽃이 날아가 K-TAROT 연등에 불을 붙여요
    floaters.forEach(function (f) { f.animate([{ opacity: getComputedStyle(f).opacity }, { opacity: .35 }], { duration: 1500, fill: 'forwards' }); });
    sparkle();
    hints.forEach(function (d, i) { d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800, delay: i * 5, fill: 'forwards' }); });
    var list = finaleTiers(litNow ? null : k), hx = 50, hy = 54;
    list.forEach(function (kk, p) {
      var s = slots[order[p]], e = el('div', 'ember'); ov.appendChild(e);
      var delay = p * 28, dur = 900 + Math.random() * 500, mx = (hx + s[0]) / 2 + (Math.random() * 16 - 8), my = Math.min(hy, s[1]) - 6 - Math.random() * 8;
      e.animate([{ left: hx + '%', top: hy + '%', opacity: 0 }, { opacity: 1, offset: .1 }, { left: mx + '%', top: my + '%', offset: .55 }, { left: s[0] + '%', top: s[1] + '%', opacity: 1 }],
        { duration: dur, delay: delay, easing: 'ease-in-out', fill: 'forwards' }).finished.then(function () {
        e.remove();
        var real = p < realLamps;   // 장식 연등은 흐리게: 진짜 참여 연등이 돋보이게
        setLamp(p, kk).animate([{ opacity: 0, filter: 'brightness(3) drop-shadow(0 0 1em #FFE7A8)' }, { opacity: real ? 1 : .7, filter: real ? 'brightness(1.15) drop-shadow(0 0 .5em #FFC56Aee)' : 'saturate(.75) drop-shadow(0 0 .25em #FFB54D88)' }], { duration: 700, fill: 'forwards' });
        if (p % 6 === 0) bell(1568 + ((p * 97) % 900), .5, .02);
      });
    });
    await sleep(list.length * 28 + 2100); sparkle();
    $('cap1').textContent = L('처음 불을 밝혀 주신 ' + name + '께', 'To ' + name + ', who lit one of the first lights'); $('cap2').textContent = note || '';
    $('cap').animate([{ opacity: 0, transform: 'translateY(.6em)' }, { opacity: 1, transform: 'none' }], { duration: 1000, fill: 'forwards' });
    lastWish = { name:name, wish:wish, k:k };
    stage.classList.add('finished');
    $('wishActions').hidden = false;
    running = false;
  }
  $('skyBtn').addEventListener('click', async function () {
    if (running) return;
    if (up) { up = false; reset(); this.textContent = L('하늘 보기 ▲', 'Sky ▲'); paintNames(''); return; }
    reset(); await toSky(2600); world.style.transform = 'translateY(0)'; showLetters(letterTiers());
  });

  /* ───── 연등 고르는 창 ───── */
  var tiersEl = $('tiers');
  T.forEach(function (t, i) {
    var b = el('button', 'tier'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.i = i;
    var im = el('img'); im.src = img(t.k); im.alt = ''; im.style.height = (40 * t.s) + 'px';
    b.appendChild(im); b.appendChild(el('span', 'nm', tName(t))); b.appendChild(el('span', 'pr', price(t)));
    if (t.amt && !PAID) b.disabled = true;
    tiersEl.appendChild(b);
  });
  function paintTier() {
    tiersEl.querySelectorAll('.tier').forEach(function (b) { b.setAttribute('aria-checked', String(+b.dataset.i === tier)); b.querySelector('.pr').textContent = price(T[+b.dataset.i]); });
    $('paidBox').hidden = !T[tier].amt;
    var ps = $('pays'); ps.textContent = '';
    if (HAS.bank && HAS.paypal) [['bank', L('국내 계좌이체', 'Korean bank transfer'), L('한국 은행', 'KRW')], ['paypal', 'PayPal', L('해외 · 달러', 'Overseas · USD')]].forEach(function (o) {
      var b = el('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(pay === o[0])); b.dataset.pay = o[0];
      b.appendChild(document.createTextNode(o[1])); b.appendChild(el('small', '', o[2])); ps.appendChild(b);
    });
    $('payHint').textContent = pay === 'paypal'
      ? L('신청하면 메모 코드가 나와요. PayPal로 보낼 때 메모(note)에 그 코드를 적어 주세요. 확인되면 하늘에 켜져요.', 'After you apply, you get a code. Send with PayPal and write that code in the note. Your lantern lights up once we confirm it.')
      : L('후원 연등은 입금이 확인되면 하늘에 켜져요. 신청하면 입금자명이 나와요.', 'Your lantern lights up once we confirm the transfer. You get a depositor name after you apply.');
  }
  $('pays').addEventListener('click', function (e) { var b = e.target.closest('[data-pay]'); if (!b) return; pay = b.dataset.pay; paintTier(); });
  tiersEl.addEventListener('click', function (e) { var b = e.target.closest('.tier'); if (!b || b.disabled) return; tier = +b.dataset.i; paintTier(); });
  $('paidOff').hidden = PAID;
  paintTier();
  $('cta').addEventListener('click', function () { $('sheet').scrollIntoView({ behavior: 'smooth' }); setTimeout(function () { $('inName').focus({ preventScroll: true }); }, 500); });

  function msg(text, html) { var m = $('msg'); if (html) m.innerHTML = text; else m.textContent = text || ''; }
  var WHY_EN = { login: 'Please sign in.', closed: 'Not open yet, or the rite has ended.', slow: 'Please try again in a moment.', name: 'Please write a name of 1–10 characters.',
    tier: 'Please choose a lantern again.', dup: "You can hang one free 'Heart' lantern. Support lanterns can be added.", many: 'You have 5 lanterns waiting for payment. Please wait until they are confirmed.' };
  var WHY_KO = { login: '로그인이 필요해요.', closed: '아직 열리지 않았거나 행사가 끝났어요.', slow: '잠시 후 다시 시도해 주세요.', name: '이름을 1~10글자로 적어 주세요.',
    tier: '연등을 다시 골라 주세요.', dup: "'마음만' 연등은 한 사람에 한 번만 달 수 있어요. 후원 연등은 더 달 수 있어요.", many: '입금 확인을 기다리는 연등이 5개예요. 확인된 뒤에 더 달아 주세요.' };

  $('go').addEventListener('click', async function () {
    if (running) return;
    var name = $('inName').value.trim(), wish = $('inWish').value.trim(), t = T[tier];
    msg('');
    if (!name) { msg(L('주춧돌에 새길 이름을 적어 주세요.', 'Please write the name to carve.')); $('inName').focus(); return; }
    if (!wish) { msg(L('기와에 적을 소원을 한 줄 적어 주세요.', 'Please write your wish.')); $('inWish').focus(); return; }
    if (!$('agreeName').checked) { msg(L('이름 공개 동의에 체크해 주세요.', 'Please agree to show your name.')); return; }
    if (t.amt && !$('agree').checked) { msg(L('후원 안내에 동의해 주세요.', 'Please agree to the support terms.')); return; }
    if (!state.open) { ceremony(name, wish, t.k, L('미리 보기예요 · 1월 1일 0시(한국 시간)부터 실제로 달 수 있어요', 'This is a preview · Lanterns open on Jan 1, 00:00 Korea time')); return; }
    if (!user) { loginBox(); return; }
    var btn = this; btn.disabled = true;
    try {
      var r = await rpc('kt_gosa_add', { p_name: name, p_wish: wish, p_tier: t.k, p_pay: t.amt ? pay : 'bank' });
      if (!r || !r.ok) { msg((EN ? WHY_EN : WHY_KO)[r && r.why] || L('연등을 달지 못했어요. 잠시 후 다시 시도해 주세요.', 'Could not hang the lantern. Please try again.')); return; }
      justLit = r.status === 'lit';
      if (justLit) { state.tiers.push(t.k); state.count++; state.names.unshift({ n: name, t: t.k }); }
      await loadMine();
      ceremony(name, wish, t.k, r.status !== 'pending' ? '' : r.pay === 'paypal'
        ? L('PayPal 확인 뒤 모두의 하늘에 켜져요 · 메모 코드 ', 'It lights up for everyone after we confirm PayPal · note code ') + r.depositor
        : L('입금이 확인되면 모두의 하늘에 켜져요 · 입금자명 ', 'It lights up for everyone after we confirm the transfer · depositor ') + r.depositor);
    } catch (e) {
      console.error(e); msg(L('연결이 불안정해요. 잠시 후 다시 시도해 주세요.', 'Connection problem. Please try again.'));
    } finally { btn.disabled = false; }
  });

  /* ───── 로그인 (앱과 같은 계정) ───── */
  function loginBox() {
    var ok = (CFG.login || {});
    var btns = (ok.kakao ? '<button type="button" class="go" data-p="kakao">' + L('카카오로 로그인', 'Sign in with Kakao') + '</button>' : '') + (ok.google ? '<button type="button" class="go" data-p="google">' + L('Google로 로그인', 'Sign in with Google') + '</button>' : '');
    msg('<label class="check"><input type="checkbox" id="agreeLogin"> ' + L('만 19세 이상이며 <a href="../../terms" target="_blank" rel="noopener">이용약관</a>과 <a href="../../privacy" target="_blank" rel="noopener">개인정보 처리방침</a>에 동의해요.',
      'I am 19 or older and agree to the <a href="../../terms" target="_blank" rel="noopener">Terms</a> and <a href="../../privacy" target="_blank" rel="noopener">Privacy Policy</a>.') + '</label>' + btns, true);
    $('msg').querySelectorAll('[data-p]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!$('agreeLogin').checked) { toast(L('나이와 약관 동의에 체크해 주세요.', 'Please confirm your age and agree to the terms.')); return; }
        try { sessionStorage.setItem('kt.gosa.draft', JSON.stringify({ n: $('inName').value, w: $('inWish').value, t: tier, p: pay })); } catch (e) {}
        // 로그인 뒤 앱이 #App29_Gosa 로 열리면 이 화면으로 돌아와요 (앱의 로그인 주소 그대로 써요)
        var back = location.origin + '/app/?after=App29_Gosa';
        sb.auth.signInWithOAuth({ provider: b.dataset.p, options: { redirectTo: back } }).then(function (r) { if (r.error) throw r.error; })
          .catch(function (e) { console.error(e); toast(L('로그인을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.', 'Could not start sign-in. Please try again.')); });
      });
    });
  }
  try { var dr = JSON.parse(sessionStorage.getItem('kt.gosa.draft') || 'null'); if (dr) { $('inName').value = dr.n || ''; $('inWish').value = dr.w || ''; if (T[dr.t] && (!T[dr.t].amt || PAID)) tier = dr.t; if (HAS[dr.p]) pay = dr.p; paintTier(); sessionStorage.removeItem('kt.gosa.draft'); } } catch (e) {}

  /* ───── 내 연등 ───── */
  async function loadMine() {
    if (!user) return;
    try { mine = (await rpc('kt_gosa_mine')) || []; } catch (e) { mine = []; }
    var list = $('mineList'); list.textContent = '';
    $('mine').hidden = !mine.length;
    var waitBank = false;
    mine.slice().reverse().forEach(function (x) {
      var t = T[TK[x.tier] || 0], row = el('div', 'item'), im = el('img'); im.src = img(t.k); im.alt = '';
      var d = el('div'); d.appendChild(document.createTextNode(tName(t) + ' · ' + x.name));
      var sm = el('small'); sm.textContent = x.wish || ''; d.appendChild(sm);
      if (x.status === 'pending') {
        var dp = el('small');
        if (x.pay === 'paypal') {
          dp.appendChild(document.createTextNode('$' + t.usd + ' · ' + L('PayPal 메모 코드 ', 'PayPal note code ')));
          dp.appendChild(el('span', 'dep', x.depositor)); d.appendChild(dp);
          if (HAS.paypal) { var a = el('a', 'pp', L('PayPal로 $' + t.usd + ' 보내기', 'Pay $' + t.usd + ' with PayPal')); a.href = ppLink(t.usd); a.target = '_blank'; a.rel = 'noopener'; d.appendChild(a); }
        } else {
          waitBank = true;
          dp.appendChild(document.createTextNode(price(t, 'bank') + ' · ' + L('입금자명 ', 'depositor ')));
          dp.appendChild(el('span', 'dep', x.depositor)); d.appendChild(dp);
        }
      }
      row.appendChild(im); row.appendChild(d); row.appendChild(el('span', 'st' + (x.status === 'pending' ? ' p' : ''), x.status === 'lit' ? L('켜짐', 'Lit') : L('불 붙이는 중', 'Waiting')));
      if (x.status === 'lit') {
        var rec = { name:x.name, wish:x.wish, k:x.tier };
        [true,false].forEach(function (share) {
          var b = el('button','souvenir',share ? L('자랑하기','Share') : L('간직하기','Save'));
          b.type = 'button'; b.onclick = function () { openCard(rec, share); };
          d.appendChild(b);
        });
      }
      list.appendChild(row);
    });
    $('bank').hidden = !(waitBank && HAS.bank);
    if (HAS.bank) { $('bkAcc').textContent = G.bank + ' ' + G.account; $('bkHolder').textContent = G.holder || CFG.operator || ''; }
  }

  /* ───── 시작 ───── */
  function paintOpen() {
    var now = Date.now(), left = state.openAt - now;
    $('skyBtn').textContent = up ? L('마당 보기 ▼', 'Courtyard ▼') : L('하늘 보기 ▲', 'Sky ▲');
    if (state.open) { $('sub').textContent = state.count ? L(state.count + '명이 소원을 빌었어요', state.count + ' wishes so far') : L('첫 연등을 달아 주세요', 'Hang the first lantern'); $('cta').textContent = L('연등 달고 소원 빌기', 'Hang a lantern and make a wish'); $('go').textContent = L('소원 올리기', 'Send my wish'); return; }
    if (state.closed) { $('sub').textContent = L('개업고사가 끝났어요. 함께해 주셔서 고마워요.', 'The rite has ended. Thank you for joining.'); $('cta').disabled = true; $('cta').textContent = L('개업고사가 끝났어요', 'The rite has ended'); $('sheet').hidden = true; return; }
    var dd = Math.max(0, Math.ceil(left / 86400000));
    $('sub').textContent = (dd > 1 ? 'D-' + dd + ' · ' : '') + L('1월 1일 0시에 문이 열려요', 'Opens Jan 1, 00:00 Korea time');
    $('cta').textContent = L('미리 보기 (저장되지 않아요)', 'Preview (nothing is saved)'); $('go').textContent = L('미리 보기', 'Preview');
  }
  function demo() {   // ?preview=1 : 예시 하늘
    var mix = ['m', '1', '1', '1', '3', '3', '3', '5', '5', '10'], fake = ['달토끼', '새벽차', '구름한점', '초록고양이', '밤산책', '해오름', '소금빵', '파란우산', '단풍잎', '모래시계', '여름비', '작은곰', '은하수', '봄날'];
    state.tiers = []; for (var i = 0; i < 52; i++) state.tiers.push(mix[Math.floor(rnd() * mix.length)]);
    state.count = 1287; state.names = fake.map(function (n, i) { return { n: n, t: state.tiers[i] }; });
  }
  async function start() {
    if (PREVIEW) demo();
    try {
      if (!PREVIEW) {
        var s = await rpc('kt_gosa_state');
        state.open = !!s.open; state.closed = !!s.closed; state.count = s.count | 0; state.tiers = s.tiers || []; state.names = s.names || [];
        if (s.openAt) state.openAt = new Date(s.openAt);
      }
    } catch (e) {
      console.warn('[gosa] 서버를 못 읽었어요', e);
      state.open = false;
    }
    paintFloaters(state.tiers.length ? state.names.map(function (x) { return x.t; }).concat(state.tiers).slice(0, 46) : []);
    paintNames(''); paintOpen();
    if (sb) {
      try { var u = await sb.auth.getUser(); user = u && u.data && u.data.user || null; } catch (e) { user = null; }
      if (user) loadMine();
    }
  }
  $('langBtn').addEventListener('click', function () {
    if (dlg.open) dlg.close();
    try { localStorage.setItem('kt.lang', EN ? 'ko' : 'en'); } catch (e) {}
    EN = !EN; if (!running) { if (EN && HAS.paypal) pay = 'paypal'; else if (!EN && HAS.bank) pay = 'bank'; }
    applyLang(); paintMute(); paintOpen(); paintNames(''); if (user) loadMine();
    tiersEl.querySelectorAll('.tier').forEach(function (b) { b.querySelector('.nm').textContent = tName(T[+b.dataset.i]); });
    paintTier(); msg('');
  });
  start().then(function () {   // 카카오톡에서 넘어온 카드 다시 열기 (#card= 는 서버로 안 보내져요)
    var m = /#card=([^&]+)/.exec(location.hash); if (!m) return;
    history.replaceState(null, '', location.href.split('#')[0]);
    try { var c = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
      if (c && c.n && T.some(function (t) { return t.k === c.k; })) openCard({ name: String(c.n).slice(0, 10), wish: String(c.w || '').slice(0, 40), k: c.k }, !!c.s);
    } catch (e) { console.warn('[gosa] card', e); }
  });
  setInterval(function () { if (!state.open && !state.closed && Date.now() >= state.openAt) location.reload(); }, 30000);
})();
