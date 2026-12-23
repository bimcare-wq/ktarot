/* K-TAROT 사전예약 사이트 동작 */
(function () {
  'use strict';
  var CFG = window.KT_CONFIG || {};
  var CARDS = window.KT_CARDS || { N: [], UP: [], RV: [], LN: [] };

  /* 이 사이트에서 새로 쓴 문장의 영어 (나머지는 kt-i18n.js 사전) */
  try {
    window.KTI && window.KTI.add({
      '[필수] 오픈 안내를 받기 위해 이메일을 모으고 쓰는 데 동의해요. 정식 오픈 후 6개월이 지나면 지워요.': '[Required] I agree to the collection and use of my email for launch news. It is deleted 6 months after the official launch.',
      '자세히 보기': 'Details',
      '합류했어요. 오픈하는 날, 당신의 첫 번째 문이 열립니다.': 'You joined. On opening day, your first door opens.',
      '이미 합류한 이메일이에요. 오픈하는 날 소식을 보내 드릴게요.': 'This email has already joined. We will write to you on opening day.',
      '이메일 주소를 다시 확인해 주세요.': 'Please check your email address.',
      '개인정보 수집·이용에 동의해야 합류할 수 있어요.': 'Please agree to the collection and use of your email to join.',
      '미리보기 화면이라 아직 저장되지 않아요. 서버를 연결하면 실제로 모여요.': 'This is a preview, so nothing is saved yet.',
      '잠시 연결이 불안정해요. 조금 뒤 다시 눌러 주세요.': 'The connection is unstable. Please try again shortly.',
      '12월 23일에 베타 체험이 열려요': 'The beta opens on Dec 23',
      '베타 체험이 곧 열려요': 'The beta opens soon',
      '지금 베타 체험하기 ›': 'Try the beta now ›',
      'BETA · 12월 23일 오픈': 'BETA · OPENS DEC 23',
      '의견·버그 보내기': 'Send feedback or a bug',
      '의견 보내기': 'Send feedback',
      '좋았던 점, 불편했던 점, 이상하게 움직인 곳을 적어 주세요. 베타를 다듬는 데 바로 써요.': 'Tell us what you liked, what bothered you, and anything that behaved oddly. We use it right away to polish the beta.',
      '의견·제안': 'Idea or suggestion', '버그·오류': 'Bug or error', '기타': 'Other',
      '예: 숫자 찾기에서 시간이 너무 짧아요': 'e.g. The timer in Find the Number is too short',
      '답장을 받고 싶으면 이메일 (선택)': 'Email, if you would like a reply (optional)',
      '닫기': 'Close', '보내기': 'Send',
      '조금만 더 자세히 적어 주세요.': 'Please write a little more.',
      '미리보기 화면이라 아직 저장되지 않아요.': 'This is a preview, so nothing is saved yet.',
      '고마워요! 잘 받았어요.': 'Thank you! We got it.',
      '잠시 연결이 불안정해요. 조금 뒤 다시 보내 주세요.': 'The connection is unstable. Please send it again shortly.'
    });
  } catch (e) {}
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var isEn = function () { try { return !!window.KTI && window.KTI.lang() === 'en'; } catch (e) { return false; } };
  var show = function (name, on) { all('[data-if="' + name + '"]').forEach(function (el) { el.hidden = !on; }); };
  var dot = function (d) { return d.replace(/-/g, '.'); };
  var kst = function (d) { return Date.parse(d + 'T00:00:00+09:00'); };

  /* ---------- 성문 열기 ---------- */
  var gateTimer = 0;
  function setGate(g) {
    var art = $('kt-gate-art'), flash = $('kt-gate-flash');
    art.style.transform = (g === 'zoom' || g === 'in') ? 'scale(2.8)' : 'none';
    flash.style.opacity = g === 'in' ? '.96' : g === 'zoom' ? '.7' : '0';
    show('gateIdle', g === 'idle');
    show('gateIn', g === 'in');
    onScroll();
  }

  /* ---------- 아래로 내리면 나오는 빠른 메뉴 ---------- */
  function onScroll() {
    var nav = document.querySelector('.kh-nav');
    var on = !nav || nav.offsetParent === null || nav.getBoundingClientRect().bottom < 0;
    document.body.classList.toggle('kt-scrolled', on);
  }

  /* ---------- 언어 ---------- */
  function paintLang() {
    var l = isEn() ? 'en' : 'ko';
    all('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)); });
    paintDates();
    paintCard();
  }

  /* ---------- 날짜·카운트다운·베타 버튼 ---------- */
  function paintDates() {
    var dl = $('kt-cd-dl'); if (dl) dl.textContent = isEn() ? 'days' : '일';   // 번역 사전에 '일'이 'Work'로도 있어서 직접 써요
    var now = Date.now(), beta = kst(CFG.betaDate || '2026-12-23'), open = kst(CFG.openDate || '2027-01-01');
    var betaOpen = now >= beta;
    var target = betaOpen ? open : beta;
    var left = Math.max(0, target - now);
    var two = function (n) { return String(n).padStart(2, '0'); };
    $('kt-open-label').textContent = !betaOpen ? 'BETA OPENS · ' + dot(CFG.betaDate)
      : left > 0 ? 'THE DOOR OPENS · ' + dot(CFG.openDate) : 'THE DOOR IS OPEN · ' + dot(CFG.openDate);
    $('kt-cd-d').textContent = String(Math.floor(left / 864e5));
    $('kt-cd-h').textContent = two(Math.floor(left / 36e5) % 24);
    $('kt-cd-m').textContent = two(Math.floor(left / 6e4) % 60);

    $('kt-beta-carry').textContent = isEn()
      ? 'Cards and records you collect in the beta carry over to the official launch (' + dot(CFG.openDate) + ').'
      : '체험하며 모은 카드와 기록은 정식 오픈(' + dot(CFG.openDate) + ') 때도 이어져요.';

    var bd = new Date(beta + 9 * 36e5), md = (bd.getUTCMonth() + 1) + '월 ' + bd.getUTCDate() + '일';
    $('kt-beta-eye').textContent = betaOpen ? 'BETA · 지금 체험할 수 있어요' : 'BETA · ' + md + ' 오픈';
    var go = $('kt-beta-go'), ready = betaOpen && !!CFG.betaUrl;
    go.classList.toggle('kt-btn-off', !ready);
    go.setAttribute('aria-disabled', String(!ready));
    if (ready) { go.href = CFG.betaUrl; go.textContent = '지금 베타 체험하기 ›'; }
    else {
      go.href = '#beta';
      go.textContent = betaOpen ? '베타 체험이 곧 열려요' : md + '에 베타 체험이 열려요';
    }
    all('a[data-beta-link]').forEach(function (a) { if (a !== go && ready) a.href = CFG.betaUrl; });
  }

  /* ---------- 마음당 숨은 쪽지 ---------- */
  var CLUES = ['출입구 처마 끝 쪽지: “풍경이 세 번 울리면, 세 장의 카드를 떠올려라.”', '길 위의 쪽지: “첫 번째 숫자는 길을 떠나는 자의 번호.”', '현판 뒤 쪽지: “두 번째는 말 위에서 활을 겨누는 왕의 번호.”', '계단 쪽지: “마지막은 밤하늘에서 노래하는 여인의 번호.”', '본당 처마 쪽지: “세 숫자를 이어 앱 속 암호의 문에 넣어라.”'];
  var found = [false, false, false, false, false];
  function openSpot(i) {
    found[i] = true;
    var n = found.filter(Boolean).length;
    var b = document.querySelector('[data-spot="' + i + '"]');
    b.classList.add('found');
    b.setAttribute('aria-label', '숨은 쪽지 ' + (i + 1) + ' 찾음');
    $('kt-found').textContent = String(n);
    $('kt-clue').textContent = CLUES[i] + (n === 5 ? ' · 다섯 장을 모두 찾았어요!' : '');
  }

  /* ---------- 오늘의 본당 타로 ---------- */
  var card = { n: 17, rev: false, flipped: false };
  function paintCard() {
    var n = card.n, N = CARDS.N[n] || '';
    var face = $('kt-card-face');
    face.style.backgroundImage = 'url(assets/cards/fake-' + String(n).padStart(2, '0') + '.webp)';
    face.classList.toggle('rev', card.rev);
    face.setAttribute('aria-label', n + '번 ' + N + ' 페이크 카드 · 가면을 쓴 모습');
    $('kt-flip').classList.toggle('on', card.flipped);
    $('kt-card-title').textContent = n + ' · ' + N;
    $('kt-card-dir').textContent = card.rev ? '역방향 · 가면을 쓴 모습' : '정방향 · 본모습';
    $('kt-card-keys').textContent = (card.rev ? CARDS.RV : CARDS.UP)[n] || '';
    $('kt-card-line').textContent = CARDS.LN[n] || '';
    $('kt-card-char').src = 'assets/chars/char-' + String(n).padStart(2, '0') + '.webp';
    show('notDrawn', !card.flipped);
    show('drawn', card.flipped);
  }

  /* ---------- 서버 저장 (Supabase) ---------- */
  var hasServer = function () { return !!(CFG.supabaseUrl && CFG.supabaseAnonKey); };
  // 사전예약·의견은 서버 함수(kt_prereg, kt_feedback)로만 받아요. 같은 곳에서 너무 자주 보내면 'slow' 가 와요.
  function rpc(fn, args) {
    return fetch(CFG.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: Object.assign({ 'apikey': CFG.supabaseAnonKey, 'Content-Type': 'application/json' },
        // 예전 anon 키(eyJ…)만 Authorization 에도 넣어요. 새 publishable 키(sb_publishable_…)는 apikey 로만 보내요.
        /^eyJ/.test(CFG.supabaseAnonKey) ? { 'Authorization': 'Bearer ' + CFG.supabaseAnonKey } : {}),
      body: JSON.stringify(args)
    }).then(function (r) {
      if (r.status === 404 && LEGACY[fn]) return LEGACY[fn](args);   // 서버에 새 함수가 아직 없을 때 (app_v2.sql 실행 전)
      if (!r.ok) return r.text().then(function (t) { throw new Error(r.status + ' ' + t); });
      return r.json();
    });
  }
  function insertRow(table, row) {
    return fetch(CFG.supabaseUrl.replace(/\/$/, '') + '/rest/v1/' + table, {
      method: 'POST',
      headers: Object.assign({ 'apikey': CFG.supabaseAnonKey, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        /^eyJ/.test(CFG.supabaseAnonKey) ? { 'Authorization': 'Bearer ' + CFG.supabaseAnonKey } : {}),
      body: JSON.stringify(row)
    }).then(function (r) {
      if (r.ok || r.status === 409) return r.status === 409 ? 'dup' : 'ok';
      return r.text().then(function (t) { throw new Error(r.status + ' ' + t); });
    });
  }
  var LEGACY = {
    kt_prereg: function (a) { return insertRow('preregistrations', { email: a.p_email, lang: a.p_lang, consent: true, source: a.p_source }); },
    kt_feedback: function (a) { return insertRow('feedback', { kind: a.p_kind, message: a.p_message, email: a.p_email, page: a.p_page, ua: a.p_ua }); }
  };
  function utm() {
    var q = new URLSearchParams(location.search), o = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'ref'].forEach(function (k) { if (q.get(k)) o[k] = q.get(k).slice(0, 100); });
    return o;
  }

  /* ---------- 사전예약 ---------- */
  function setJoinMsg(text, err) {
    var p = $('kt-join-ok');
    p.textContent = text;
    p.classList.toggle('err', !!err);
    show('joined', true);
  }
  function onJoin(e) {
    e.preventDefault();
    var f = e.target, email = f.email.value.trim(), btn = f.querySelector('button[type=submit]');
    if (f.website && f.website.value) return; // 스팸 봇
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setJoinMsg('이메일 주소를 다시 확인해 주세요.', true); f.email.focus(); return; }
    if (!f.consent.checked) { setJoinMsg('개인정보 수집·이용에 동의해야 합류할 수 있어요.', true); return; }
    if (!hasServer()) {
      setJoinMsg('미리보기 화면이라 아직 저장되지 않아요. 서버를 연결하면 실제로 모여요.', true);
      return;
    }
    btn.disabled = true;
    rpc('kt_prereg', { p_email: email.toLowerCase(), p_lang: isEn() ? 'en' : 'ko', p_source: utm(), p_hp: '' })
      .then(function (r) {
        if (r === 'slow') { setJoinMsg('잠시 뒤에 다시 시도해 주세요.', true); return; }
        if (r === 'bad') { setJoinMsg('이메일 주소를 다시 확인해 주세요.', true); return; }
        setJoinMsg(r === 'dup' ? '이미 합류한 이메일이에요. 오픈하는 날 소식을 보내 드릴게요.' : '합류했어요. 오픈하는 날, 당신의 첫 번째 문이 열립니다.', false);
        f.reset();
        try { if (window.gtag) window.gtag('event', 'preregister'); } catch (x) {}
      })
      .catch(function () { setJoinMsg('잠시 연결이 불안정해요. 조금 뒤 다시 눌러 주세요.', true); })
      .then(function () { btn.disabled = false; });
  }

  /* ---------- 의견 보내기 ---------- */
  function openFeedback(e) {
    if (e) e.preventDefault();
    var d = $('kt-feedback');
    $('kt-fb-msg').textContent = '';
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
  function onFeedback(e) {
    e.preventDefault();
    var f = e.target, msg = $('kt-fb-msg'), text = f.message.value.trim();
    if (f.website && f.website.value) return;
    if (text.length < 5) { msg.textContent = '조금만 더 자세히 적어 주세요.'; return; }
    if (!hasServer()) { msg.textContent = '미리보기 화면이라 아직 저장되지 않아요.'; return; }
    var btn = f.querySelector('button.primary'); btn.disabled = true;
    rpc('kt_feedback', { p_kind: f.kind.value, p_message: text.slice(0, 2000), p_email: f.email.value.trim().slice(0, 200) || null, p_page: location.pathname, p_ua: navigator.userAgent.slice(0, 300), p_hp: '' })
      .then(function (r) {
        if (r === 'slow') { msg.textContent = '잠시 뒤에 다시 보내 주세요.'; return; }
        msg.textContent = '고마워요! 잘 받았어요.'; f.reset(); setTimeout(function () { $('kt-feedback').close(); }, 1400);
      })
      .catch(function () { msg.textContent = '잠시 연결이 불안정해요. 조금 뒤 다시 보내 주세요.'; })
      .then(function () { btn.disabled = false; });
  }

  /* ---------- 카드 소리 (앱과 같은 소리, kt.mute=1 이면 무음) ---------- */
  function sfx(kind) {
    try {
      if (localStorage.getItem('kt.mute') === '1') return;
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      var A = window.__ktTapAC || (window.__ktTapAC = new C()); if (A.state === 'suspended') A.resume();
      var t = A.currentTime + 0.02;
      var tone = function (f, at, d, v, type) { var o = A.createOscillator(), g = A.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, at); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + d); o.connect(g); g.connect(A.destination); o.start(at); o.stop(at + d + 0.05); };
      var noise = function (at, d, v, f, f2, q) { var len = Math.max(1, Math.floor(A.sampleRate * d)), b = A.createBuffer(1, len, A.sampleRate), x = b.getChannelData(0); for (var i = 0; i < len; i++) x[i] = Math.random() * 2 - 1; var src = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(); src.buffer = b; fl.type = 'bandpass'; fl.frequency.setValueAtTime(f, at); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, at + d); fl.Q.value = q || 1; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + d); src.connect(fl); fl.connect(g); g.connect(A.destination); src.start(at); src.stop(at + d + 0.02); };
      if (kind === 'draw') { noise(t, 0.3, 0.22, 600, 4200, 1.4); tone(1567, t + 0.18, 0.7, 0.07); tone(2349, t + 0.24, 0.6, 0.04); }
      else noise(t, 0.22, 0.16, 900, 3200, 0.9);
    } catch (e) {}
  }

  /* ---------- 푸터 ---------- */
  function paintFooter() {
    $('kt-credit').textContent = '카드 원화 © ' + (CFG.artist || 'K-TAROT');
    if (CFG.contactEmail) { var c = $('kt-contact'); c.textContent = CFG.contactEmail; c.href = 'mailto:' + CFG.contactEmail; }
    show('contactOn', !!CFG.contactEmail);
    if (CFG.youtube) { var y = $('kt-youtube'); y.href = CFG.youtube; y.hidden = false; }
    var B = CFG.biz || {};
    show('bizOn', !!(B.name && B.no));
    $('kt-biz1').textContent = [B.name ? '상호 ' + B.name : '', B.ceo ? '대표 ' + B.ceo : '', B.no ? '사업자등록번호 ' + B.no : '', B.mail ? '통신판매업 신고 ' + B.mail : ''].filter(Boolean).join(' · ');
    $('kt-biz2').textContent = [B.addr ? '주소 ' + B.addr : '', B.email ? '고객센터 ' + B.email : '', B.tel || ''].filter(Boolean).join(' · ');
  }

  /* ---------- ENTER·사전예약 → 카운트다운이 보이게 ----------
     위쪽 그림이 늦게 불러와지면 화면이 밀려서, 1.5초 동안 몇 번 다시 맞춰요. 사용자가 손대면 멈춰요. */
  function goJoin() {
    var j = $('join'); if (!j) return;
    var n = 0, stop = false;
    var quit = function () { stop = true; };
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, quit, { once: true, passive: true }); });
    (function fix() {
      if (stop) return;
      var top = j.getBoundingClientRect().top;
      if (Math.abs(top - 28) > 4) window.scrollBy(0, top - 28);
      if (++n < 8) setTimeout(fix, 200);
    })();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#join"]');
    if (!a) return;
    e.preventDefault();
    try { history.replaceState(null, '', '#join'); } catch (x) {}
    goJoin();
  });

  /* ---------- 시작 ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act],[data-spot],[data-lang]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'enterGate') { setGate('zoom'); clearTimeout(gateTimer); gateTimer = setTimeout(function () { setGate('in'); }, 2000); }
    else if (act === 'replayGate') { clearTimeout(gateTimer); setGate('idle'); }
    else if (act === 'draw') { if (!card.flipped) { sfx('draw'); card = { n: Math.floor(Math.random() * 22), rev: Math.random() < 0.35, flipped: true }; paintCard(); } }
    else if (act === 'redraw') { sfx('paper'); card = { n: 17, rev: false, flipped: false }; paintCard(); }
    else if (act === 'feedback') openFeedback(e);
    else if (t.hasAttribute('data-spot')) openSpot(+t.getAttribute('data-spot'));
    else if (t.hasAttribute('data-lang')) { try { window.KTI && window.KTI.setLang(t.getAttribute('data-lang')); } catch (x) {} paintLang(); }
  });
  $('kt-join').addEventListener('submit', onJoin);
  $('kt-fb-form').addEventListener('submit', onFeedback);
  $('kt-fb-close').addEventListener('click', function () { $('kt-feedback').close(); });
  window.addEventListener('kt:p', paintLang);
  document.addEventListener('scroll', onScroll, { passive: true });
  setInterval(paintDates, 20000);
  paintFooter();
  paintLang();
  onScroll();
  if (location.hash === '#feedback') openFeedback();
  if (location.hash === '#crew' || location.hash === '#join') setTimeout(goJoin, 200);   // 예전 #crew 링크도 카운트다운으로
})();
