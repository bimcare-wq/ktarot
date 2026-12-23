/*
 * 2차 화면(1/1) 서버 연결 (supabase/app_v11.sql).
 *  - 친구 = 초대로 이어진 사람 (kt_friends). 친구 수가 곧 추천 수예요.
 *  - 선물: kt_gift_send / 받은 선물은 kt_gift_inbox 로 가져와 가면 카드에 넣어요 (앱 어디에 있든).
 *  - 마음 보내기: 디자인이 부르는 KTSRV.maumAsk/maumGet/maumTry/maumMine/maumClaim 를 여기서 만들어요.
 *  - 알림: kt_notes (내 알림 + 공식 소식). 읽음 표시는 이 기기에만.
 *  - 보물 지도: kt_member_count (여행자 수). 봉인 기준은 조율판 mapStart·mapStep.
 * KTSRV.online 은 일부러 만들지 않아요 (결제 화면이 online 을 보고 진짜 결제를 시도하기 때문).
 * 서버가 준비 전이거나 로그인 전이면 조용히 넘어가요.
 */
(function () {
  var cache = { friends: null, notes: null, members: null, membersAt: 0 };
  var EN = function () { try { return localStorage.getItem('kt.lang') === 'en'; } catch (e) { return false; } };
  function client() { return window.KTAuth && KTAuth.client; }
  function user() { return window.KTAuth && KTAuth.user && KTAuth.user(); }
  function rpc(fn, args) {
    if (!client()) return Promise.reject(new Error('offline'));
    return client().rpc(fn, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  function toast(m) { if (window.KTAuth && KTAuth.toast) KTAuth.toast(m); }
  function redraw() { if (window.DC) DC.redraw(); }
  function json(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function myCode() { var p = json('kt.p') || {}; return /^KT-[A-Z2-9]{6}$/.test(p.invCode || '') ? p.invCode : ''; }

  /* ---------- 친구 ---------- */
  function loadFriends() {
    if (!user()) { cache.friends = []; return Promise.resolve([]); }
    return rpc('kt_friends').then(function (l) { cache.friends = Array.isArray(l) ? l : []; redraw(); return cache.friends; }, function () { cache.friends = cache.friends || []; return cache.friends; });
  }

  /* ---------- 받은 선물 → 가면 카드 ---------- */
  var inboxBusy = false, inboxOff = false;   // 서버(app_v11)가 아직 없으면 한 번 실패한 뒤 다시 부르지 않아요
  function pullGifts() {
    if (!user() || inboxBusy || inboxOff || !globalThis.KTP || !globalThis.KTS) return;
    inboxBusy = true;
    rpc('kt_gift_inbox').then(function (list) {
      if (!list || !list.length) return;
      var q = globalThis.KTP(); q.fake = q.fake || {}; q.gin = q.gin || {};
      list.forEach(function (g) { var k = g.card | 0; if (k < 0 || k > 21) return; q.fake[k] = (q.fake[k] | 0) + 1; q.gin[k] = (q.gin[k] | 0) + 1; });
      globalThis.KTS(q);
      var g0 = list[0];
      toast(EN() ? 'A gift arrived! ' + list.length + ' mask card(s) from your friends.'
        : g0.nick + '님' + (list.length > 1 ? ' 외 ' + (list.length - 1) + '명' : '') + '이 가면 카드를 선물했어요 · ' + list.length + '장' + (g0.note ? ' · "' + g0.note + '"' : ''));
      redraw();
    }).catch(function () { inboxOff = true; }).then(function () { inboxBusy = false; });
  }

  /* ---------- 알림 ---------- */
  function loadNotes() {
    if (!client()) { cache.notes = []; return Promise.resolve([]); }
    return rpc('kt_notes').then(function (l) { cache.notes = Array.isArray(l) ? l : []; redraw(); return cache.notes; }, function () { cache.notes = cache.notes || []; return cache.notes; });
  }
  function readIds() { var r = json('kt.noteRead'); return Array.isArray(r) ? r : []; }
  function markRead(ids) {
    var r = readIds(); ids.forEach(function (i) { if (r.indexOf(i) < 0) r.push(i); });
    try { localStorage.setItem('kt.noteRead', JSON.stringify(r.slice(-300))); } catch (e) {}
  }
  function ago(s) {
    var t = new Date(s).getTime(), d = (Date.now() - t) / 1000;
    if (!(d >= 0)) return '';
    if (d < 120) return EN() ? 'just now' : '방금';
    if (d < 3600) return Math.floor(d / 60) + (EN() ? 'm ago' : '분 전');
    if (d < 86400) return Math.floor(d / 3600) + (EN() ? 'h ago' : '시간 전');
    if (d < 172800) return EN() ? 'yesterday' : '어제';
    var x = new Date(t); return (x.getMonth() + 1) + '/' + x.getDate();
  }

  /* ---------- 보물 지도 ---------- */
  function loadMembers() {
    if (!client() || Date.now() - cache.membersAt < 60000) return;
    cache.membersAt = Date.now();
    rpc('kt_member_count').then(function (n) { cache.members = n | 0; redraw(); }, function () {});
  }
  // 상자마다 '나의 진행'을 이 기기 기록으로 정직하게 보여 줘요 (모르는 건 '도전 중')
  function mapProg(M) {
    try {
      var q = json('kt.p') || {}, d = localStorage.getItem('kt.destiny');
      var cnt = function (o) { return Object.keys(o || {}).filter(function (k) { return (o[k] | 0) > 0; }).length; };
      var coll = {}; Object.keys(q.fake || {}).concat(Object.keys(q.orig || {})).forEach(function (k) { if (((q.fake || {})[k] | 0) > 0 || ((q.orig || {})[k] | 0) > 0) coll[k] = 1; });
      M.forEach(function (m, i) { m[6] = EN() ? 'In progress' : '도전 중'; });
      if (M[0]) M[0][6] = d ? '완료' : '시작 전';
      if (M[5]) M[5][6] = '초대 ' + (q.invN | 0);
      if (M[6]) M[6][6] = cnt(q.f1 && q.f1.found) + ' / 22';
      if (M[18]) M[18][6] = Object.keys(coll).length + ' / 22';
    } catch (e) {}
  }

  /* ---------- 마음 보내기 (디자인 API 그대로) ---------- */
  function maumUrl(id) {
    var c = myCode();
    return location.origin + '/app/?maum=' + encodeURIComponent(id) + (c ? '&ref=' + c : '') + '#/App37_Maum';
  }
  function maumId() {
    var m = /[?&]maum=([0-9a-f-]{36})\b/i.exec(location.search);
    if (m) { try { localStorage.setItem('kt.maumId', JSON.stringify({ id: m[1], at: Date.now() })); } catch (e) {} return m[1]; }
    var s = json('kt.maumId'); return s && Date.now() - s.at < 3 * 86400000 ? s.id : '';
  }
  function toLogin() {
    toast(EN() ? 'Log in to help your friend. We will bring you back here.' : '로그인하면 친구를 도울 수 있어요. 로그인 뒤 이 부탁으로 다시 데려다 드려요.');
    setTimeout(function () { if (window.DC) DC.go('App19_Login'); }, 1200);
  }
  // 로그인·가입을 마치고 홈에 오면, 하던 부탁으로 한 번 돌아가요
  window.addEventListener('kt:screen', function (e) {
    if (e.detail === 'App3_Home' && user()) {
      var s = json('kt.maumId');
      if (s && !s.back && Date.now() - s.at < 3 * 86400000) {
        s.back = 1; try { localStorage.setItem('kt.maumId', JSON.stringify(s)); } catch (x) {}
        setTimeout(function () { if (window.DC) DC.go('App37_Maum'); }, 600);
      }
    }
    if (e.detail === 'App27_Gift') loadFriends();
    if (e.detail === 'App25_Alerts') loadNotes();
    if (e.detail === 'App6_Map') loadMembers();
    setTimeout(pullGifts, 800);
  });

  window.KTSRV = window.KTSRV || {};
  var S = window.KTSRV;
  S.maumUrl = maumUrl; S.maumId = maumId; S.toLogin = toLogin;
  S.maumAsk = function (card, lv) {
    if (!user()) return Promise.resolve({ error: 'login' });
    return rpc('kt_maum_ask', { p_card: card | 0, p_lv: lv | 0 });
  };
  S.maumGet = function (id) { return rpc('kt_maum_get', { p_id: id }); };
  S.maumTry = function (id, x, y) {
    if (!user()) return Promise.resolve({ ok: false, login: true });
    return rpc('kt_maum_try', { p_id: id, p_x: x, p_y: y }).then(function (r) {
      if (r && r.ok) { var s = json('kt.maumId'); if (s && s.id === id) try { localStorage.removeItem('kt.maumId'); } catch (e) {} }
      return r;
    });
  };
  S.maumMine = function () { return user() ? rpc('kt_maum_mine') : Promise.resolve([]); };
  S.maumClaim = function (id) { return user() ? rpc('kt_maum_claim', { p_id: id }) : Promise.resolve(false); };

  // 선물
  S.friends = function () { if (cache.friends === null) { cache.friends = []; loadFriends(); } return cache.friends; };
  S.signed = function () { return !!user(); };
  S.giftSend = function (code, card, note) {
    if (!user()) return Promise.resolve({ ok: false, why: 'login' });
    return rpc('kt_gift_send', { p_to: code, p_card: card | 0, p_note: String(note || '').slice(0, 40) });
  };
  S.giftWhy = function (r) {
    var w = r && r.why;
    if (w === 'login') return '선물은 로그인한 뒤 보낼 수 있어요.';
    if (w === 'young') return '친구가 된 지 7일이 지나야 선물할 수 있어요.';
    if (w === 'limit') return '오늘 선물 한도를 다 썼어요. 내일 다시 보낼 수 있어요.';
    if (w === 'friend') return '초대로 이어진 친구에게만 보낼 수 있어요.';
    return '지금은 보낼 수 없어요. 잠시 뒤 다시 해 주세요.';
  };

  // 알림
  S.notes = function () { if (cache.notes === null) { cache.notes = []; loadNotes(); } return cache.notes; };
  S.noteRead = readIds; S.noteMark = markRead; S.ago = ago;

  // 보물 지도
  S.members = function () { loadMembers(); return cache.members; };
  S.mapProg = mapProg;

  // 앱을 켜 두면 5분마다 받은 선물 확인
  setInterval(function () { if (!document.hidden) pullGifts(); }, 300000);
})();
