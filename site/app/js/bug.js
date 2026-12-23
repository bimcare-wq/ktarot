/*
 * 베타 제보함 서버 연결 (supabase/app_v9.sql).
 * 디자인 화면(버그 사냥 App34_BugHunt, 운영 센터 Admin)은 제보를 KTB(kt.bug)에 적고 읽어요.
 * 이 파일이 KTB.set 을 감싸서, 바뀐 부분만 서버에 보내고 서버 것을 다시 받아 kt.bug 를 채워요.
 *  - 사용자: 내 제보·내 쿠폰만 받음. 새 제보 → kt_bug_send, 번호 → kt_bug_phone, 쿠키로 받기 → kt_bug_alt
 *  - 운영자(조율판 안): 전체 제보·쿠폰을 받음. 판정·쿠폰·보냄·추첨 → kt_admin_bug_apply (채택 쿠키는 제보한 사람에게 rewards 로)
 * 서버가 준비 전이거나 로그인 전이면 아무것도 하지 않아요.
 */
(function () {
  var admin = (function () { try { return window.top !== window && /^\/app\/admin/.test(window.top.location.pathname); } catch (e) { return false; } })();
  // One in-memory view per window. Never persist reports, images or phone numbers.
  try { localStorage.removeItem('kt.bug'); } catch (_) {}
  var uid = null, snap = null, epoch = 0, revision = 0, pending = 0;
  var queue = Promise.resolve();
  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  function view() { return snap ? copy(snap) : { list: [], cp: [], seq: 0 }; }
  function client() { return window.KTAuth && KTAuth.client; }
  function rpc(fn, args) { return client().rpc(fn, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function toast(m) { if (window.KTAuth && KTAuth.toast) KTAuth.toast(m); }
  function redraw() { if (window.DC) DC.redraw(); }

  async function pull() {
    if (!client() || !uid || pending) return;
    var ticket = ++revision;
    try {
      var d = await rpc(admin ? 'kt_admin_bug_list' : 'kt_bug_mine');
      if (ticket !== revision) return;
      if (!d) { snap = null; redraw(); return; }
      var b = { list: d.list || [], cp: d.cp || [], seq: snap ? snap.seq : 0 };
      if (!admin) {
        b.list.concat(b.cp).forEach(function (x) { x.uid = uid; });
        b.used = d.used || {};
      }
      snap = b;
      redraw();
    } catch (_) {
      if (ticket === revision) toast('제보함을 불러오지 못했어요. 다시 시도해 주세요.');
    }
  }

  function byId(a) { var m = Object.create(null); (a || []).forEach(function (x) { m[x.id] = x; }); return m; }
  function diffUser(b) {
    var old = byId(snap && snap.list), oc = byId(snap && snap.cp), jobs = [];
    (b.list || []).forEach(function (r) {
      if (old[r.id] || r.uid !== uid) return;
      jobs.push(function () {
        return rpc('kt_bug_send', { p_kind: r.kind, p_screen: r.screen || '', p_text: r.text || '', p_img: r.img || null, p_nick: r.nick || '' }).then(function (x) {
          if (!x || !x.ok) toast(({ day: '오늘 올릴 수 있는 제보를 다 썼어요.', off: '지금은 제보 이벤트를 쉬고 있어요.', ended: '제보 이벤트가 끝났어요.', login: '로그인한 뒤 제보할 수 있어요.' })[x && x.why] || '제보를 보내지 못했어요. 잠시 후 다시 시도해 주세요.');
        });
      });
    });
    var phone = null;
    (b.cp || []).forEach(function (c) {
      var o = oc[c.id]; if (!o || c.uid !== uid) return;
      if (o.st === 'new' && c.st === 'ready' && c.phone) phone = c.phone;
      if (o.st !== 'alt' && c.st === 'alt') jobs.push(function () { return rpc('kt_bug_alt', { p_id: Number(c.id) }).then(function (x) { if (!x || !x.ok) throw new Error('alt'); }); });
    });
    if (phone) jobs.push(function () { return rpc('kt_bug_phone', { p_phone: phone, p_agree: true }).then(function (x) { if (!x || !x.ok) toast('번호를 저장하지 못했어요. 다시 확인해 주세요.'); }); });
    return jobs;
  }
  function diffAdmin(b) {
    var old = byId(snap && snap.list), oc = byId(snap && snap.cp), p = { reports: [], coupons: [], sent: [], pay: b.pay || [] };
    (b.list || []).forEach(function (r) {
      var o = old[r.id]; if (!o) return;
      if (o.st !== r.st || o.rw !== r.rw || (o.ticket | 0) !== (r.ticket | 0) || (o.drawn || null) !== (r.drawn || null))
        p.reports.push({ id: r.id, st: r.st, rw: r.rw || '', ck: r.ck | 0, ticket: r.ticket ? 1 : 0, drawn: r.drawn || null });
    });
    (b.cp || []).forEach(function (c) {
      var o = oc[c.id];
      if (!o) p.coupons.push({ uid: c.uid, nick: c.nick || '', kind: c.kind, why: c.why || '' });
      else if (o.st !== 'sent' && c.st === 'sent') p.sent.push(Number(c.id));
    });
    if (!p.reports.length && !p.coupons.length && !p.sent.length && !p.pay.length) return [];
    return [function () {
      return rpc('kt_admin_bug_apply', { p: p }).then(function (x) { if (!x || !x.ok) throw new Error('apply'); }).catch(function () { alert('제보함을 서버에 저장하지 못했어요. 새로고침한 뒤 다시 해 주세요.'); });
    }];
  }
  // Compute each delta against the previous optimistic view, before any async refresh.
  function save(b, onSuccess) {
    if (!snap || !uid) return false;
    var next = copy(b), jobs = admin ? diffAdmin(next) : diffUser(next);
    if (!jobs.length) return false;
    delete next.pay;
    snap = next;
    revision++;
    pending++;
    var session = epoch;
    queue = queue.then(async function () {
      try {
        for (var job of jobs) {
          if (session !== epoch) return;
          await job();
        }
        if (session === epoch && onSuccess) onSuccess();
      } catch (_) {
        if (session === epoch) toast('저장 결과를 확인할 수 없어요. 제보함을 다시 확인해 주세요.');
      } finally {
        if (session === epoch && --pending === 0) await pull();
      }
    });
    redraw();
    return true;
  }

  function wrap() {
    var B = globalThis.KTB;
    if (!B || B.__srv) return;
    B.get = view;
    B.set = save;
    var used = B.used;
    B.used = function (b, kind) {
      if (admin || !b.used) return used.call(B, b, kind);
      return Number(b.used[kind]) || 0;
    };
    B.__srv = 1;
  }
  // Static fields may replace KTB when another screen class is initialized.
  if (window.DC) ['Admin','App34_BugHunt','App36_Help','App37_Maum'].forEach(function (name) {
    DC.patch(name, function (C) { wrap(); return C; });
  });
  function active() {
    return window.DC && ['App34_BugHunt','Admin','App3_Home'].includes(DC.current());
  }
  // 홈은 남은 쿠폰 수만 보여 주니 처음 한 번만 받아요 (사람이 몰려도 서버 부담 적게)
  function live() {
    return window.DC && ['App34_BugHunt','Admin'].includes(DC.current());
  }
  window.addEventListener('kt:screen', function () {
    if (live() || (active() && !snap)) { wrap(); pull(); }
  });
  setInterval(function () { if (!document.hidden && live()) pull(); }, 60000);

  var c = client();
  if (c) c.auth.onAuthStateChange(function (ev, s) {
    var next = s && s.user ? s.user.id : null;
    if (uid === next) return;
    uid = next;
    epoch++;
    revision++;
    pending = 0;
    queue = Promise.resolve();
    snap = null;
    try {
      if (uid) localStorage.setItem('kt.uid', uid);
      else localStorage.removeItem('kt.uid');
    } catch (_) {}
    redraw();
    if (active()) setTimeout(pull, 0);
  });

  window.KTBug = { can: function () { return !!uid && !!snap; }, signed: function () { return !!uid; }, pull: pull, view: view };
})();
