/*
 * 서버 시간 맞추기. 휴대폰 시계를 바꿔도 "하루 무료" 횟수가 늘지 않게,
 * 이 사이트 서버가 알려 주는 시간(Date 헤더)과 2분 넘게 차이 나면 앱 안의 시계를 서버 시간에 맞춰요.
 * 화면 코드가 쓰는 Date.now(), new Date() 가 모두 맞춰진 시간을 돌려줘요.
 */
(function () {
  var RD = window.Date, off = 0, LIMIT = 120000;
  try { var saved = +sessionStorage.getItem('kt.toff'); if (Math.abs(saved) > LIMIT) off = saved; } catch (e) {}
  function KD(a, b, c, d, e, f, g) {
    if (!(this instanceof KD)) return new RD(RD.now() + off).toString();
    var n = arguments.length;
    return n === 0 ? new RD(RD.now() + off) : n === 1 ? new RD(a) : new RD(a, b, n > 2 ? c : 1, n > 3 ? d : 0, n > 4 ? e : 0, n > 5 ? f : 0, n > 6 ? g : 0);
  }
  KD.prototype = RD.prototype;
  KD.now = function () { return RD.now() + off; };
  KD.parse = RD.parse; KD.UTC = RD.UTC;
  window.Date = KD;
  window.KTTime = { offset: function () { return off; } };
  function sync() {
    var t0 = RD.now();
    fetch('manifest.webmanifest?t=' + t0, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
      var h = r.headers.get('date'); if (!h) return;
      var srv = RD.parse(h) + (RD.now() - t0) / 2, d = srv - RD.now();
      off = Math.abs(d) > LIMIT ? Math.round(d) : 0;
      try { sessionStorage.setItem('kt.toff', String(off)); } catch (e) {}
    }).catch(function () {});
  }
  sync();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) sync(); });
})();
