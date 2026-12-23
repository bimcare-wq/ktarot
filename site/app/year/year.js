/* 생일은 저장하지 않으며 외부 브라우저에는 카드 번호와 언어만 전달합니다.
 * 계산: 태어난 월 + 일 + 2027 → 21보다 크면 각 자리 숫자를 더하기를 반복 (타로 '올해 카드' 계산법)
 * 예) 3월 14일: 3 + 14 + 2027 = 2044 → 2+0+4+4 = 10 운명의 수레바퀴
 */
(function () {
  'use strict';
  var YEAR = 2027, C = window.KT_YEAR || [];
  var $ = function (id) { return document.getElementById(id); };
  function lang() {
    try { var l = localStorage.getItem('kt.lang'); if (l === 'ko' || l === 'en') return l; } catch (e) {}
    var LS = [].concat(navigator.languages || [], navigator.language || []);
    return !LS.length || /^ko/i.test(LS[0]) ? 'ko' : 'en';
  }
  var EN = lang() === 'en';
  var L = function (ko, en) { return EN ? en : ko; };
  var KAKAO = /KAKAOTALK/i.test(navigator.userAgent);
  // 아이폰·아이패드 사파리는 '내려받기'가 사진 앱이 아니라 파일 앱으로 가요 → 공유 창의 '이미지 저장'으로 사진 앱에 넣어요
  var IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  var IN_APP = KAKAO || /Instagram|FBAN|FBAV|NAVER|Line\//i.test(navigator.userAgent);
  var BASE = location.href.split('#')[0].split('?')[0];
  var cur = null, generation = 0, busy = false;

  function applyLang() {
    document.documentElement.lang = EN ? 'en' : 'ko';
    document.querySelectorAll('[data-en]').forEach(function (e) { if (e.dataset.ko == null) e.dataset.ko = e.innerHTML; e.innerHTML = EN ? e.dataset.en : e.dataset.ko; });
    var lb = $('langBtn'); lb.lang = EN ? 'ko' : 'en'; lb.textContent = EN ? '한국어' : 'EN'; lb.setAttribute('aria-label', EN ? '한국어로 보기' : 'View in English');
    $('mm').setAttribute('aria-label', L('태어난 월', 'Birth month')); $('dd').setAttribute('aria-label', L('태어난 날', 'Day of birth'));
    $('dlgX').setAttribute('aria-label', L('닫기', 'Close'));
    $('fmt').setAttribute('aria-label', L('그림 크기', 'Image size'));
    document.title = L('2027 나의 올해 카드 | K-TAROT', 'Your 2027 Card of the Year | K-TAROT');
  }

  // 월·일 고르기
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function fillMonths() {
    var v = $('mm').value;
    $('mm').innerHTML = '<option value="">' + L('선택', 'Select') + '</option>' + MON.map(function (s, i) { return '<option value="' + (i + 1) + '">' + (EN ? s : (i + 1) + '월') + '</option>'; }).join('');
    $('mm').value = v;
  }
  function fillDays() {
    var m = +$('mm').value, v = +$('dd').value, max = m ? DAYS[m - 1] : 31, h = '<option value="">' + L('선택', 'Select') + '</option>';
    for (var d = 1; d <= max; d++) h += '<option value="' + d + '">' + (EN ? d : d + '일') + '</option>';
    $('dd').innerHTML = h; $('dd').value = v && v <= max ? v : '';
  }

  function calc(m, d) {
    var s = m + d + YEAR, steps = [m + ' + ' + d + ' + ' + YEAR + ' = ' + s];
    while (s > 21) { var ds = String(s).split(''), t = ds.reduce(function (a, b) { return a + +b; }, 0); steps.push(ds.join('+') + ' = ' + t); s = t; }
    return { m: m, d: d, n: s, steps: steps };
  }
  var cardName = function (n) { return EN ? C[n].en : C[n].ko; };
  var img = function (n) { return '../b/' + C[n].img + '.webp'; };

  function paint() {
    if (!cur) return;
    var c = C[cur.n];
    $('rNo').textContent = L(YEAR + '년 나의 카드 · ' + cur.n + '번', 'My ' + YEAR + ' card · No. ' + cur.n);
    $('rName').textContent = cardName(cur.n);
    $('rTh').textContent = EN ? c.thEn : c.th;
    $('rKeys').innerHTML = '';
    (EN ? c.upEn : c.up).split('·').forEach(function (k) { var s = document.createElement('span'); s.textContent = k.trim(); $('rKeys').appendChild(s); });
    $('rLn').textContent = '“' + (EN ? c.lnEn : c.ln) + '”';
    var how = L('태어난 월과 일에 2027을 더해요. 합이 21보다 크면 21 이하가 될 때까지 각 자릿수를 더해요.', 'Add your birth month and day to 2027. If the total is greater than 21, add its digits. Repeat until the result is 21 or less.');
    $('rHow').textContent = !cur.steps ? how : cur.steps.join('  →  ') + '  →  ' + cur.n + ' ' + cardName(cur.n) + '. ' +
      how;
    $('front').alt = cardName(cur.n);
  }

  function clearError() {
    $('error').textContent = '';
    ['mm','dd'].forEach(function (key) { $(key).removeAttribute('aria-invalid'); });
  }
  function reset() {
    generation++;
    busy = false;
    clearError();
    $('res').hidden = $('copy').hidden = true;
    $('msg').textContent = '';
    $('go').disabled = false;
    $('front').alt = '';
    $('flip').classList.remove('shake');
    $('inner').classList.remove('on');
    document.querySelector('.how').open = false;
    cur = null;
  }
  function reveal(result, quick) {
    reset();
    var id = generation, front = $('front'), im = new Image();
    var instant = quick || matchMedia('(prefers-reduced-motion: reduce)').matches;
    busy = true;
    $('go').disabled = true;
    function done() {
      if (id !== generation) return;
      cur = result;
      paint();
      $('res').hidden = false;
      busy = $('go').disabled = false;
      prepShare();
      $('rName').focus({preventScroll:true});
      $('res').scrollIntoView({behavior:instant ? 'auto' : 'smooth', block:'start'});
      if (quick) openDlg();
    }
    var timeout = setTimeout(fail, 15000);
    function fail() {
      clearTimeout(timeout);
      if (id !== generation) return;
      reset();
      $('error').textContent = L('카드를 불러오지 못했어요. 새로고침하거나 다시 시도해 주세요.', 'Couldn’t load your card. Refresh the page or try again.');
    }
    im.onerror = fail;
    im.onload = function () {
      clearTimeout(timeout);
      if (id !== generation) return;
      front.src = im.src;
      if (instant) { $('inner').classList.add('on'); done(); return; }
      $('flip').classList.add('shake');
      setTimeout(function () {
        if (id !== generation) return;
        $('flip').classList.remove('shake');
        $('inner').classList.add('on');
      }, 520);
      setTimeout(done, 1650);
    };
    im.src = img(result.n);
  }

  $('mm').addEventListener('change', function () { reset(); fillDays(); });
  $('dd').addEventListener('change', reset);
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var m = +$('mm').value, d = +$('dd').value;
    if (!m || !d) {
      ['mm','dd'].forEach(function (key) { if (!$(key).value) $(key).setAttribute('aria-invalid', 'true'); });
      $('error').textContent = L('태어난 월과 일을 골라 주세요.', 'Select your birth month and day.');
      $(m ? 'dd' : 'mm').focus();
      return;
    }
    reveal(calc(m, d));
  });
  $('againBtn').addEventListener('click', function () {
    reset();
    $('mm').focus();
  });

  // 친구에게 보내기: 카드 그림 + 글 + 주소 (생일은 안 담아요). 그림 공유가 안 되는 곳은 글과 주소만.
  // 사파리는 누른 순간에만 공유 창을 열 수 있어서, 결과가 나오면 그림 파일을 미리 만들어 둬요.
  var shareFile = null, shareFor = -1;
  async function prepShare() {
    var id = generation; shareFile = null; shareFor = -1;
    if (KAKAO || !navigator.share || !navigator.canShare || !window.File || !cur) return;
    try {
      var name = cardName(cur.n) + (EN ? C[cur.n].thEn : C[cur.n].th);
      var res = await Promise.all([load(img(cur.n)), document.fonts ? document.fonts.load('bold 48px ChosunCentennial', name + '나의올해카드').catch(function () {}) : null]);
      if (id !== generation || !cur) return;
      var c2 = document.createElement('canvas'), lang = EN;
      draw(res[0], c2, false);
      var blob = await new Promise(function (ok) { c2.toBlob(ok, 'image/png'); });
      if (id !== generation || !blob || lang !== EN) return;
      var f = new File([blob], 'KTAROT-2027-card.png', { type: 'image/png' });
      if (navigator.canShare({ files: [f] })) { shareFile = f; shareFor = id; }
    } catch (e) {}
  }
  $('shareBtn').addEventListener('click', async function () {
    if (!cur) return;
    var id = generation;
    $('msg').textContent = '';
    $('copy').hidden = true;
    var text = L(YEAR + ' 나의 올해 카드는 ‘' + cardName(cur.n) + '’! 너는 뭐 나와?', 'My ' + YEAR + ' tarot card is ' + cardName(cur.n) + '! What’s yours?');
    try {
      if (shareFile && shareFor === id) { await navigator.share({ files: [shareFile], text: text + ' ' + BASE }); return; }
      if (navigator.share) { await navigator.share({ title: L('2027 나의 올해 카드', 'My 2027 card'), text: text, url: BASE }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    if (id !== generation) return;
    try { await navigator.clipboard.writeText(text + ' ' + BASE);
      if (id !== generation) return; $('msg').textContent = L('글과 주소를 복사했어요. 메신저에 붙여 넣으세요.', 'Copied! Paste it into a message.'); }
    catch (e) {
      if (id !== generation) return;
      var copy = $('copy');
      $('msg').textContent = L('아래 글과 주소를 복사해 주세요.', 'Copy the message and link below.');
      copy.setAttribute('aria-label', L('공유할 글과 주소', 'Message and link'));
      copy.value = text + ' ' + BASE;
      copy.hidden = false;
      copy.focus(); copy.select();
    }
  });

  // 이미지로 간직하기: 피드 1080×1350 · 인스타 스토리 1080×1920
  var dlg = $('dlg'), cv = $('cv'), pic = $('pic'), save = $('save'), send = $('send'), ext = $('ext'), file = null, rev = 0, story = false, cardPic = null;
  function load(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
  function wrap(c, s, max) {
    var out = [], line = '';
    s.split(/(\s+)/).forEach(function (w) {
      if (!w || (!line && /^\s+$/.test(w))) return;
      if (c.measureText(line + w).width <= max) { line += w; return; }
      if (line.trim()) out.push(line.trim());
      line = /^\s+$/.test(w) ? '' : w;
    });
    if (line.trim()) out.push(line.trim());
    return out;
  }
  function draw(card, cnv, st) {
    var W = 1080, H = st ? 1920 : 1350, oy = st ? 250 : 0, n = cur.n;
    cnv.width = W; cnv.height = H;
    var c = cnv.getContext('2d');
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1B1262'); g.addColorStop(.6, '#120C4B'); g.addColorStop(1, '#0B0735');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    var r = c.createRadialGradient(540, 590 + oy, 60, 540, 590 + oy, 560); r.addColorStop(0, '#FFD27A40'); r.addColorStop(1, '#FFD27A00'); c.fillStyle = r; c.fillRect(0, 0, W, H);
    for (var i = 0; i < (st ? 100 : 70); i++) { var sy = (i * 151) % (H - 20) + 10; if (sy < 180 + oy && sy > oy) continue; c.fillStyle = 'rgba(255,240,200,' + (.15 + (i % 5) * .1) + ')'; var s = i % 9 ? 3 : 5; c.fillRect((i * 263) % 1060 + 10, sy, s, s); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    var txt = function (s, y, size, color, max) { c.font = 'bold ' + size + 'px ChosunCentennial, serif'; c.fillStyle = color; c.fillText(s, 540, y, max || 960); };
    txt('2  0  2  7', 82 + oy, 34, '#E8C77A');
    txt(L('나의 올해 카드', 'MY CARD OF THE YEAR'), 140 + oy, 50, '#FBE7B0');
    var ch = 720, cw = ch * card.width / card.height, cx = 540 - cw / 2, cy = 200 + oy;
    c.save(); c.shadowColor = '#FFD27A'; c.shadowBlur = 60; c.fillStyle = '#E8C77A'; c.fillRect(cx - 6, cy - 6, cw + 12, ch + 12); c.restore();
    c.drawImage(card, cx, cy, cw, ch);
    txt((EN ? 'No. ' + n + '  ' : n + '  ·  ') + cardName(n), 1000 + oy, 58, '#FBE7B0');
    c.font = 'bold 38px ChosunCentennial, serif';
    var th = EN ? C[n].thEn : C[n].th, lines = [], whole = wrap(c, th, 900);   // 문장마다 새 줄 (줄 수가 늘지 않을 때만: 한 단어만 남는 줄 막기)
    th.replace(/([.!?])\s+/g, '$1\n').split('\n').forEach(function (t) { lines = lines.concat(wrap(c, t, 900)); });
    if (lines.length > whole.length) lines = whole;
    var size = 38;
    while (lines.length > 3 && size > 20) {
      size -= 2;
      c.font = 'bold ' + size + 'px ChosunCentennial, serif';
      lines = wrap(c, th, 900);
    }
    lines.forEach(function (s, k) { txt(s, 1080 + oy + k * 54, size, '#FFF6DE'); });
    if (st) {   // 스토리: 키워드 + 보는 사람에게 권하는 말 (위아래 250px은 인스타 글자가 덮는 자리라 비워 둠)
      txt((EN ? C[n].upEn : C[n].up).split('·').map(function (k) { return k.trim(); }).join('   ·   '), 1290 + oy, 32, '#E8C77A');
      txt(L('생일만 넣으면 나의 올해 카드가 나와요', 'Enter your birthday to see your 2027 card'), 1420 + oy, 34, '#FBE7B0');
      txt('ktarot-nine.vercel.app/app/year', 1474 + oy, 30, '#E8C77Acc');
      txt('K-TAROT', 1560 + oy, 26, '#E8C77A99');
    } else txt('K-TAROT  ·  ktarot-nine.vercel.app', 1300, 26, '#E8C77Aaa');
  }
  var nativeDialog = typeof dlg.showModal === 'function';
  function cleanup() {
    rev++;
    file = null;
    pic.removeAttribute('src');
    save.removeAttribute('href');
    ext.removeAttribute('href');
    if (/^#card=/.test(location.hash)) try { history.replaceState(null, '', pageURL); } catch (e) {}
    $('saveBtn').focus();
  }
  function closeDlg() {
    if (nativeDialog) { dlg.close(); return; }
    dlg.removeAttribute('open');
    $('main').hidden = false;
    cleanup();
  }
  async function openDlg() {
    if (!cur || dlg.hasAttribute('open')) return;
    var my = ++rev; file = null;
    save.hidden = send.hidden = ext.hidden = pic.hidden = true;
    send.textContent = L('이 그림으로 공유하기', 'Share this image');
    $('dMsg').textContent = L('그림을 준비하고 있어요.', 'Preparing your image…');
    if (nativeDialog) dlg.showModal();
    else {
      dlg.classList.add('fallback');
      dlg.setAttribute('role', 'dialog');
      dlg.setAttribute('aria-modal', 'true');
      dlg.setAttribute('open', '');
      $('main').hidden = true;
    }
    dlg.scrollTop = 0;
    $('dlgX').focus();
    try {
      var name = cardName(cur.n) + (EN ? C[cur.n].thEn : C[cur.n].th);
      var res = await Promise.all([load(img(cur.n)), document.fonts ? document.fonts.load('bold 48px ChosunCentennial', name + '나의올해카드').catch(function () {}) : null]);
      if (my !== rev) return;
      cardPic = res[0];
      await build(my);
    } catch (e) {
      if (my === rev) $('dMsg').textContent = L('그림을 만들지 못했어요. 닫고 다시 해 주세요.', 'Could not make the image. Please try again.');
    }
  }
  function setFmt(s) {
    story = s;
    $('fmtFeed').setAttribute('aria-checked', String(!s)); $('fmtStory').setAttribute('aria-checked', String(s));
  }
  async function build(my) {
    save.hidden = send.hidden = ext.hidden = true; file = null;
    send.textContent = L('이 그림으로 공유하기', 'Share this image');
    try {
      draw(cardPic, cv, story);
      var url = cv.toDataURL('image/png'), fname = 'KTAROT-2027-card' + (story ? '-story' : '') + '.png';
      save.setAttribute('download', fname);
      pic.alt = cardName(cur.n) + ' — ' + $('rTh').textContent;
      pic.src = url; pic.hidden = false; cv.hidden = true;
      save.href = url; save.hidden = false;
      if (!KAKAO && navigator.share && navigator.canShare && window.File && cv.toBlob) {
        var blob = await new Promise(function (ok) { cv.toBlob(ok, 'image/png'); });
        if (my !== rev || !dlg.hasAttribute('open')) return;
        try { if (!blob) throw new Error('PNG'); file = new File([blob], fname, { type: 'image/png' }); send.hidden = !navigator.canShare({ files: [file] }); } catch (e) { send.hidden = true; }
      }
      if (IOS && !KAKAO) {
        save.hidden = true;   // 파일 앱으로 가서 '저장이 안 된다'고 느껴요
        if (!send.hidden) {
          send.textContent = L('사진 앱에 저장하기', 'Save to Photos');
          $('dMsg').textContent = L('공유 창이 열리면 ‘이미지 저장’을 눌러 주세요. 사진 앱에 들어가요. 버튼이 안 되면 그림을 길게 눌러 ‘사진 앱에 저장’을 골라 주세요.', 'In the share sheet, tap “Save Image” to add it to Photos. Or press and hold the image and choose “Save to Photos”.');
        } else $('dMsg').textContent = L('그림을 길게 누른 뒤 ‘사진 앱에 저장’을 눌러 주세요.', 'Press and hold the image, then tap “Save to Photos”.');
        return;
      }
      $('dMsg').textContent = IN_APP ? L('그림을 길게 눌러 저장해 주세요.', 'Press and hold the image to save it.') : L('저장한 뒤 사진 또는 다운로드 폴더를 확인하세요.', 'After saving, check Photos or Downloads.');
      if (KAKAO) {   // 카카오톡 안 브라우저는 내려받기를 막아요 → 기본 브라우저로 넘겨서 저장
        save.hidden = true;
        var u = BASE + '#card=' + cur.n + '&lang=' + (EN ? 'en' : 'ko');
        try { history.replaceState(null, '', u); } catch (e) {}
        ext.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(u);
        ext.textContent = L('크롬·사파리로 열어 저장하기', 'Open in browser to save'); ext.hidden = false;
        $('dMsg').textContent = L('버튼이 작동하지 않으면 카카오톡 메뉴에서 ‘다른 브라우저로 열기’를 선택해 주세요.', 'If the button doesn’t work, choose “Open in another browser” from the KakaoTalk menu.');
      }
    } catch (e) {
      if (my === rev) $('dMsg').textContent = L('그림을 만들지 못했어요. 닫고 다시 해 주세요.', 'Could not make the image. Please try again.');
    }
  }
  $('saveBtn').addEventListener('click', openDlg);
  [['fmtFeed', false], ['fmtStory', true]].forEach(function (f) {
    $(f[0]).addEventListener('click', function () {
      if (story === f[1] || !cardPic || !dlg.hasAttribute('open')) return;
      setFmt(f[1]); $('dMsg').textContent = L('그림을 다시 만들고 있어요.', 'Remaking your image…');
      build(++rev);
    });
  });
  save.addEventListener('click', function () { $('dMsg').textContent = L('다운로드 폴더를 확인해 주세요. 저장이 안 되면 그림을 길게 눌러 보세요.', 'Check Downloads. If needed, press and hold the image to save it.'); });
  send.addEventListener('click', async function () {
    if (!file) return;
    var my = rev;
    try { await navigator.share({ files: [file] }); }
    catch (e) {
      if (my === rev && e.name !== 'AbortError') $('dMsg').textContent = IOS ? L('공유 창을 열지 못했어요. 그림을 길게 누른 뒤 ‘사진 앱에 저장’을 눌러 주세요.', 'Couldn’t open the share sheet. Press and hold the image, then tap “Save to Photos”.') : L('공유하지 못했어요. 그림을 저장한 뒤 보내 주세요.', 'Couldn’t share the image. Save it first, then send it.');
    }
  });
  ext.addEventListener('click', function (e) { e.preventDefault(); location.href = ext.href; });
  $('dlgX').addEventListener('click', closeDlg);
  dlg.addEventListener('close', function () { if (!dlg.hasAttribute('open')) cleanup(); });
  dlg.addEventListener('keydown', function (e) {
    if (!nativeDialog && e.key === 'Escape') closeDlg();
  });

  $('langBtn').addEventListener('click', function () {
    EN = !EN; try { localStorage.setItem('kt.lang', EN ? 'en' : 'ko'); } catch (e) {}
    clearError();
    $('copy').hidden = true;
    $('msg').textContent = '';
    applyLang(); fillMonths(); fillDays(); paint(); prepShare();
  });

  var pageURL = location.href.split('#')[0];
  var h = /^#card=(\d{1,2})&lang=(ko|en)$/.exec(location.hash);
  var legacy = /^#d=(\d\d)(\d\d)$/.exec(location.hash);
  if (/^#(card|d)=/.test(location.hash)) try { history.replaceState(null, '', pageURL); } catch (e) {}
  if (h && C[+h[1]]) EN = h[2] === 'en';
  applyLang(); fillMonths(); fillDays();
  if (h && C[+h[1]]) reveal({ n: +h[1] }, true);
  else if (legacy) {
    var m = +legacy[1], d = +legacy[2];
    if (m >= 1 && m <= 12 && d >= 1 && d <= DAYS[m - 1]) reveal(calc(m, d), true);
  }
})();
