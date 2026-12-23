// 랜딩 「스물두 장의 가면」 카드 해설 + 「타로가 처음이라면」 (12/19 운영자).
// - 카드를 누르면: 가면(페이크) + 기본 얼굴(오리지널 +1) + 세계관 해설·초보 풀이(js/guide.js, 가이드북 V1.1) 모두 공개.
// - +2~+10 화풍은 봉인. 같은 휴대폰에서 앱으로 찾은 단계(localStorage kt.p.orig)까지만 그림이 풀려요.
(function () {
  var C = window.KT_CARDS, G = window.KT_GUIDE, dlg = document.getElementById('kt-card-dlg');
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var STY = ['동양화', '유화', '라인아트', '팝아트', '코믹스', '애니', 'Q애니', '페이퍼아트', '흑백', '오리지널'];
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  function found() {
    try { var p = JSON.parse(localStorage.getItem('kt.p') || 'null'); return p && p.orig && typeof p.orig === 'object' ? p.orig : {}; } catch (e) { return {}; }
  }

  // ───── 카드 해설 창 ─────
  if (C && dlg) {
    var cur = 0;
    function row(body, label, text) {
      if (!text) return;
      var p = el('p', 'kt-cd-k'); p.appendChild(el('b', null, label)); p.appendChild(document.createTextNode(' ' + text)); body.appendChild(p);
    }
    function show(n) {
      cur = (n + 22) % 22;
      var g = G && G.major ? G.major[cur] : null, name = cur + '번 ' + C.N[cur];
      $('kt-cd-no').textContent = 'NO. ' + pad(cur);
      $('kt-cd-title').textContent = name;
      $('kt-cd-fake').src = 'assets/cards/fake-' + pad(cur) + '.webp?v=2';
      $('kt-cd-fake').alt = name + ' 페이크 카드 · 가면을 쓴 모습';
      $('kt-cd-orig').src = 'assets/cards/orig1-' + pad(cur) + '.webp?v=2';
      $('kt-cd-orig').alt = name + ' 오리지널 +1 · 동양화';

      var body = $('kt-cd-body'); body.textContent = '';
      if (g) {
        body.appendChild(el('p', 'kt-cd-concept', g.concept));
        var w = el('div', 'kt-cd-world'); w.appendChild(el('span', null, '세계관')); w.appendChild(document.createTextNode(g.intent)); body.appendChild(w);
        row(body, '정방향 · 본모습', g.up);
        row(body, '역방향 · 가면', g.rv);
      } else {
        row(body, '바로', C.UP[cur]); row(body, '거꾸로', C.RV[cur]);
      }
      if (C.LN && C.LN[cur]) body.appendChild(el('p', 'kt-cd-line', '“' + C.LN[cur] + '”'));
      if (g) {
        var h = el('p', 'kt-cd-h', '초보 풀이'); body.appendChild(h);
        row(body, '사랑 · 관계', g.love);
        row(body, '일 · 진로 · 돈', g.work);
        row(body, '조심할 것', g.caution);
        row(body, '오늘 할 일', g.today);
        if (g.q && g.q.length) {
          var d = el('details', 'kt-cd-q'); d.appendChild(el('summary', null, '질문별 풀이 펼치기'));
          var t = el('table'), hr = el('tr');
          ['질문', '정방향', '역방향'].forEach(function (x) { hr.appendChild(el('th', null, x)); });
          t.appendChild(hr);
          g.q.forEach(function (r) { var tr = el('tr'); r.forEach(function (x, i) { tr.appendChild(el(i ? 'td' : 'th', null, x)); }); t.appendChild(tr); });
          d.appendChild(t);
          d.appendChild(el('p', 'kt-cd-yn', '예 / 아니오 · 정방향이면 예, 역방향이면 아니오'));
          body.appendChild(d);
        }
      }

      // +2 ~ +10 : 앱에서 찾은 단계까지만 그림
      var lv = Math.max(0, Math.min(10, found()[cur] | 0)), seal = $('kt-cd-seal'), sp = G && G.sp ? G.sp[cur] : '';
      seal.textContent = '';
      for (var k = 2; k <= 10; k++) {
        var li = el('li'), open = k <= lv && sp;
        if (open) {
          li.className = 'on';
          li.style.backgroundImage = 'url(' + sp + ')';
          li.style.backgroundPosition = ((k - 1) / 9 * 100) + '% 0';
          li.setAttribute('aria-label', '+' + k + ' ' + STY[k - 1] + ' · 찾음');
          li.appendChild(el('b', null, '+' + k));
        } else {
          li.setAttribute('aria-label', '+' + k + ' ' + STY[k - 1] + ' · 봉인');
          var ic = el('i', null, '🔒'); ic.setAttribute('aria-hidden', 'true'); li.appendChild(ic);
          li.appendChild(document.createTextNode('+' + k));
          var sn = el('span', null, STY[k - 1]); sn.setAttribute('aria-hidden', 'true'); li.appendChild(sn);
        }
        seal.appendChild(li);
      }
      $('kt-cd-sealsub').textContent = lv >= 2
        ? '+2 ~ +10 · 내가 앱에서 찾은 +' + lv + '까지 열렸어요'
        : '+2 ~ +10 · 앱에서 리아트로 하나씩 봉인이 풀려요';
    }
    function open(n) { show(n); if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', ''); }

    Array.prototype.forEach.call(document.querySelectorAll('#cards .q22'), function (t, i) {
      t.setAttribute('role', 'button');
      t.setAttribute('tabindex', '0');
      t.setAttribute('aria-label', i + '번 ' + C.N[i] + ' 카드 해설 보기');
      t.addEventListener('click', function () { open(i); });
      t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
    });
    $('kt-cd-prev').addEventListener('click', function () { show(cur - 1); });
    $('kt-cd-next').addEventListener('click', function () { show(cur + 1); });
    $('kt-cd-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.target && e.target.tagName === 'SUMMARY') return;
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
  }

  // ───── 타로가 처음이라면 ─────
  var box = $('kt-learn'), B = G && G.basics;
  if (box && B) {
    function panel(title, intro, rows, heads, openIt) {
      var d = el('details', 'kt-lp'); if (openIt) d.open = true;
      d.appendChild(el('summary', null, title));
      if (intro) d.appendChild(el('p', null, intro));
      if (rows) {
        var t = el('table');
        if (heads) { var hr = el('tr'); heads.forEach(function (x) { hr.appendChild(el('th', null, x)); }); t.appendChild(hr); }
        rows.forEach(function (r) { var tr = el('tr'); r.forEach(function (x, i) { tr.appendChild(el(i ? 'td' : 'th', null, x)); }); t.appendChild(tr); });
        d.appendChild(t);
      }
      box.appendChild(d);
    }
    panel('타로 카드는 78장이에요', '큰 흐름을 말하는 메이저 22장과, 하루하루를 말하는 마이너 56장으로 나뉘어요.', B.kinds, null, true);
    panel('바로 나오면 본모습, 거꾸로 나오면 가면', '정방향·역방향은 좋고 나쁨이 아니라 에너지의 흐름이에요. K-TAROT에서 정방향은 본모습, 역방향은 가면을 쓴 모습이에요. 예/아니오가 궁금하면 한 가지 규칙만 기억하세요: 정방향이면 예, 역방향이면 아니오.');
    panel('마이너의 네 무늬', '무늬마다 다루는 영역이 달라요.', B.suits, ['무늬', '원소', '영역']);
    panel('숫자의 기본 뜻', '숫자는 출발점이에요. 무늬와 만나면 뜻이 달라지기도 해요 (검 3은 상처, 검 9는 걱정처럼).', B.nums, ['숫자', '기본 뜻']);
    panel('궁정 카드 읽는 법', '견습생·기사·여왕·왕은 사람이나 태도로 읽어요.', B.court, ['계급', '읽는 법']);
    panel('좋은 질문 만드는 공식', '좋은 질문 = 지금 상황 + 알고 싶은 핵심 + 내가 할 수 있는 행동', B.ask, ['닫힌 질문', '열린 질문']);
    panel('카드 몇 장을 뽑을까', '처음이면 1장이나 3장부터 시작해요.', B.spreads, ['장수', '자리']);
  }
})();
