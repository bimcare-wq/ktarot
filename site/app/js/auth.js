/*
 * K-TAROT 베타 로그인 (카카오 · Google, Supabase Auth).
 * 설정: ../js/config.js 의 supabaseUrl, supabaseAnonKey, login.
 * 로그인하면 동의 내용과 이 기기의 기록(kt.*)을 내 계정(profiles)에 저장하고, 바뀔 때마다 다시 저장해요.
 * 새 기기에서 로그인하면 서버 기록을 불러와요. 친구 초대(?ref=KT-XXXXXX)와 보상도 여기서 처리해요.
 * 서버 쪽 함수는 supabase/app_v2.sql 에 있어요. 아직 실행 전이면 조용히 건너뛰어요.
 */
(function () {
  var CFG = window.KT_CONFIG || {};
  var ON = CFG.login || {};
  var sb = null;
  try {
    if (window.supabase && CFG.supabaseUrl && CFG.supabaseAnonKey) {
      sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
        auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'kt.auth' }
      });
    }
  } catch (e) { console.error('[K-TAROT] 로그인 준비 오류', e); }

  var KEYS = ['kt.p', 'kt.destiny', 'kt.consent', 'kt.lang', 'kt.first', 'kt.arr', 'kt.pend', 'kt.ref', 'kt.refDone', 'kt.fix'];
  function readLocal() {
    var o = {};
    KEYS.forEach(function (k) { try { var v = localStorage.getItem(k); if (v != null) o[k] = v; } catch (e) {} });
    return o;
  }
  function json(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }

  /* 작은 안내 문구 */
  function toast(msg) {
    var t = document.getElementById('kt-toast');
    if (!t) { t = document.createElement('div'); t.id = 'kt-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.className = 'on';
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.className = ''; }, 2800);
  }

  var PROV = { '카카오': 'kakao', 'Google': 'google', 'Apple': 'apple' };

  function signIn(provider, after) {
    if (!sb) return Promise.reject(new Error('no client'));
    var back = location.origin + location.pathname + '?after=' + encodeURIComponent(after || 'App2_Destiny');
    return sb.auth.signInWithOAuth({ provider: provider, options: { redirectTo: back } }).then(function (r) {
      if (r.error) throw r.error;
    });
  }

  /* 로그인한 사람의 기록을 서버에 저장 (테이블이 아직 없으면 조용히 넘어가요) */
  var saving = null;
  function saveProfile(user) {
    if (!sb || !user) return Promise.resolve();
    var c = json('kt.consent') || {};
    var d = json('kt.destiny');
    var row = {
      id: user.id,
      provider: (user.app_metadata && user.app_metadata.provider) || '',
      consent: c,
      destiny: c.saju ? d : null,
      state: readLocal(),
      updated_at: new Date().toISOString()
    };
    if (!c.saju) delete row.state['kt.destiny'];
    saving = sb.from('profiles').upsert(row).then(function (r) {
      if (r.error) console.warn('[K-TAROT] 서버 저장 건너뜀:', r.error.message);
    });
    return saving;
  }

  /* ---------- 초대 링크로 들어왔을 때: 문패를 기억해 둬요 ---------- */
  (function () {
    var m = /[?&]ref=(KT-[A-Z2-9]{6})\b/i.exec(location.search);
    if (!m) return;
    try { if (!localStorage.getItem('kt.refDone')) localStorage.setItem('kt.ref', m[1].toUpperCase()); } catch (e) {}
  })();

  function setP(fn) {   // kt.p 를 고치고 화면에 알려요 (화면 코드가 없어도 동작)
    var p = json('kt.p'); if (!p || typeof p !== 'object') return false;
    if (fn(p) === false) return false;
    try { localStorage.setItem('kt.p', JSON.stringify(p)); window.dispatchEvent(new Event('kt:p')); } catch (e) {}
    return true;
  }
  function score(raw) {   // 기록이 얼마나 쌓였는지 (새 기기에서 어느 쪽을 믿을지 고를 때)
    try { var p = JSON.parse(raw || 'null'); if (!p) return -1; return (p.led || []).length + Object.keys(p.fake || {}).length + Object.keys(p.orig || {}).length; } catch (e) { return -1; }
  }
  function rpc(fn, args) {
    return sb.rpc(fn, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; });
  }

  /* 서버 기록 불러오기: 이 기기에 기록이 없거나 서버 쪽이 더 많이 쌓였으면 서버 것을 써요 */
  function pull(u) {
    return sb.from('profiles').select('state').eq('id', u.id).maybeSingle().then(function (r) {
      var st = r && r.data && r.data.state;
      if (!st || !st['kt.p']) return false;
      var local = localStorage.getItem('kt.p');
      if (local && score(local) >= score(st['kt.p'])) return false;
      KEYS.forEach(function (k) { if (st[k] != null && k !== 'kt.ref') try { localStorage.setItem(k, st[k]); } catch (e) {} });
      window.dispatchEvent(new Event('kt:p'));
      var cur = (window.DC && DC.current()) || afterName();
      if (cur === 'App2_Destiny' || cur === 'App1C_Peek' || cur === 'App24_Onboarding') DC.go('App3_Home');
      else if (window.DC) DC.redraw();
      toast('내 기록을 불러왔어요.');
      return true;
    }, function () { return false; });
  }

  /* 서버에서 받은 보상을 지갑에 넣어요 (지갑 코드가 있는 화면이 열린 뒤) */
  function applyPending() {
    var list = json('kt.pend') || [];
    if (!list.length || !globalThis.KTW || !globalThis.KTP || !globalThis.KTS) return;
    var p = globalThis.KTP(), got = { c: 0, f: 0 }, C = window.KT_CARDS;
    list.forEach(function (r) {
      var ref = 'reward:' + r.id;
      if ((p.led || []).some(function (x) { return x.ref === ref; })) return;
      if (r.cookies > 0) globalThis.KTW.earn(p, r.cookies, r.reason || '보상', ref);
      else globalThis.KTW.log(globalThis.KTW.norm(p), { k: 'earn', n: 0, f: 0, p: 0, why: r.reason || '보상', ref: ref });
      for (var i = 0; i < (r.fake | 0); i++) { var n = Math.floor(Math.random() * 22); p.fake = p.fake || {}; p.fake[n] = (p.fake[n] | 0) + 1; }
      if (/초대한/.test(r.reason || '')) p.invGot = (p.invGot | 0) + (r.fake | 0);
      got.c += r.cookies | 0; got.f += r.fake | 0;
    });
    globalThis.KTS(p);
    try { localStorage.removeItem('kt.pend'); } catch (e) {}
    if (got.c || got.f) toast('친구 초대 보상이 도착했어요 · 쿠키 ' + got.c + '개' + (got.f ? ' + 가면 카드 ' + got.f + '장' : ''));
    if (window.DC) DC.redraw();
    if (C) { /* 카드 이름은 컬렉션에서 확인 */ }
  }
  /* kt.p 에 값 넣기. 아직 kt.p 가 없으면 기억해 뒀다가 화면이 kt.p 를 만든 뒤에 넣어요 */
  function setLater(k, v) {
    if (setP(function (q) { if (q[k] === v) return false; q[k] = v; }) || (json('kt.p') || {})[k] === v) return;
    var f = json('kt.fix') || {}; f[k] = v;
    try { localStorage.setItem('kt.fix', JSON.stringify(f)); } catch (e) {}
  }
  function fixCode() {
    var f = json('kt.fix'); if (!f || !json('kt.p')) return;
    setP(function (q) { var ch = false; Object.keys(f).forEach(function (k) { if (q[k] !== f[k]) { q[k] = f[k]; ch = true; } }); return ch; });
    try { localStorage.removeItem('kt.fix'); } catch (e) {}
    if (window.DC) DC.redraw();
  }
  window.addEventListener('kt:screen', function () { setTimeout(function () { fixCode(); applyPending(); }, 300); });
  window.addEventListener('kt:p', function () { if (localStorage.getItem('kt.fix')) setTimeout(fixCode, 0); });

  /* 로그인 직후 한 번: 불러오기 → 저장 → 문패 등록 → 초대 확인 → 보상 받기 */
  var booted = null;
  function boot(u) {
    if (booted === u.id) return; booted = u.id;
    pull(u).then(function () { return saveProfile(u); }).then(function () {
      var p = json('kt.p') || {};
      var mine = p.invCode && /^KT-[A-Z2-9]{6}$/.test(p.invCode) ? p.invCode : null;
      return rpc('kt_register_code', { p_code: mine }).then(function (code) {
        if (!code) return;
        setLater('invCode', code);
      });
    }).then(function () {
      var ref = localStorage.getItem('kt.ref');
      if (!ref || localStorage.getItem('kt.refDone')) return;
      return rpc('kt_claim_referral', { p_code: ref }).then(function (res) {
        if (res === 'ok' || res === 'already' || res === 'self' || res === 'old') localStorage.setItem('kt.refDone', res);
        if (res === 'old') toast('초대 보상은 새로 가입한 친구만 받을 수 있어요.');
      });
    }).then(function () {
      return rpc('kt_claim_rewards').then(function (items) {
        if (!items || !items.length) return;
        var cur = json('kt.pend') || [];
        localStorage.setItem('kt.pend', JSON.stringify(cur.concat(items)));
      });
    }).then(function () {
      return rpc('kt_invite_count').then(function (n) { setLater('invN', n | 0); });
    }).catch(function (e) {
      console.warn('[K-TAROT] 서버 연결 건너뜀:', e && (e.message || e.code || e));
    }).then(function () { applyPending(); saveSoon(); });
  }

  /* 기록이 바뀌면 3초 뒤에 저장, 앱을 닫거나 다른 앱으로 갈 때도 저장 */
  var timer = null;
  function saveSoon() {
    if (!user) return;
    clearTimeout(timer); timer = setTimeout(function () { saveProfile(user); }, 3000);
  }
  window.addEventListener('kt:p', saveSoon);
  document.addEventListener('visibilitychange', function () { if (document.hidden && user) { clearTimeout(timer); saveProfile(user); } });
  setInterval(function () { if (user && !document.hidden) saveSoon(); }, 60000);

  var user = null;
  if (sb) {
    sb.auth.onAuthStateChange(function (ev, session) {
      user = session ? session.user : null;
      document.documentElement.toggleAttribute('data-login', !!user);
      if (user && (ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION')) setTimeout(function () { boot(user); }, 0);
    });
  }

  /* ---------- 초대장 보내기 (이미지 + 링크) ---------- */
  var shareFile = null;
  function inviteUrl(code) { return location.origin + '/app/' + (code ? '?ref=' + code : ''); }
  function prepareImage() {
    var C = window.KT_CARDS, d = json('kt.destiny'), p = json('kt.p') || {};
    var n = d && typeof d.n === 'number' ? d.n : 11;
    if (!C || !document.createElement('canvas').getContext) return;
    var img = new Image();
    img.onload = function () {
      var W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#2A1F4A'); gr.addColorStop(.55, '#140F24'); gr.addColorStop(1, '#0E0B08');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      var ch = 820, cw = Math.round(ch * img.width / img.height), cx = (W - cw) / 2, cy = 190;
      g.shadowColor = 'rgba(232,199,126,.45)'; g.shadowBlur = 60; g.drawImage(img, cx, cy, cw, ch); g.shadowBlur = 0;
      g.strokeStyle = '#D9B26A'; g.lineWidth = 3; g.strokeRect(cx - 14, cy - 14, cw + 28, ch + 28);
      g.textAlign = 'center'; g.fillStyle = '#B9AC92'; g.font = '34px Cinzel, serif'; g.fillText('MY DESTINY CARD', W / 2, 120);
      g.fillStyle = '#F3D98B'; g.font = '64px ChosunCentennial, serif'; g.fillText('나의 운명 카드 · ' + n + ' ' + C.name[n], W / 2, cy + ch + 110);
      g.fillStyle = '#D8CDB6'; g.font = '38px ChosunCentennial, serif'; g.fillText('너의 카드도 뽑아 봐 · 둘 다 쿠키 20개', W / 2, cy + ch + 180);
      g.fillStyle = '#8A7A58'; g.font = '30px Cinzel, serif'; g.fillText('K-TAROT' + (p.invCode ? '  ·  ' + p.invCode : ''), W / 2, H - 50);
      cv.toBlob(function (b) { if (b) try { shareFile = new File([b], 'ktarot-' + n + '.jpg', { type: 'image/jpeg' }); } catch (e) {} }, 'image/jpeg', 0.86);
    };
    var go = function () { img.src = C.img[n]; };
    (document.fonts && document.fonts.load ? Promise.all([document.fonts.load('64px ChosunCentennial'), document.fonts.load('34px Cinzel')]) : Promise.resolve()).then(go, go);
  }
  /* 카카오톡 공유: config.js 에 kakaoJsKey 가 있으면 카톡 SDK 를 불러와 친구 고르는 창을 띄워요 */
  var KAKAO_SDK = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js';
  var kakaoP = null;
  function kakao() {
    if (!CFG.kakaoJsKey) return Promise.reject(new Error('no key'));
    if (kakaoP) return kakaoP;
    kakaoP = new Promise(function (ok, no) {
      var done = function () { try { if (!window.Kakao.isInitialized()) window.Kakao.init(CFG.kakaoJsKey); ok(window.Kakao); } catch (e) { no(e); } };
      if (window.Kakao) return done();
      var s = document.createElement('script'); s.src = KAKAO_SDK; s.async = true; s.crossOrigin = 'anonymous';
      s.onload = done; s.onerror = function () { kakaoP = null; no(new Error('sdk')); };
      document.head.appendChild(s);
    });
    return kakaoP;
  }
  if (CFG.kakaoJsKey) window.addEventListener('kt:screen', function (e) { if (e.detail === 'App20_MyPage') kakao().catch(function () {}); });
  function kakaoInvite(url, text) {
    var img = location.origin + '/assets/img/og.jpg';   // 카톡 미리보기는 jpg 가 안전해요
    return kakao().then(function (K) {
      K.Share.sendDefault({
        objectType: 'feed',
        content: { title: isEn() ? 'K-TAROT invitation 🎁' : 'K-TAROT 초대장 🎁', description: text, imageUrl: img, link: { mobileWebUrl: url, webUrl: url } },
        buttons: [{ title: isEn() ? 'Draw my destiny card' : '내 운명 카드 뽑기', link: { mobileWebUrl: url, webUrl: url } }]
      });
    });
  }
  function isEn() { try { return !!(window.KTI && window.KTI.lang && window.KTI.lang() === 'en'); } catch (e) { return false; } }
  function invite(code) {
    var url = inviteUrl(code), text = isEn()
      ? 'I drew my destiny card on K-TAROT! Join with this link and we both get 20 cookies + 1 mask card 🎁'
      : 'K-TAROT에서 내 운명 카드를 뽑았어! 이 링크로 들어오면 우리 둘 다 쿠키 20개 + 가면 카드 1장 🎁';
    // 카카오톡 안이거나 휴대폰 공유 창이 없으면 카톡 공유를 먼저 써요
    if (CFG.kakaoJsKey && (/KAKAOTALK/i.test(navigator.userAgent) || !navigator.share)) {
      return kakaoInvite(url, text).catch(function () { return plainInvite(url, text); });
    }
    return plainInvite(url, text);
  }
  function plainInvite(url, text) {
    var data = { title: isEn() ? 'K-TAROT invitation' : 'K-TAROT 초대장', text: text, url: url };
    if (shareFile && navigator.canShare && navigator.canShare({ files: [shareFile] })) data.files = [shareFile];
    if (navigator.share) {
      return navigator.share(data).catch(function (e) {
        if (data.files && e && e.name !== 'AbortError') { delete data.files; return navigator.share(data); }
        throw e;
      });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text + ' ' + url).then(function () { toast(isEn() ? 'Invite link copied. Paste it into a chat to send.' : '초대 링크를 복사했어요. 카톡에 붙여 넣어 보내 주세요.'); });
    }
    toast('이 기기에서는 공유가 안 돼요. 링크: ' + url);
    return Promise.reject(new Error('no share'));
  }
  window.addEventListener('kt:screen', function (e) { if (e.detail === 'App20_MyPage' || e.detail === 'App3_Home') setTimeout(prepareImage, 500); });
  window.KTShare = { invite: invite, url: inviteUrl, prepare: prepareImage, file: function () { return shareFile; } };

  /* 로그인 후 돌아왔을 때 갈 화면 (?after=App2_Destiny) */
  function afterName() {
    var m = /[?&]after=(App\w+)/.exec(location.search);
    return m ? m[1] : '';
  }
  function cleanUrl(name) {
    try { history.replaceState(null, '', location.pathname + '#/' + name); } catch (e) {}
  }
  if (afterName()) {
    var a = afterName();
    (sb ? sb.auth.getSession() : Promise.resolve()).then(function () { cleanUrl(a); }, function () { cleanUrl(a); });
  }
  var err = /[?&#]error_description=([^&#]+)/.exec(location.href);
  if (err) setTimeout(function () { toast('로그인하지 못했어요. 다시 시도해 주세요.'); }, 300);

  window.KTAuth = {
    client: sb, signIn: signIn, saveProfile: saveProfile, toast: toast, applyPending: applyPending,
    user: function () { return user; },
    enabled: function (p) { return !!(sb && ON[p]); },
    signOut: function () { return sb ? sb.auth.signOut() : Promise.resolve(); },
    afterName: afterName, cleanUrl: cleanUrl
  };

  /* ---------- 로그인 화면: 동의 후 실제 로그인으로 연결 ---------- */
  if (window.DC) DC.patch('App19_Login', function (C) {
    return class extends C {
      renderVals() {
        var v = super.renderVals(), self = this;
        var save = v.saveConsent;
        v.saveConsent = function (e) {
          var name = PROV[self.state.provider] || '';
          if (name === 'apple') {
            e && e.preventDefault();
            toast('Apple 로그인은 1월 앱 출시 때 열려요. 카카오나 Google로 들어와 주세요.');
            self.setState({ sheet: false });
            return;
          }
          if (save) save.call(this, e);
          if (KTAuth.enabled(name)) {
            e && e.preventDefault();
            toast('로그인 화면으로 이동해요…');
            signIn(name, 'App2_Destiny').catch(function (x) {
              console.error(x); toast('로그인을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.');
            });
          } else {
            try { sessionStorage.setItem('kt.guest', '1'); } catch (x) {}
            toast('베타 기간에는 로그인 없이 이 기기에 저장돼요.');
            // 링크가 그대로 App2_Destiny 로 이어져요
          }
        };
        return v;
      }
    };
  });
})();
