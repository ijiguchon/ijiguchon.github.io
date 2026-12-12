/* 어느 쪽에 있든지 홈으로 — 왼쪽 아래 「홈」 단추 (build/home_btn.js 가 원본, build/home_everywhere.py 가 넣음) */
(function () {
  if (window.top !== window.self || document.getElementById('gmcHome')) return;   // 다른 화면 안에 끼워 보여 줄 때는 빼기
  var d = document, path = location.pathname.replace(/index\.html$/, ''), front = path === '/';
  var css = d.createElement('style');
  css.textContent =
    '#gmcHome{display:inline-flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;min-height:44px;min-width:44px;padding:9px 14px;' +
    'border-radius:9999px;border:1px solid transparent;background:#14213d;color:#fff;text-decoration:none;white-space:nowrap;cursor:pointer;' +
    "font:800 13px/1.2 'Geist','Pretendard Variable','Pretendard',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;" +
    'box-shadow:0 4px 14px rgba(20,33,61,.22);-webkit-tap-highlight-color:transparent}' +
    '#gmcHome svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
    '#gmcHome:focus-visible{outline:3px solid #B8924A;outline-offset:2px}' +
    '#gmcHome .h-en{display:none}body.lang-en #gmcHome .h-ko{display:none}body.lang-en #gmcHome .h-en{display:inline}' +
    '#gmcHomeBox{position:fixed;left:calc(14px + env(safe-area-inset-left,0px));bottom:14px;z-index:1100}' +
    '#gmcHomeBox[hidden]{display:none}' +
    '#pgnav button{white-space:nowrap}#pgnav button.pri{background:#fff;color:#14213d;border-color:#E3D9C6}' +
    '@media (max-width:400px){.pgnav{gap:5px}.pgnav button,.pgnav #gmcHome{padding-left:11px;padding-right:11px}}' +
    '@media (max-width:350px){.pgnav button span{display:none!important}.pgnav button{min-width:44px;justify-content:center}}' +
    '@media print{#gmcHome,#gmcHomeBox{display:none!important}}';
  d.head.appendChild(css);

  var a = d.createElement('a');
  a.id = 'gmcHome'; a.href = '/'; a.title = '홈으로 · Home';
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7M6 9.5V20h12V9.5"/></svg><span class="h-ko">홈</span><span class="h-en">Home</span>';

  var bar = d.getElementById('pgnav');
  if (bar) { bar.insertBefore(a, bar.firstChild); bar.querySelectorAll('button').forEach(function (b) {
    var k = b.querySelector('.ko'); if (k) b.setAttribute('title', k.textContent); if (k) b.setAttribute('aria-label', k.textContent); }); return; }

  /* 「← 가정교회 360 · 홈」 줄이 이미 있는 쪽(출석 · 예배 등)은 그 줄의 작은 「홈」을 이 단추로 바꾼다 */
  var old = d.getElementById('gmcBack'), box = old || d.createElement('div');
  if (old) {
    var h = old.querySelector('a[href="/"]'); if (h) h.remove();
    old.insertBefore(a, old.firstChild);
    [].forEach.call(old.querySelectorAll('a:not(#gmcHome)'), function (b) {
      b.style.cssText += ';box-sizing:border-box;min-height:44px;display:inline-flex;align-items:center;background:#fff;color:#14213d;border:1px solid #E3D9C6;white-space:nowrap';
    });
  } else { box.id = 'gmcHomeBox'; box.appendChild(a); d.body.appendChild(box); }
  if (d.querySelector('#lc-gate,#gate,#qgate') || path.indexOf('/1314/') === 0) box.style.zIndex = 2147483001;   // 비밀번호 · 로그인 화면(1314 앱은 나중에 뜸)에서도 홈으로 나갈 수 있게

  if (front) {   // 첫 화면: 다른 탭을 볼 때만
    var home = d.getElementById('p-newcomer');
    if (!home) { box.hidden = true; return; }
    var see = function () { box.hidden = home.classList.contains('show'); };
    new MutationObserver(see).observe(home, { attributes: true, attributeFilter: ['class'] }); see();
    a.addEventListener('click', function (e) {
      if (typeof window.goTab !== 'function') return;
      e.preventDefault(); window.goTab('newcomer'); window.scrollTo(0, 0);
    });
  }

  /* 화면 아래에 붙은 띠(저장 단추 줄 등)나 꼬리말이 있으면 그 위로 비켜 앉기 */
  var wide = [];
  function scan() {
    wide = [].filter.call(d.body.querySelectorAll('div,nav,footer,section,form'), function (e) {
      return e !== box && getComputedStyle(e).position === 'fixed';
    });
  }
  function place() {
    var H = window.innerHeight, W = d.documentElement.clientWidth, up = 0;
    wide.forEach(function (e) {
      var c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden') return;
      var r = e.getBoundingClientRect();
      if (r.width > W * .6 && r.height > 0 && r.height < H * .4 && r.bottom >= H - 2 && r.top < H) up = Math.max(up, H - r.top);
    });
    box.style.bottom = (up ? up + 10 : 14) + 'px';
  }
  function again() { scan(); place(); }
  again(); window.addEventListener('load', again); window.addEventListener('resize', again);
  window.addEventListener('scroll', place, { passive: true }); setTimeout(again, 1500);
})();
