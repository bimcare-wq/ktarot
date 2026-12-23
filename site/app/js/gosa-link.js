/* 홈 화면에 '마음당 개업고사' 연등 버튼을 띄워요 (config.js gosa). 행사가 끝나면 config 에서 gosa 를 지우면 돼요. */
(function () {
  var G = (window.KT_CONFIG || {}).gosa;
  if (!G) return;
  var open = new Date((G.openAt || '2027-01-01') + 'T00:00:00+09:00');
  var css = document.createElement('style');
  css.textContent = '#kt-gosa{position:absolute;right:14px;bottom:104px;z-index:30;display:flex;align-items:center;gap:6px;padding:8px 13px 8px 9px;border-radius:999px;' +
    'background:rgba(18,12,76,.92);border:1px solid #E8C77A99;color:#FBE7B0;font-size:13px;box-shadow:0 4px 18px rgba(255,190,90,.35);text-decoration:none}' +
    '#kt-gosa img{width:22px;height:auto;filter:drop-shadow(0 0 4px #FFC85A)}#kt-gosa small{display:block;font-size:10px;color:#E8C77A}';
  document.head.appendChild(css);
  function paint(name) {
    var a = document.getElementById('kt-gosa');
    if (name !== 'App3_Home') { if (a) a.remove(); return; }
    if (a) return;
    a = document.createElement('a');
    a.id = 'kt-gosa'; a.href = 'gosa/'; a.setAttribute('data-nosnd', '');
    var before = Date.now() < open.getTime(), en = false;
    try { en = window.KTI ? KTI.lang() === 'en' : localStorage.getItem('kt.lang') === 'en'; } catch (e) {}
    a.innerHTML = '<img src="gosa/l10.webp" alt=""><span>' + (en ? 'Opening Rite' : '마음당 개업고사') + '<small>' +
      (before ? (en ? 'Jan 1 · Preview' : '1월 1일 · 미리 보기') : (en ? 'Hang a wish lantern' : '연등 달고 소원 빌기')) + '</small></span>';
    a.setAttribute('translate', 'no');
    document.getElementById('kt-stage').appendChild(a);
  }
  window.addEventListener('kt:screen', function (e) { paint(e.detail); });
  window.addEventListener('hashchange', function () { if (!/App3_Home/.test(location.hash)) paint(''); });
})();
