/*
 * 운영 설정 받기 (supabase/app_v8.sql 의 kt_config).
 * 운영자가 조율판(/app/admin/tune.html)에서 "모두에게 적용"을 누르면 가격·이벤트·화면 켜기/끄기가 서버에 저장되고,
 * 앱은 시작할 때와 5분마다 받아서 이 기기의 kt.cfg 에 덮어써요. 화면들은 KTC() 로 kt.cfg 를 읽어요.
 * 서버가 아직 준비 전이거나 연결이 안 되면 조용히 건너뛰고 디자인 기본값(KTC_DEF)을 써요.
 * 조율판 안(관리자 페이지에 끼워 연 앱)에서는 받지 않아요 — 운영자가 고치는 중인 초안을 덮어쓰지 않도록.
 */
(function () {
  function inTune() { try { return window.top !== window && /^\/app\/admin/.test(window.top.location.pathname); } catch (e) { return false; } }
  if (inTune()) return;
  function record(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function valid(c) {
    if (!record(c) || Object.prototype.hasOwnProperty.call(c, '__proto__')) return false;
    if ('off' in c && (!Array.isArray(c.off) || !c.off.every(x => typeof x === 'string'))) return false;
    if ('packs' in c && (!Array.isArray(c.packs) || !c.packs.length ||
        !c.packs.every(p => Array.isArray(p) && p.length >= 3 && p.every(Number.isFinite)))) return false;
    if ('cardBacks' in c && !record(c.cardBacks)) return false;
    if ('gosaCk' in c && (!Array.isArray(c.gosaCk) || !c.gosaCk.every(Number.isFinite))) return false;
    return ['passes', 'sales', 'cheers'].every(k => !(k in c) ||
      (Array.isArray(c[k]) && c[k].every(x => record(x) &&
        (!('targets' in x) || Array.isArray(x.targets)))));
  }
  // Never persist malformed collection shapes. Keep the last working settings.
  try {
    if (!valid(JSON.parse(localStorage.getItem('kt.cfg') || '{}'))) throw new Error('invalid');
  } catch (e) {
    try { localStorage.removeItem('kt.cfg'); localStorage.removeItem('kt.cfgAt'); } catch (_) {}
  }
  var busy = false;
  function pull() {
    var c = window.KTAuth && KTAuth.client;
    if (!c || busy) return;
    busy = true;
    c.rpc('kt_config').then(function (r) {
      busy = false;
      if (r.error || !r.data || !valid(r.data.cfg)) return;
      var at = String(r.data.at || '');
      if (at && localStorage.getItem('kt.cfgAt') === at) return;
      localStorage.setItem('kt.cfg', JSON.stringify(r.data.cfg));
      localStorage.setItem('kt.cfgAt', at);
      window.dispatchEvent(new CustomEvent('kt:cfg'));
      // 꺼진 화면을 보고 있으면 '곧 열려요'로, 아니면 바뀐 가격으로 다시 그려요
      if (window.DC) DC.refreshAvailability();
    }).catch(function () { busy = false; });
  }
  setTimeout(pull, 0);
  setInterval(function () { if (!document.hidden) pull(); }, 300000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) pull(); });
})();
