/* 홈 화면에 '2027 나의 올해 카드' 버튼을 띄워요 (자랑하기 좋은 결과 그림 → 친구에게 퍼지는 입구).
 * 왼쪽 아래(개업고사 버튼 맞은편)에 작게 놓여요. 2027년이 끝나면 이 파일을 index.html 에서 빼면 돼요. */
(function () {
  var css = document.createElement('style');
  css.textContent = '#kt-year{position:absolute;left:14px;bottom:104px;z-index:30;display:flex;flex-direction:column;align-items:center;gap:1px;padding:7px 11px;border-radius:16px;text-align:center;' +
    'background:rgba(18,12,76,.92);border:1px solid #E8C77A99;color:#FBE7B0;font-size:13px;box-shadow:0 4px 18px rgba(255,190,90,.35);text-decoration:none}' +
    '#kt-year b{font-family:Cinzel,serif;font-size:16px;line-height:1.1;color:#E8C77A;letter-spacing:.04em}#kt-year span{font-size:11px;line-height:1.3}';
  document.head.appendChild(css);
  function paint(name) {
    var a = document.getElementById('kt-year');
    if (name !== 'App3_Home') { if (a) a.remove(); return; }
    if (a) return;
    var en = false;
    try { en = window.KTI ? KTI.lang() === 'en' : localStorage.getItem('kt.lang') === 'en'; } catch (e) {}
    a = document.createElement('a');
    a.id = 'kt-year'; a.href = 'year/'; a.setAttribute('data-nosnd', ''); a.setAttribute('translate', 'no');
    a.innerHTML = '<b>2027</b><span>' + (en ? 'My card' : '내 올해 카드') + '</span>';
    a.setAttribute('aria-label', en ? 'See my 2027 card of the year' : '2027 나의 올해 카드 보기');
    document.getElementById('kt-stage').appendChild(a);
  }
  window.addEventListener('kt:screen', function (e) { paint(e.detail); });
  window.addEventListener('hashchange', function () { if (!/App3_Home/.test(location.hash)) paint(''); });
})();
