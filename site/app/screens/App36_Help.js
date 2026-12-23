/* App36_Help — tools/build_app.py 가 디자인 시안에서 만든 파일이에요. 직접 고치지 마세요. */
DC.define("App36_Help", {
  css: "body{margin:0}\na{color:inherit;text-decoration:none}\n@keyframes blink{0%,100%{opacity:.35}50%{opacity:1}}\n@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}\n@keyframes born{0%{opacity:0;transform:scale(.5) rotate(-8deg)}70%{opacity:1;transform:scale(1.08)}100%{transform:scale(1)}}\n@keyframes shake{0%,100%{transform:rotate(0)}25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}\n@keyframes glow{0%,100%{opacity:.5}50%{opacity:1}}\n.cta{width:100%;padding:17px 0;border:0;border-radius:10px;font-size:16px;font-family:inherit;cursor:pointer}\n.row{display:flex;align-items:center;gap:12px;padding:13px 14px;border-radius:10px;border:1px solid #3A2E1E;background:#17120C}\n.tog{flex:none;width:46px;height:28px;border-radius:999px;border:0;cursor:pointer;position:relative;padding:0}\n.tog i{position:absolute;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:left .2s}\n.tab{padding:8px 14px;border-radius:999px;font-size:13px;font-family:inherit;cursor:pointer}\n@keyframes zIn{from{opacity:0;transform:scale(.7) rotateY(70deg)}to{opacity:1;transform:none}}@keyframes zFade{from{opacity:0}to{opacity:1}}\n[data-ktroot]::-webkit-scrollbar{display:none}[data-ktroot]{scrollbar-width:none}\n@keyframes tapHint{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(-4px)}}\nh1,h2,h3,h4,p,span,a,button,strong,li,label,div{word-break:keep-all}@keyframes tjFlick{0%,100%{opacity:.75}50%{opacity:1}}@keyframes tjBreath{0%{transform:scale(.6);opacity:.4}45%{transform:scale(1.08);opacity:1}100%{transform:scale(.95);opacity:.85}}@keyframes tjSh1{0%,100%{transform:translateX(0) rotate(0)}50%{transform:translateX(-58px) rotate(-12deg)}}@keyframes tjSh2{0%,100%{transform:translateX(0) rotate(0)}50%{transform:translateX(58px) rotate(12deg)}}@keyframes tjFlip{0%{opacity:0;filter:brightness(2)}100%{opacity:1;filter:none}}@keyframes olIn{0%{opacity:0;filter:blur(4px)}100%{opacity:1;filter:none}}",
  tpl: "<a href=\"App23_Charge.dc.html\" data-nosnd aria-label=\"내 쿠키 {{ktCk}}개 · 충전하기\" style=\"position:fixed;top:12px;right:12px;z-index:95;display:flex;align-items:center;gap:6px;padding:3px 10px 3px 4px;border-radius:999px;background:rgba(14,11,8,.78);border:1px solid #8A6A32;color:#F1D9A0;font-family:ChosunCentennial,serif;font-size:12.5px;line-height:1;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.35)\"><span aria-hidden=\"true\" style=\"width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F6E2A8,#B8892F);display:inline-flex;align-items:center;justify-content:center;color:#2A1A0A;font-size:10px\">◆</span>{{ktCk}}<span aria-hidden=\"true\" style=\"margin-left:2px;color:#D9B26A;font-size:13px\">＋</span></a>\n\n<div data-ktnav style=\"width:390px;height:844px;position:relative;overflow:hidden;display:flex;flex-direction:column;background:#0E0B08\"><div data-ktroot style=\"width:390px;height:774px;flex:none;position:relative;overflow-y:auto;overflow-x:hidden;font-family:ChosunCentennial,serif;color:#F3EAD8;background:radial-gradient(circle at 80% 6%,rgba(255,186,92,.18),transparent 36%),linear-gradient(180deg,#14100B,#0B0907)\">\n<div style=\"padding:48px 20px 28px;box-sizing:border-box;min-height:100%\">\n<div style=\"display:flex;align-items:center;gap:10px\">\n<a href=\"App20_MyPage.dc.html\" aria-label=\"마이페이지로\" style=\"width:34px;height:34px;border-radius:50%;border:1px solid #6B5530;display:flex;align-items:center;justify-content:center\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#F1D9A0\" stroke-width=\"2\" aria-hidden=\"true\"><path d=\"M15 5l-7 7 7 7\"/></svg></a>\n<p style=\"margin:0;font-family:Cinzel,serif;font-size:12px;letter-spacing:.3em;color:#D9B26A\">HELP · 고객센터</p>\n</div>\n<h1 style=\"margin:16px 0 0;font-weight:500;font-size:25px;line-height:1.3\">무엇을 도와드릴까요?</h1>\n<p style=\"margin:6px 0 0;font-size:13.5px;line-height:1.6;color:#CFC3AA\">안내자 스타가 먼저 답해요. 해결이 안 되면 담당자가 이어서 도와드려요.</p>\n\n<div role=\"tablist\" aria-label=\"고객센터\" style=\"margin-top:16px;display:flex;border-bottom:1px solid #3A2E1E\">\n<sc-for list=\"{{tabs}}\" as=\"t\" hint-placeholder-count=\"2\"><button type=\"button\" role=\"tab\" aria-selected=\"{{t.on}}\" onClick=\"{{t.go}}\" style=\"flex:1;padding:11px 0;border:0;background:none;font-family:inherit;font-size:15px;cursor:pointer;color:{{t.c}};border-bottom:2px solid {{t.b}}\">{{t.name}}</button></sc-for>\n</div>\n\n<sc-if value=\"{{isChat}}\" hint-placeholder-val=\"{{true}}\">\n<div role=\"log\" aria-live=\"polite\" aria-label=\"상담 대화\" style=\"margin-top:14px;display:grid;gap:12px\">\n<sc-for list=\"{{log}}\" as=\"m\" hint-placeholder-count=\"3\">\n<div style=\"display:flex;gap:8px;align-items:flex-end;justify-content:{{m.jc}};animation:rise .3s ease\">\n<sc-if value=\"{{m.bot}}\" hint-placeholder-val=\"{{true}}\"><img src=\"b/86c67965bcba1666752a4b96d27d408a.webp\" alt=\"\" aria-hidden=\"true\" style=\"flex:none;width:34px;height:42px;object-fit:contain;object-position:top\"></sc-if>\n<div style=\"max-width:84%;padding:11px 13px;border-radius:{{m.rad}};background:{{m.bg}};border:1px solid {{m.bd}};color:{{m.fg}};font-size:14.5px;line-height:1.6;white-space:pre-line\">{{m.text}}\n<sc-if value=\"{{m.hasLinks}}\" hint-placeholder-val=\"{{false}}\"><span style=\"display:flex;flex-wrap:wrap;gap:6px;margin-top:9px\"><sc-for list=\"{{m.links}}\" as=\"l\" hint-placeholder-count=\"1\"><a href=\"{{l.href}}\" style=\"padding:6px 11px;border-radius:999px;border:1px solid #B8892F;background:#FFF6E2;color:#5A3A12;font-size:13px;text-decoration:none;white-space:nowrap\">{{l.name}} ›</a></sc-for></span></sc-if>\n</div>\n</div>\n</sc-for>\n<sc-if value=\"{{typing}}\" hint-placeholder-val=\"{{false}}\"><div style=\"display:flex;gap:8px;align-items:flex-end\"><img src=\"b/86c67965bcba1666752a4b96d27d408a.webp\" alt=\"\" aria-hidden=\"true\" style=\"flex:none;width:34px;height:42px;object-fit:contain;object-position:top\"><span aria-label=\"답을 쓰는 중\" style=\"padding:12px 16px;border-radius:14px 14px 14px 3px;background:#FFFBF2;border:1px solid #C9A24A;color:#8A6A32;font-size:16px;letter-spacing:.2em;animation:blink 1s infinite\">···</span></div></sc-if>\n</div>\n\n<sc-if value=\"{{formOn}}\" hint-placeholder-val=\"{{false}}\">\n<section aria-label=\"문의 남기기\" style=\"margin-top:14px;padding:14px;border-radius:14px;border:1px solid #8A6A32;background:#17120C;animation:rise .3s ease\">\n<p style=\"margin:0;font-size:14px;color:#F1D9A0\">문의 남기기</p>\n<div style=\"margin-top:10px;display:grid;grid-template-columns:repeat(2,1fr);gap:6px\">\n<sc-for list=\"{{kinds}}\" as=\"k\" hint-placeholder-count=\"4\"><button type=\"button\" aria-pressed=\"{{k.on}}\" onClick=\"{{k.go}}\" style=\"padding:10px 4px;border-radius:10px;font-family:inherit;font-size:13.5px;cursor:pointer;border:1px solid {{k.bd}};background:{{k.bg}};color:{{k.c}}\">{{k.name}}</button></sc-for>\n</div>\n<sc-if value=\"{{needOrder}}\" hint-placeholder-val=\"{{false}}\"><label style=\"display:block;margin-top:12px;font-size:13px;color:#D9B26A\">결제 정보\n<input type=\"text\" onChange=\"{{setOrder}}\" value=\"{{order}}\" maxlength=\"60\" placeholder=\"주문번호, 또는 결제한 날짜·시각·금액\" style=\"display:block;margin-top:6px;width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #6B5530;border-radius:10px;background:#0E0B08;color:#F3EAD8;font-size:15px;font-family:inherit\"></label></sc-if>\n<label style=\"display:block;margin-top:12px;font-size:13px;color:#D9B26A\">내용\n<textarea onChange=\"{{setText}}\" rows=\"4\" maxlength=\"500\" placeholder=\"{{ph}}\" style=\"display:block;margin-top:6px;width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #6B5530;border-radius:10px;background:#0E0B08;color:#F3EAD8;font-size:15px;line-height:1.55;font-family:inherit;resize:vertical\">{{text}}</textarea></label>\n<p style=\"margin:8px 0 0;font-size:12px;line-height:1.5;color:#9C8F76\">비밀번호나 카드 번호는 적지 마세요. 담당자도 묻지 않아요.</p>\n<div style=\"margin-top:12px;display:flex;gap:8px\">\n<button type=\"button\" onClick=\"{{closeForm}}\" style=\"flex:none;padding:12px 16px;border-radius:10px;border:1px solid #4A3A24;background:none;color:#CFC3AA;font-family:inherit;font-size:14px;cursor:pointer\">닫기</button>\n<button type=\"button\" onClick=\"{{submit}}\" style=\"flex:1;padding:12px 0;border-radius:10px;border:0;background:linear-gradient(90deg,#B8892F,#F1D9A0);color:#2A1A0C;font-family:inherit;font-size:15px;cursor:pointer\">문의 보내기</button>\n</div>\n<sc-if value=\"{{msgOn}}\" hint-placeholder-val=\"{{false}}\"><p role=\"status\" style=\"margin:10px 0 0;font-size:13px;text-align:center;color:{{msgC}}\">{{msg}}</p></sc-if>\n</section>\n</sc-if>\n\n<div style=\"margin-top:14px;display:flex;flex-wrap:wrap;gap:6px\">\n<sc-for list=\"{{chips}}\" as=\"c\" hint-placeholder-count=\"6\"><button type=\"button\" onClick=\"{{c.go}}\" style=\"padding:8px 12px;border-radius:999px;border:1px solid #6B5530;background:#17120C;color:#F1D9A0;font-family:inherit;font-size:13.5px;cursor:pointer\">{{c.name}}</button></sc-for>\n</div>\n<form onSubmit=\"{{ask}}\" style=\"margin-top:12px;display:flex;gap:8px\">\n<label style=\"flex:1;min-width:0\"><span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)\">궁금한 점 입력</span><input type=\"text\" onChange=\"{{setQ}}\" value=\"{{q}}\" maxlength=\"120\" placeholder=\"궁금한 점을 적어 보세요 (예: 환불)\" style=\"width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid #6B5530;border-radius:999px;background:#17120C;color:#F3EAD8;font-size:15px;font-family:inherit\"></label>\n<button type=\"submit\" aria-label=\"보내기\" style=\"flex:none;width:46px;height:46px;border-radius:50%;border:0;background:linear-gradient(140deg,#E9C877,#B8892F);color:#1D140A;font-size:18px;cursor:pointer\">↑</button>\n</form>\n<span data-cs-end aria-hidden=\"true\"></span>\n</sc-if>\n\n<sc-if value=\"{{isMine}}\" hint-placeholder-val=\"{{false}}\">\n<div style=\"animation:rise .3s ease\">\n<sc-if value=\"{{noMine}}\" hint-placeholder-val=\"{{false}}\"><p style=\"margin:28px 0 0;text-align:center;font-size:14px;line-height:1.7;color:#9C8F76\">아직 남긴 문의가 없어요.<br>상담에서 「사람에게 문의」를 누르면 남길 수 있어요.</p></sc-if>\n<div style=\"margin-top:14px;display:grid;gap:8px\">\n<sc-for list=\"{{mine}}\" as=\"m\" hint-placeholder-count=\"2\"><div style=\"padding:13px 14px;border-radius:12px;border:1px solid #3A2E1E;background:#17120C\"><div style=\"display:flex;justify-content:space-between;gap:10px;font-size:12.5px;color:#9C8F76\"><span>{{m.kind}} · {{m.at}} · {{m.id}}</span><span style=\"flex:none;padding:2px 8px;border-radius:999px;font-size:12px;color:{{m.stC}};border:1px solid {{m.stC}}\">{{m.st}}</span></div><p style=\"margin:6px 0 0;font-size:14px;line-height:1.55;color:#E6D8BC;white-space:pre-line\">{{m.text}}</p><sc-if value=\"{{m.hasAns}}\" hint-placeholder-val=\"{{false}}\"><div style=\"margin-top:10px;padding:10px 12px;border-radius:10px;background:#FFFBF2;color:#1D2445;font-size:14px;line-height:1.6;white-space:pre-line\"><span style=\"display:block;font-size:12px;color:#B3261E\">담당자 답변 · {{m.ansAt}}</span>{{m.ans}}</div></sc-if></div></sc-for>\n</div>\n</div>\n</sc-if>\n</div>\n</div>\n\n<nav aria-label=\"하단 메뉴\" style=\"flex:none;height:70px;box-sizing:border-box;padding:9px 14px 0;background:#0E0B08;border-top:1px solid #3A2E1E;display:flex;justify-content:space-between;align-items:flex-start;font-family:ChosunCentennial,serif;position:relative;z-index:50\"><a href=\"App3_Home.dc.html\" style=\"position:relative;color:#B9AC92;padding:4px 6px;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:46px;text-decoration:none;font-size:11px\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#B9AC92\" stroke-width=\"1.6\" aria-hidden=\"true\"><path d=\"M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z\"/><path d=\"M18.5 15.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z\"/></svg>운세</a><a href=\"App38_Mission.dc.html\" style=\"position:relative;color:#B9AC92;padding:4px 6px;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:46px;text-decoration:none;font-size:11px\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#B9AC92\" stroke-width=\"1.6\" aria-hidden=\"true\"><path d=\"M5 21V4\"/><path d=\"M5 4h12l-2.5 4L17 12H5\"/></svg>미션</a><a href=\"App8_Collection.dc.html\" aria-label=\"컬렉션\" style=\"position:relative;z-index:30;margin-top:-24px;width:60px;height:60px;border-radius:50%;background:linear-gradient(140deg,#E9C877,#B8892F);border:3px solid #0E0B08;box-shadow:0 8px 18px rgba(0,0,0,.45);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#1D140A;font-size:11px;gap:2px;text-decoration:none\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#1D140A\" stroke-width=\"1.6\" aria-hidden=\"true\"><rect x=\"5\" y=\"3\" width=\"10\" height=\"15\" rx=\"1.5\"/><path d=\"M9 21h8a2 2 0 0 0 2-2V7\"/></svg>컬렉션</a><a href=\"App7_Shop.dc.html\" style=\"position:relative;color:#B9AC92;padding:4px 6px;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:46px;text-decoration:none;font-size:11px\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#B9AC92\" stroke-width=\"1.6\" aria-hidden=\"true\"><path d=\"M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2\"/></svg>상점</a><a href=\"App20_MyPage.dc.html\" style=\"position:relative;color:#B9AC92;padding:4px 6px;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:46px;text-decoration:none;font-size:11px\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#B9AC92\" stroke-width=\"1.6\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c1-4 4-6 8-6s7 2 8 6\"/></svg>마이</a></nav>\n</div>",
  make: function (DCLogic) { return class Component extends DCLogic {







  static _kw = (globalThis.KTW = {
    cfg() { try { return globalThis.KTC ? globalThis.KTC() : {}; } catch (e) { return {}; } },
    int(v) { v = Math.floor(Number(v)); return isFinite(v) ? v : 0; },
    norm(p) {
      if (!p || typeof p !== 'object') return p;
      if (!Array.isArray(p.led)) p.led = [];
      if (!Array.isArray(p.ord)) p.ord = [];
      if (typeof p.wf !== 'number' || typeof p.wp !== 'number') { const c = Math.max(0, this.int(p.cookies)); p.wf = c; p.wp = 0; if (c > 0) p.led.unshift({ id: 'L0', at: Date.now(), k: 'open', n: c, f: c, p: 0, why: '이전 잔액 이월 (무료로 분류)', ref: '', bf: c, bp: 0 }); }
      p.wf = this.int(p.wf); p.wp = this.int(p.wp); p.deep = Math.max(0, this.int(p.deep)); p.box = Math.max(0, this.int(p.box));
      p.cookies = p.wf + p.wp; return p;
    },
    log(p, e) { p.cookies = p.wf + p.wp; e.at = Date.now(); p.lseq = (p.lseq || p.led.length) + 1; e.id = 'L' + e.at.toString(36) + '-' + p.lseq.toString(36); e.bf = p.wf; e.bp = p.wp; e.box = p.box || 0; e.deep = p.deep || 0; p.led.unshift(e); if (p.led.length > 3000) { p.led.slice(3000).forEach((x) => { p.ledF = (p.ledF || 0) + (x.f || 0); p.ledP = (p.ledP || 0) + (x.p || 0); }); p.led.length = 3000; } return e; },
    earn(p, n, why, ref) { this.norm(p); n = this.int(n); if (n <= 0) return false; p.wf += n; this.log(p, { k: 'earn', n, f: n, p: 0, why: why || '적립', ref: ref || '' }); return true; },
    charge(p, o) {
      this.norm(p); const n = this.int(o.n), b = Math.max(0, this.int(o.bonus)), price = this.int(o.price);
      if (n <= 0 || price <= 0 || !o.id || p.ord.some((x) => x.id === o.id)) return false;
      const d = Math.max(0, this.int(o.deep)), bx = Math.max(0, this.int(o.box));
      p.wp += n; p.wf += b; p.deep += d; p.box += bx; if (o.first) p.firstPaid = 1; p.paid = true;
      if (o.cheer > 0) { p.cheer = Math.max(this.int(p.cheer), this.int(o.cheer)); p.cheerName = o.cheerName || p.cheerName || ''; }
      if (o.founder) p.founder = true;
      p.oseq = this.int(p.oseq) + 1; p.ord.unshift({ id: o.id, seq: p.oseq, at: Date.now(), price, n, bonus: b, used: 0, st: 'paid', first: !!o.first, deep: d, box: bx, method: o.method || '', coupon: !!o.coupon, cheer: this.int(o.cheer), founder: !!o.founder, name: o.name || '' });
      this.log(p, { k: 'charge', n: n + b, f: b, p: n, won: price, why: (o.name ? o.name + ' · ' : '') + (o.coupon ? '쿠폰 · ' : '') + (o.first ? '첫 결제 특가 · ' : '') + '쿠키 ' + n + (b ? ' + 보너스 ' + b : '') + (d ? ' · 속마음 이용권 ' + d : '') + (bx ? ' · 가면 상자 이용권 ' + bx : ''), ref: o.id });
      return true;
    },
    can(p, n) { this.norm(p); return p.wf + p.wp >= this.int(n); },
    rnd() { return !!this.cfg().paidRandomOff; },
    canFree(p, n) { this.norm(p); return p.wf >= this.int(n); },
    spend(p, n, why, ref, freeOnly) {
      this.norm(p); n = this.int(n); if (n <= 0) return false; if (p.wf + p.wp < n) return false; if (freeOnly && p.wf < n) return false;
      let f, q; if (freeOnly) { f = n; q = 0; } else if (this.cfg().spendOrder === 'paid') { q = Math.min(p.wp, n); f = n - q; } else { f = Math.min(p.wf, n); q = n - f; }
      p.wf -= f; p.wp -= q;
      let r = q; p.ord.filter((o) => o.st === 'paid' && o.used < o.n).sort((a, b) => (a.seq || a.at) - (b.seq || b.at)).forEach((o) => { if (r <= 0) return; const t = Math.min(o.n - o.used, r); o.used += t; r -= t; });
      this.log(p, { k: 'spend', n: -n, f: -f, p: -q, why: why || '사용', ref: ref || '' }); return true;
    },
    useTicket(p, key, why) { this.norm(p); if ((p[key] || 0) <= 0) return false; p[key] -= 1; this.log(p, { k: 'ticket', n: 0, f: 0, p: 0, why: why || (key === 'box' ? '가면 상자 이용권 사용' : '속마음 풀이 이용권 사용'), ref: key }); return true; },
    refundInfo(p, id) {
      this.norm(p); const o = p.ord.find((x) => x.id === id); if (!o) return null; const C = this.cfg();
      if (o.pass) { const dd = this.int(C.refundDays || 7), inT = Date.now() - o.at <= dd * 86400000; const intact = o.used === 0 && p.wp >= o.n && p.box >= (o.box || 0) && this.int(p.unknown) >= (o.unk || 0) && this.int(p.coupon) >= (o.cpn || 0) && this.int(p.origPick) >= (o.card || 0); let w = ''; if (o.st !== 'paid') w = '이미 환불했어요'; else if (!inT) w = dd + '일이 지났어요'; else if (!intact) w = '패스 혜택을 이미 사용했어요'; return { o, pass: true, left: o.n, inTime: inT, gross: o.passWon, deduct: 0, won: o.passWon, bonusBack: 0, deepBack: 0, boxBack: o.box || 0, ok: !w, why: w }; }
      const days = this.int(C.refundDays || 7), left = o.n - o.used, inTime = Date.now() - o.at <= days * 86400000;
      const bonusBack = Math.min(o.bonus, p.wf), bonusShort = o.bonus - bonusBack;
      const deepBack = o.first ? Math.min(o.deep, p.deep) : 0, boxBack = o.first ? Math.min(o.box, p.box) : 0;
      const tixShort = o.first ? (o.deep - deepBack) * this.int(C.deepCost || 15) + (o.box - boxBack) * this.int(C.boxCost || 30) : 0;
      const unit = o.price / o.n, gross = Math.round(unit * left), deduct = Math.round(unit * (bonusShort + tixShort));
      const won = Math.max(0, gross - deduct);
      let why = ''; if (o.coupon) why = '쿠폰은 산 곳에서 환불해요'; else if (o.st !== 'paid') why = '이미 환불했어요'; else if (!inTime) why = days + '일이 지났어요'; else if (left <= 0) why = '쿠키를 모두 썼어요'; else if (p.wp < left) why = '유료 잔액이 부족해요'; else if (won <= 0) why = '보너스·이용권 사용분을 빼면 돌려받을 금액이 없어요';
      return { o, left, inTime, gross, deduct, won, bonusBack, deepBack, boxBack, ok: !why, why };
    },
    refund(p, id, reason) {
      const r = this.refundInfo(p, id); if (!r || !r.ok) return null; const o = r.o;
      if (r.pass) { const t = Date.now(); p.wp -= o.n; p.box -= (o.box || 0); p.unknown = this.int(p.unknown) - (o.unk || 0); p.coupon = this.int(p.coupon) - (o.cpn || 0); p.origPick = this.int(p.origPick) - (o.card || 0); if (p.pass && p.pass.ref === o.id) { p.pass.end = t; p.pass.cancel = true; } const sb = (p.subs || []).find((x) => x.id === o.id); if (sb) { sb.st = 'refund'; sb.end = t; } o.st = 'refund'; o.refundWon = r.won; o.refundCk = o.n; o.refundAt = t; o.reason = reason || ''; this.log(p, { k: 'refund', n: -o.n, f: 0, p: -o.n, won: -r.won, why: o.passName + ' 환불 · ' + (reason || '사유 없음'), ref: id }); return r.won; }
      p.wp -= r.left; p.wf -= r.bonusBack; p.deep -= r.deepBack; p.box -= r.boxBack; if (o.founder) p.founder = false;
      o.st = 'refund'; o.refundWon = r.won; o.refundCk = r.left; o.refundAt = Date.now(); o.reason = reason || '';
      this.log(p, { k: 'refund', n: -(r.left + r.bonusBack), f: -r.bonusBack, p: -r.left, won: -r.won, why: '환불 · ' + (reason || '사유 없음') + (r.deduct ? ' · 보너스·이용권 사용분 ' + r.deduct.toLocaleString('ko-KR') + '원 차감' : ''), ref: id });
      return r.won;
    },
    check(p) {
      this.norm(p); const E = []; let f = p.ledF || 0, q = p.ledP || 0;
      p.led.forEach((e) => { f += e.f || 0; q += e.p || 0; if (e.k === 'spend' && ((e.f || 0) > 0 || (e.p || 0) > 0)) E.push('사용 기록이 잔액을 늘렸어요 (' + e.id + ')'); });
      if (f !== p.wf) E.push('무료 쿠키: 장부 합계 ' + f + ' ≠ 잔액 ' + p.wf);
      if (q !== p.wp) E.push('유료 쿠키: 장부 합계 ' + q + ' ≠ 잔액 ' + p.wp);
      const left = p.ord.filter((o) => o.st === 'paid').reduce((a, o) => a + (o.n - o.used), 0);
      if (left !== p.wp) E.push('결제 건별 남은 유료 쿠키 ' + left + ' ≠ 유료 잔액 ' + p.wp);
      if (p.wf < 0 || p.wp < 0) E.push('잔액이 음수예요');
      if (p.cookies !== p.wf + p.wp) E.push('표시 잔액이 무료+유료와 달라요');
      const ids = {}; p.ord.forEach((o) => { if (ids[o.id]) E.push('결제 번호 중복 ' + o.id); ids[o.id] = 1; });
      return E;
    },
    passOf(p) { this.norm(p); const P = p.pass; if (!P || !(P.end > Date.now())) return null; const T = (this.cfg().passes || [])[P.tier]; return T ? Object.assign({ idx: P.tier }, T, { end: P.end, cancel: !!P.cancel, lastDay: P.lastDay || '' }) : null; },
    subscribe(p, tier, price, method) {
      this.norm(p); const T = (this.cfg().passes || [])[tier]; if (!T) return false; const now = Date.now(), id = 'PS-' + now.toString(36).toUpperCase() + '-' + (this.int(p.oseq) + 1), won = this.int(price);
      const ck = Math.max(0, this.int(T.nowCk)), bx = Math.max(0, this.int(T.nowBox)), un = Math.max(0, this.int(T.unknownM)), cp = Math.max(0, this.int(T.couponM)), cd = Math.max(0, this.int(T.cardM));
      p.subs = Array.isArray(p.subs) ? p.subs : []; p.subs.unshift({ id, tier, name: T.name, price: won, at: now, end: now + 30 * 86400000, method: method || '' });
      p.pass = { tier, start: now, end: now + 30 * 86400000, lastDay: '', week: '', cancel: false, stamps: 0, stampDone: false, ref: id };
      p.unknown = this.int(p.unknown) + un; p.coupon = this.int(p.coupon) + cp; p.origPick = this.int(p.origPick) + cd; p.box += bx; p.wp += ck; p.paid = true;
      p.oseq = this.int(p.oseq) + 1; p.ord.unshift({ id, seq: p.oseq, at: now, price: 0, passWon: won, pass: true, passName: T.name, n: ck, bonus: 0, used: 0, st: 'paid', first: false, deep: 0, box: bx, unk: un, cpn: cp, card: cd, method: method || '' });
      this.log(p, { k: 'pass', n: ck, f: 0, p: ck, won, why: T.name + ' 결제 · 30일 · 쿠키 ' + ck + (bx ? ' · 가면 상자 ' + bx : '') + (un ? ' · 리아트 보호 ' + un : '') + (cp ? ' · 상담 할인권 ' + cp : '') + (cd ? ' · 한정 카드 ' + cd : ''), ref: id });
      return { ck, box: bx, unknown: un, coupon: cp, card: cd };
    },
    passClaim(p) {
      const T = this.passOf(p); if (!T) return null; const d = new Date(), day = d.toDateString(); if (p.pass.lastDay === day) return null;
      const j = new Date(d.getFullYear(), 0, 1), wk = d.getFullYear() + '-' + Math.ceil(((d - j) / 86400000 + j.getDay() + 1) / 7);
      const goal = Math.max(0, this.int(T.stampGoal)), got = { ck: 0, box: 0, deep: 0, stamp: 0, goal, card: 0, fortune: this.int(T.fortune) };
      if (this.int(T.daily) > 0) { this.earn(p, T.daily, T.name + ' 출석 보상', 'pass'); got.ck = this.int(T.daily); }
      if (p.pass.week !== wk) { p.pass.week = wk; const bx = this.int(T.boxW), dp = this.int(T.deepW); if (bx || dp) { p.box += bx; p.deep += dp; got.box = bx; got.deep = dp; this.log(p, { k: 'ticket', n: 0, f: 0, p: 0, why: T.name + ' 이번 주 혜택 · 상자 ' + bx + ' · 속마음 ' + dp, ref: 'pass' }); } }
      p.pass.stamps = this.int(p.pass.stamps) + 1; got.stamp = p.pass.stamps;
      if (goal > 0 && !p.pass.stampDone && p.pass.stamps >= goal) { p.pass.stampDone = true; const c = Math.max(0, this.int(T.stampCard)); p.origPick = this.int(p.origPick) + c; got.card = c; this.log(p, { k: 'ticket', n: 0, f: 0, p: 0, why: T.name + ' 출석 도장 ' + goal + '일 달성 · 한정 카드 ' + c, ref: 'pass' }); }
      p.pass.lastDay = day; return got;
    }
  }, 0);

  static _kc = (globalThis.KTC_DEF = { firstOn: 1, firstPrice: 3300, firstCookies: 50, firstDeep: 1, firstBox: 1, packs: [[30, 0, 3300], [100, 5, 9900], [300, 30, 29000], [1000, 150, 95000]], passPrice: 9900, capAll: 500000, capMinor: 70000, oPrice: 150, oLimit: 3, cPrice: 990, cSlot: 22, fortuneFree: 1, fortuneCost: 3, deepCost: 6, card3Cost: 30, card5Cost: 50, sajuCost: 59, reartCost: 9, boxCost: 30, wishCost: 30, spendOrder: 'free', refundDays: 7, misFake: 1, misCookie: 0, hitReward: 3, streakDays: 3, giftBox: 1, giftCookie: 20, giftFake: 0, findDaily: 3, findCookie: 2, hintCost: 3, findLvDaily: 3, findOpenCost: 3, findTimeCost: 3, findBrushPct: 5, quickCost: 3, tjCost: 9, tjExtra: 3, tjFree: 1, tjDaily: 3, bugOn: 1, bugStart: '2026-12-23', bugEnd: '2026-12-31', bugCkTypo: 5, bugCkBug: 10, bugCkBig: 20, bugCoffeeMax: 100, bugChickenMax: 20, bugGiftCap: 50000, bugDayMax: 10, bugDrawN: 5, coffeeWon: 4500, chickenWon: 23000, bugAltCoffee: 40, bugAltChicken: 200, gosaCk: [3, 6, 9, 30], sales: [{ name: '정미년 사주 특가', pct: 34, targets: ['saju'], start: '2027-01-01T00:00', end: '2027-02-10T00:00', on: 1 }], passes: [{ name: '길손 패스', price: 9900, nowCk: 150, nowBox: 0, daily: 0, fortune: 1, deepW: 0, boxW: 0, unknownM: 0, couponM: 0, cardM: 0, stampGoal: 0, stampCard: 0 }, { name: '단골 패스', price: 19900, nowCk: 300, nowBox: 4, daily: 0, fortune: 1, deepW: 2, boxW: 0, unknownM: 1, couponM: 0, cardM: 0, stampGoal: 0, stampCard: 0 }, { name: '황제 코스', price: 39900, nowCk: 600, nowBox: 8, daily: 0, fortune: 2, deepW: 7, boxW: 0, unknownM: 3, couponM: 0, cardM: 0, stampGoal: 0, stampCard: 0 }] , cheers: [{ name: '등불 응원', price: 3300, ck: 30 }, { name: '연등 응원', price: 9900, ck: 100 }, { name: '대들보 응원', price: 29000, ck: 320 }], gosaStart: '2027-01-01', gosaDays: 30, gosaShowMin: 100, founderOn: 1, founderPrice: 9900, founderCk: 210, founderEnd: '2027-01-01', cheerOn: 1, paidRandomOff: 1, cardBacks: { original: 'b/29eefb38118c5446d3d99ed2ed0bcc31.webp', fake: 'b/e732ebcd3140968ffdd47af77b118234.webp' }}, globalThis.KTC = function () { let c = {}; try { c = JSON.parse(localStorage.getItem('kt.cfg') || '{}') || {}; } catch (e) {} const r = Object.assign({}, globalThis.KTC_DEF, c); if (Array.isArray(c.passes)) r.passes = (globalThis.KTC_DEF.passes || []).map(function (d, i) { const s = c.passes[i]; return Object.assign({}, d, s ? (s.nowCk != null ? s : { name: s.name || d.name, price: s.price || d.price }) : {}); }); return r; }, globalThis.KTSALE = function (tg) { const c = globalThis.KTC(), now = Date.now(); let best = null; (c.sales || []).forEach(function (s) { if (!s || !s.on || !(s.pct > 0) || (s.targets || []).indexOf(tg) < 0) return; const a = s.start ? new Date(s.start).getTime() : 0, b = s.end ? new Date(s.end).getTime() : Infinity; if (now >= a && now < b && (!best || s.pct > best.pct)) best = { pct: Math.min(90, s.pct | 0), name: s.name || '세일', end: s.end || '' }; }); return best; }, globalThis.KTPR = function (tg, base, unit) { base = Number(base) || 0; const s = globalThis.KTSALE(tg); if (!s) return { v: base, base: base, pct: 0, on: false, name: '', end: '' }; const v = unit === 'won' ? Math.max(100, Math.round(base * (100 - s.pct) / 10000) * 100) : Math.max(Math.min(3, base), Math.round(base * (100 - s.pct) / 100)); return { v: v, base: base, pct: s.pct, on: v < base, name: s.name, end: s.end }; }, globalThis.KTCS = function (c) { try { localStorage.setItem('kt.cfg', JSON.stringify(c)); } catch (e) {} }, 0);
  static _kt = (globalThis.KTP = function () { let p = null; try { p = JSON.parse(localStorage.getItem('kt.p') || 'null'); } catch (e) {} if (!p || typeof p !== 'object') { let d = 11; try { const v = JSON.parse(localStorage.getItem('kt.destiny') || 'null'); if (v && typeof v.n === 'number') d = v.n; } catch (e) {} p = { cookies: 0, fake: {}, orig: {}, unknown: 0, days: 1, pity: 0, got: '', destiny: d, nick: '새 여행자' }; p.fake[d] = 1; } return globalThis.KTW ? globalThis.KTW.norm(p) : p; }, globalThis.KTS = function (p) { try { if (globalThis.KTW) globalThis.KTW.norm(p); localStorage.setItem('kt.p', JSON.stringify(p)); try { window.dispatchEvent(new Event('kt:p')); } catch (x) {} } catch (e) {} }, 0);


  static _bug = (globalThis.KTB = {
    get() { let b = null; try { b = JSON.parse(localStorage.getItem('kt.bug') || 'null'); } catch (e) {} if (!b || typeof b !== 'object') b = {}; if (!Array.isArray(b.list)) b.list = []; if (!Array.isArray(b.cp)) b.cp = []; b.seq = b.seq | 0; return b; },
    set(b) { try { if (b.list.length > 500) b.list.length = 500; localStorage.setItem('kt.bug', JSON.stringify(b)); try { window.dispatchEvent(new Event('kt:p')); } catch (x) {} return true; } catch (e) { return false; } },
    uid() { try { let u = localStorage.getItem('kt.uid'); if (!u) { u = Math.random().toString(36).slice(2, 10); localStorage.setItem('kt.uid', u); } return u; } catch (e) { return 'x'; } },
    day(t) { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
    cfg(C) { const n = (k, d) => (C[k] != null && C[k] !== '' && !isNaN(Number(C[k])) ? Math.max(0, Number(C[k])) : d); return { on: C.bugOn == null ? 1 : (C.bugOn ? 1 : 0), start: C.bugStart || '2026-12-23', end: C.bugEnd || '2026-12-31', ckTypo: n('bugCkTypo', 5), ckBug: n('bugCkBug', 10), ckBig: n('bugCkBig', 20), coffeeMax: n('bugCoffeeMax', 100), chickenMax: n('bugChickenMax', 20), cap: n('bugGiftCap', 50000), dayMax: n('bugDayMax', 10), drawN: n('bugDrawN', 5), coffeeWon: n('coffeeWon', 4500), chickenWon: n('chickenWon', 23000), altCoffee: n('bugAltCoffee', 40), altChicken: n('bugAltChicken', 200) }; },
    used(b, kind) { return b.cp.filter((c) => c.kind === kind && c.st !== 'alt').length; },
    won(b, uid, F) { return b.cp.filter((c) => c.uid === uid && c.st !== 'alt').reduce((s, c) => s + (c.kind === 'coffee' ? F.coffeeWon : F.chickenWon), 0); },
    grant(b, F, uid, nick, kind, why) { const w = kind === 'coffee' ? F.coffeeWon : F.chickenWon, max = kind === 'coffee' ? F.coffeeMax : F.chickenMax; if (this.used(b, kind) >= max || this.won(b, uid, F) + w > F.cap) return { cp: null, alt: kind === 'coffee' ? F.altCoffee : F.altChicken }; b.seq++; const c = { id: 'CP' + b.seq, uid, nick: nick || '', kind, why: why || '', at: Date.now(), phone: '', st: 'new' }; b.cp.unshift(c); return { cp: c, alt: 0 }; }
  }, 0);

  static _q = (globalThis.KTQ = globalThis.KTQ || {
    get() { let q = null; try { q = JSON.parse(localStorage.getItem('kt.cs') || 'null'); } catch (e) {} if (!q || typeof q !== 'object') q = {}; if (!Array.isArray(q.list)) q.list = []; q.seq = q.seq | 0; return q; },
    set(q) { try { if (q.list.length > 300) q.list.length = 300; localStorage.setItem('kt.cs', JSON.stringify(q)); try { window.dispatchEvent(new Event('kt:p')); } catch (x) {} return true; } catch (e) { return false; } },
    KIND: { pay: '결제·쿠키', refund: '환불 요청', account: '계정·로그인', other: '기타 문의' },
    at(t) { const d = new Date(t); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  }, 0);

  constructor(p) { super(p); this.state = { tab: 'chat', log: [{ who: 'bot', id: 'hello' }], typing: false, q: '', form: '', kind: 'other', order: '', text: '', msg: '', msgBad: false, seen: 0 }; }


  snd(kind) {
    try { if (localStorage.getItem('kt.mute') === '1') return; } catch (e) {}
    globalThis.__ktLast = Date.now();
    let A = this._ac;
    try { if (!A) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = this._ac = new C(); this._mg = A.createGain(); this._mg.gain.value = .5; this._mg.connect(A.destination); } if (A.state === 'suspended') A.resume(); } catch (e) { return; }
    const M = this._mg, now = A.currentTime;
    const env = (g, t, a, peak, dec) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); };
    const pluck = (f, t, v = .3, dec = 1.2) => { const o = A.createOscillator(), g = A.createGain(), lp = A.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 6, t); lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + dec); o.connect(lp); lp.connect(g); g.connect(M); env(g, t, .006, v, dec); o.start(t); o.stop(t + dec + .1); };
    const bell = (f, t, v = .2, dec = 2) => { [[1, 1], [2.76, .4]].forEach(([m, a]) => { const o = A.createOscillator(), g = A.createGain(); o.type = 'sine'; o.frequency.value = f * m; o.connect(g); g.connect(M); env(g, t, .004, v * a, dec / m * 1.4); o.start(t); o.stop(t + dec + .2); }); };
    const swish = (t, dur, f0, f1, v) => { const b = A.createBuffer(1, Math.max(1, A.sampleRate * dur), A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = A.createBufferSource(), bp = A.createBiquadFilter(), g = A.createGain(); n.buffer = b; bp.type = 'bandpass'; bp.Q.value = 1.4; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur); n.connect(bp); bp.connect(g); g.connect(M); env(g, t, dur * .25, v, dur * .75); n.start(t); n.stop(t + dur); };
    if (kind === 'tap') pluck(659.25, now, .15, .6);
    if (kind === 'shutter') { swish(now, .09, 4000, 2500, .25); swish(now + .1, .07, 3000, 2000, .18); }
    if (kind === 'send') { swish(now, .4, 600, 2600, .22); bell(1318.5, now + .3, .18, 1.8); pluck(783.99, now + .42, .18); pluck(1046.5, now + .54, .18); }
    if (kind === 'reward') { [523.25, 659.25, 880, 1046.5].forEach((f, i) => pluck(f, now + i * .09, .22, 1.1)); bell(1568, now + .4, .13, 2); }
    if (kind === 'ding') bell(1046.5, now, .08, 1.1);
    if (kind === 'deny') { const o = A.createOscillator(), g = A.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(220, now); o.frequency.exponentialRampToValueAtTime(150, now + .2); o.connect(g); g.connect(M); env(g, now, .01, .2, .25); o.start(now); o.stop(now + .3); }
  }
  renderVals() { const v = this.__kv0(); let n = 0; try { const p = JSON.parse(localStorage.getItem('kt.p') || 'null'); n = p && p.cookies ? p.cookies : 0; } catch (e) {} if (v && typeof v === 'object') v.ktCk = n.toLocaleString('ko-KR'); return v; }

  faq() {
    let C = {}; try { C = KTC() || {}; } catch (e) {}
    const n = (v, d) => (Number(v) > 0 ? Number(v) : d);
    return {
      hello: { a: '안녕하세요, 마음당 안내자 스타예요.\n아래에서 궁금한 걸 고르거나 직접 적어 주세요.', next: ['cookie', 'pay', 'refund', 'odds', 'card', 'mission', 'account', 'bug', 'human'] },
      cookie: { q: '쿠키가 뭐예요?', kw: ['쿠키', '재화', '코인', '포인트'], a: '쿠키는 K-TAROT 안에서만 쓰는 재화예요.\n오늘의 운세 ' + n(C.fortuneCost, 3) + '쿠키, 깊은 풀이 ' + n(C.deepCost, 6) + '쿠키, 리아트 ' + n(C.reartCost, 9) + '쿠키처럼 서비스에 써요. 값이 바뀌면 미리 공지해요.\n쿠키와 카드는 현금으로 바꾸거나 다른 사람과 사고팔 수 없어요.', links: [['쿠키 충전', 'App23_Charge.dc.html']], next: ['pay', 'refund'] },
      pay: { q: '결제했는데 쿠키가 안 들어왔어요', kw: ['결제', '안들어', '안 들어', '충전', '빠졌', '안와', '안 와', '돈만'], a: '먼저 앱을 완전히 닫았다가 다시 열어 주세요. 결제가 조금 늦게 들어오는 경우가 있어요.\n그래도 그대로라면 결제한 날짜·시각·금액을 적어 문의를 남겨 주세요. 담당자가 결제 내역을 보고 넣어 드려요.', form: 'pay', next: ['refund'] },
      refund: { q: '환불하고 싶어요', kw: ['환불', '취소', '반품', '돌려'], a: '결제한 날부터 7일 안에 환불을 요청할 수 있어요.\n이미 쓴 쿠키가 있으면 그만큼은 환불에서 빠질 수 있고, 자세한 기준은 이용약관을 따라요.\n환불은 봇이 아니라 담당자가 결제 내역을 확인하고 결정해요.', form: 'refund', next: ['pay'] },
      odds: { q: '확률이 궁금해요', kw: ['확률', '천장', '가면상자', '가면 상자', '뽑기', '몇번', '몇 번', '안나와', '안 나와'], a: '모든 뽑기 확률은 「확률 공개」에 그대로 적혀 있어요.\n확률을 바꿀 때는 7일 전에 먼저 알려 드려요.\n가면 상자는 원하는 카드가 계속 안 나와도, 정해진 횟수가 차면 원하는 카드 1장을 골라 받을 수 있어요.', links: [['확률 공개', 'App18_Odds.dc.html']], next: ['card'] },
      card: { q: '카드는 어떻게 모아요?', kw: ['카드', '컬렉션', '모으', '합성', '중복', '도감', '저장', '사라', '기록', '폰'], a: '카드는 오늘의 타로, 소원 상자, 가면 상자, 마음당 보물 쪽지, 미션으로 모아요.\n모은 카드는 컬렉션에서 볼 수 있어요. 카드는 팔거나 현금으로 바꿀 수 없어요.\n로그인하면 카드·쿠키 기록이 내 계정에 저장돼서 다른 휴대폰에서도 이어져요. 로그인하지 않으면 이 기기 브라우저에만 남아서, 사이트 데이터를 지우면 사라질 수 있어요.', links: [['컬렉션', 'App8_Collection.dc.html']], next: ['odds', 'mission'] },
      mission: { q: '미션 보상이 안 들어와요', kw: ['미션', '보상', '공유', '친구', '출석', '랭킹', '배지', '초대'], a: '「친구에게 알리기」는 공유 창에서 실제로 보내거나 링크를 복사해야 완료돼요.\n랭킹 보상은 배지로 드려요.\n그래도 보상이 안 들어오면 문의를 남겨 주세요.', form: 'other', next: ['bug'] },
      fortune: { q: '운세 결과가 걱정돼요', kw: ['운세', '결과', '사주', '무서', '불안', '맞아', '맞나', '나쁜'], a: 'K-TAROT의 운세와 타로는 재미로 보는 이야기예요. 결과를 보장하지 않아요.\n나쁜 일을 막아 준다며 결제를 권하는 일도 없어요. 마음 편히 즐겨 주세요.', next: ['human'] },
      care: { kw: ['죽고', '자살', '죽을', '살기 싫', '힘들어', '우울'], a: '많이 힘드시군요. 혼자 견디지 않아도 돼요.\n지금 위험하다고 느끼면 112나 119에, 마음이 너무 힘들 땐 109(자살예방 상담, 24시간)에 전화해 주세요.', next: ['human'] },
      account: { q: '계정·나이·탈퇴', kw: ['계정', '로그인', '가입', '탈퇴', '나이', '19', '성인', '비밀번호', '기기', '아이디'], a: 'K-TAROT는 만 19세 이상만 이용할 수 있어요.\n로그인이나 가입이 안 되거나, 탈퇴하고 싶다면 문의를 남겨 주세요.', links: [['로그인', 'App19_Login.dc.html']], form: 'account' },
      alert: { q: '알림 설정', kw: ['알림', '광고', '푸시', '밤', '야간', '문자'], a: '알림은 언제든 켜고 끌 수 있어요.\n밤 9시부터 아침 8시 사이의 광고성 알림은 따로 동의한 분께만 보내요.', links: [['알림 설정', 'App25_Alerts.dc.html']] },
      bug: { q: '오류·오타 제보', kw: ['버그', '오류', '오타', '에러', '안눌', '안 눌', '멈춰', '깨져', '이상해', '튕겨'], a: '찾아 주셔서 고마워요! 「베타 버그 사냥」에 올려 주시면 확인하고 결과를 알려 드려요. 채택되면 보상도 있어요.', links: [['버그 제보하기', 'App34_BugHunt.dc.html']] },
      human: { q: '사람에게 문의', kw: ['상담원', '사람', '직원', '담당자', '연결', '상담'], a: '아래에 내용을 남겨 주시면 담당자가 확인하고 「내 문의」에 답을 드려요.', form: 'other' }
    };
  }

  __kv0() { if (globalThis.__ktReg) globalThis.__ktReg(this);
    const S = this.state, Q = KTQ, F = this.faq(), q = Q.get(), uid = (globalThis.KTB && KTB.uid) ? KTB.uid() : 'x';
    const mine = q.list.filter((x) => x.uid === uid);
    const fresh = mine.filter((x) => x.st === 'done' && (x.ansAt || 0) > (S.seen || 0)).length;
    const scrollEnd = () => setTimeout(() => { try { const e = document.querySelector('[data-cs-end]'), r = e && e.closest('[data-ktroot]'); if (r) r.scrollTop = r.scrollHeight; } catch (x) {} }, 60);
    const reply = (id, userText) => {
      const it = F[id]; if (!it) return;
      const log = S.log.concat(userText ? [{ who: 'me', text: userText }] : []);
      this.snd('tap');
      this.setState({ log, typing: true, q: '' }); scrollEnd();
      clearTimeout(this._rt);
      this._rt = setTimeout(() => { this.snd('ding'); this.setState({ log: this.state.log.concat([{ who: 'bot', id }]), typing: false, form: it.form || this.state.form, kind: it.form || this.state.kind, msg: '' }); scrollEnd(); }, 650);
    };
    const match = (t) => {
      const s = String(t || '').toLowerCase(); let best = '', sc = 0;
      for (const id in F) { const kw = F[id].kw || []; let k = 0; kw.forEach((w) => { if (s.includes(w)) k += w.length; }); if (k > sc) { sc = k; best = id; } }
      return best;
    };
    const ask = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      const t = String(S.q || '').trim(); if (!t) return;
      const id = match(t);
      if (id) return reply(id, t);
      this.snd('tap');
      this.setState({ log: S.log.concat([{ who: 'me', text: t }]), typing: true, q: '' }); scrollEnd();
      clearTimeout(this._rt);
      this._rt = setTimeout(() => { this.snd('ding'); this.setState({ log: this.state.log.concat([{ who: 'bot', id: '_none' }]), typing: false }); scrollEnd(); }, 650);
    };
    const toast = (m, bad) => this.setState({ msg: m, msgBad: !!bad });
    const submit = () => {
      const t = String(S.text || '').trim();
      if (t.length < 5) { this.snd('deny'); return toast('무슨 일인지 다섯 글자 이상 적어 주세요.', true); }
      if ((S.kind === 'pay' || S.kind === 'refund') && String(S.order || '').trim().length < 2) { this.snd('deny'); return toast('결제 정보를 적어 주세요. 날짜·시각·금액만 적어도 돼요.', true); }
      const day = new Date().toDateString();
      if (mine.filter((x) => new Date(x.at).toDateString() === day).length >= 5) { this.snd('deny'); return toast('오늘은 문의를 5건 남겼어요. 내일 다시 남겨 주세요.', true); }
      const nq = Q.get(); nq.seq++;
      let nick = '여행자'; try { nick = (KTP().nick) || nick; } catch (x) {}
      const r = { id: 'Q' + nq.seq, uid, nick, kind: S.kind, order: String(S.order || '').trim().slice(0, 60), text: t.slice(0, 500), at: Date.now(), st: 'wait' };
      nq.list.unshift(r);
      if (!Q.set(nq)) { this.snd('deny'); return toast('저장 공간이 꽉 찼어요. 잠시 뒤 다시 시도해 주세요.', true); }
      this.snd('send');
      this.setState({ form: '', text: '', order: '', msg: '', log: S.log.concat([{ who: 'bot', id: '_got', no: r.id }]) }); scrollEnd();
    };
    const KIND = Q.KIND;
    const PH = { pay: '예) 12월 8일 밤 9시쯤 9,900원을 결제했는데 쿠키가 그대로예요', refund: '예) 실수로 두 번 결제했어요. 한 건을 취소하고 싶어요', account: '예) 휴대폰을 바꿨더니 로그인이 안 돼요', other: '궁금한 점이나 불편했던 점을 적어 주세요' };
    const ST = { wait: ['확인 중', '#B9AC92'], done: ['답변 완료', '#9FD39B'] };
    const bubble = (m) => {
      const bot = m.who === 'bot';
      let text = m.text || '', links = [];
      if (bot) {
        if (m.id === '_none') text = '음, 그 질문은 제가 아직 잘 몰라요.\n아래에서 비슷한 걸 고르거나, 「사람에게 문의」로 남겨 주세요.';
        else if (m.id === '_got') text = '문의를 받았어요. (번호 ' + (m.no || '') + ')\n담당자가 확인하면 「내 문의」에 답이 떠요.';
        else { const it = F[m.id] || {}; text = it.a || ''; links = (it.links || []).map(([name, href]) => ({ name, href })); }
      }
      return { bot, text, links, hasLinks: links.length > 0, jc: bot ? 'flex-start' : 'flex-end', rad: bot ? '14px 14px 14px 3px' : '14px 14px 3px 14px', bg: bot ? '#FFFBF2' : 'rgba(217,178,106,.18)', bd: bot ? '#C9A24A' : '#8A6A32', fg: bot ? '#1D2445' : '#F3EAD8' };
    };
    const last = S.log.slice().reverse().find((m) => m.who === 'bot') || { id: 'hello' };
    let nextIds = (F[last.id] && F[last.id].next) || [];
    if (!nextIds.length || last.id === '_got' || last.id === '_none') nextIds = ['cookie', 'pay', 'refund', 'odds', 'card', 'bug', 'human'];
    if (S.form) nextIds = nextIds.filter((id) => !F[id].form);
    const chips = nextIds.filter((id) => F[id] && F[id].q).map((id) => ({ name: F[id].q, go: () => reply(id, F[id].q) }));
    if (last.id !== 'hello') chips.push({ name: '처음으로', go: () => { this.snd('tap'); this.setState({ log: [{ who: 'bot', id: 'hello' }], form: '', msg: '' }); } });
    const pill = (on) => ({ on: on ? 'true' : 'false', bd: on ? '#D9B26A' : '#3A2E1E', bg: on ? 'rgba(217,178,106,.16)' : '#0E0B08', c: on ? '#F1D9A0' : '#CFC3AA' });
    return {
      tabs: [['chat', '상담'], ['mine', '내 문의' + (mine.length ? ' ' + mine.length : '') + (fresh ? ' · 새 답변' : '')]].map(([k, name]) => ({ name, on: S.tab === k ? 'true' : 'false', c: S.tab === k ? '#F1D9A0' : '#9C8F76', b: S.tab === k ? '#D9B26A' : 'transparent', go: () => { this.snd('tap'); this.setState(k === 'mine' ? { tab: k, seen: Date.now() } : { tab: k }); } })),
      isChat: S.tab === 'chat', isMine: S.tab === 'mine',
      log: S.log.map(bubble), typing: S.typing,
      chips, q: S.q, setQ: (e) => this.setState({ q: String((e && e.target && e.target.value) || '').slice(0, 120) }), ask,
      formOn: !!S.form,
      kinds: Object.keys(KIND).map((k) => Object.assign({ name: KIND[k], go: () => { this.snd('tap'); this.setState({ kind: k, msg: '' }); } }, pill(S.kind === k))),
      needOrder: S.kind === 'pay' || S.kind === 'refund', order: S.order, setOrder: (e) => this.setState({ order: String((e && e.target && e.target.value) || '').slice(0, 60) }),
      text: S.text, setText: (e) => this.setState({ text: String((e && e.target && e.target.value) || '').slice(0, 500) }), ph: PH[S.kind] || PH.other,
      closeForm: () => { this.snd('tap'); this.setState({ form: '', msg: '' }); }, submit,
      msgOn: !!S.msg, msg: S.msg, msgC: S.msgBad ? '#F6A9A0' : '#9FD39B',
      noMine: mine.length === 0,
      mine: mine.slice(0, 50).map((x) => { const s = ST[x.st] || ST.wait; return { id: x.id, kind: KIND[x.kind] || '', at: Q.at(x.at), st: s[0], stC: s[1], text: x.text + (x.order ? '\n(결제 정보: ' + x.order + ')' : ''), hasAns: !!x.ans, ans: x.ans || '', ansAt: x.ansAt ? Q.at(x.ansAt) : '' }; })
    };
  }
}; }
});
