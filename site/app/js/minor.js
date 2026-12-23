// 마이너 아르카나 56장 모으기 (12/19).
// 타로케이·산사에서 마이너 카드를 뒤집으면 KTMN(카드 번호 22~77)로 kt.p.minor 에 적어요.
// kt.p 는 로그인하면 서버(profiles.state)에 같이 저장돼요. 컬렉션 '마이너' 탭은 KTMN.view 로 그려요.
(function () {
  var SUITS = [['w', '막대기', 'Wands'], ['c', '컵', 'Cups'], ['s', '검', 'Swords'], ['p', '동전', 'Pentacles']];
  var RS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', '견습생', '기사', '여왕', '왕'];
  var RK = ['에이스', '2', '3', '4', '5', '6', '7', '8', '9', '10', '견습생', '기사', '여왕', '왕'];

  function code(id) {
    id = id | 0;
    if (id < 22 || id > 77) return '';
    var n = id - 22, si = Math.floor(n / 14), ri = n % 14;
    return SUITS[si][0] + String(ri + 1).padStart(2, '0');
  }
  function load() { try { return JSON.parse(localStorage.getItem('kt.p') || 'null'); } catch (e) { return null; } }

  function KTMN(id) {
    var c = code(id);
    if (!c) return false;
    try {
      var p = globalThis.KTP ? KTP() : load();
      if (!p || typeof p !== 'object') return false;
      var m = p.minor && typeof p.minor === 'object' ? p.minor : {};
      var first = !m[c];
      m[c] = Math.min(999, (m[c] | 0) + 1);
      p.minor = m;
      if (globalThis.KTS) KTS(p); else localStorage.setItem('kt.p', JSON.stringify(p));
      return first;
    } catch (e) { return false; }
  }

  KTMN.code = code;
  KTMN.got = function () {
    var p = load(), m = p && p.minor && typeof p.minor === 'object' ? p.minor : {};
    return m;
  };

  // 컬렉션 화면용 그리기 값. open(그림 주소, 이름) = 크게 보기, deny() = 아직 못 찾은 카드를 눌렀을 때.
  KTMN.view = function (open, deny) {
    var m = KTMN.got(), total = 0;
    var suits = SUITS.map(function (s) {
      var got = 0;
      var cards = RS.map(function (rs, ri) {
        var c = s[0] + String(ri + 1).padStart(2, '0'), n = m[c] | 0, name = s[1] + ' ' + RK[ri];
        if (n) got++;
        return {
          rs: rs, has: !!n, no: !n, name: name,
          state: n ? n + '번 만남' : '아직 못 만났어요', act: n ? '크게 보기' : '미발견',
          bg: n ? 'url(m/t/' + c + '.webp) center / cover no-repeat #17120C' : '#17120C',
          border: n ? '#8A6A32' : '#2E2418', ink: n ? '#F1D9A0' : '#6F6555',
          aria: n ? name + ', ' + n + '번 만남' : name + ', 아직 못 만났어요',
          pick: function () { if (n) open('m/' + c + '.webp', name + (n > 1 ? ' · ' + n + '번 만남' : '')); else deny(name); }
        };
      });
      total += got;
      return { name: s[1] + ' · ' + s[2], got: String(got), cards: cards };
    });
    return { got: total, suits: suits };
  };

  window.KTMN = KTMN;
})();
