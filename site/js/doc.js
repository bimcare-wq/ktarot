/* 약관·처리방침 페이지: config.js 값 채우기 */
(function () {
  var C = window.KT_CONFIG || {};
  var day = function (d) { var p = (d || '').split('-'); return p.length === 3 ? p[0] + '년 ' + (+p[1]) + '월 ' + (+p[2]) + '일' : ''; };
  var v = { operator: C.operator || (C.biz && C.biz.name) || '', contactEmail: C.contactEmail || '', artist: C.artist || '', betaDate: day(C.betaDate), openDate: day(C.openDate) };
  document.querySelectorAll('[data-cfg]').forEach(function (el) { var k = el.getAttribute('data-cfg'); if (v[k]) el.textContent = v[k]; });
})();
