// 옆으로 미는 탭 줄(role="tablist")에서 고른 탭이 화면 밖으로 잘리지 않게 (12/19, 운영자 휴대폰).
// 고른 탭(aria-selected="true")이 바뀌거나 화면이 새로 그려지면, 그 탭이 보이도록 탭 줄만 옆으로 밀어요. 화면 위아래는 안 움직여요.
(function () {
  var queued = false;
  function fit() {
    queued = false;
    var lists = document.querySelectorAll('[role="tablist"]');
    for (var i = 0; i < lists.length; i++) {
      var box = lists[i];
      if (box.scrollWidth <= box.clientWidth + 1) continue;
      var on = box.querySelector('[aria-selected="true"]');
      if (!on) continue;
      // 같은 탭 줄에서 고른 탭이 그대로면 다시 밀지 않아요 (사용자가 손으로 민 자리를 지켜요).
      var idx = Array.prototype.indexOf.call(box.children, on.closest ? (on.closest('[role="tablist"] > *') || on) : on);
      if (box._ktSel === idx) continue;
      box._ktSel = idx;
      var b = box.getBoundingClientRect(), r = on.getBoundingClientRect(), pad = 24;
      var dx = 0;
      if (r.right > b.right - 4) dx = r.right - b.right + pad;
      else if (r.left < b.left + 4) dx = r.left - b.left - pad;
      if (dx) {
        try { box.scrollBy({ left: dx, behavior: 'smooth' }); } catch (e) { box.scrollLeft += dx; }
      }
    }
  }
  function later() { if (!queued) { queued = true; setTimeout(fit, 60); } }
  function start() {
    try {
      new MutationObserver(later).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-selected'] });
    } catch (e) {}
    window.addEventListener('kt:screen', later);
    window.addEventListener('resize', later);
    later();
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
