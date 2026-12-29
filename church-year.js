/* 교회력 자동 계산 + 교회 일정 (2026-12-29)
   · 날짜는 서방교회 부활절 계산(그레고리력)에서 나옵니다. 해마다 손댈 것이 없습니다.
   · 예배·행사: 되풀이 모임은 아래 규칙, 나머지는 구글 시트 「교회 일정 (홈페이지 연결)」에 한 줄 적으면 보입니다.
   · 쓰는 곳: /calendar/ · /advent/ · 첫 화면 달력 카드
   · 시험: 주소 뒤에 ?date=2027-03-28 을 붙이면 그날 모습이 보입니다. */
(function (root) {
  'use strict';
  var DAY = 864e5;
  function ms(iso) { var p = iso.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }
  function add(d, n) { return iso(ms(d) + n * DAY); }
  function diff(a, b) { return Math.round((ms(b) - ms(a)) / DAY); }
  function dow(d) { return new Date(ms(d)).getUTCDay(); }
  function pad(n) { return ('0' + n).slice(-2); }
  function ymd(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  function valid(d) { return /^\d{4}-\d{2}-\d{2}$/.test(d || '') && iso(ms(d)) === d; }

  /* 오늘 = 시애틀 날짜 */
  function today() {
    try { var q = new URLSearchParams(root.location.search).get('date'); if (valid(q)) return q; } catch (_) {}
    try { var s = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); if (valid(s)) return s; } catch (_) {}
    var n = new Date(); return ymd(n.getFullYear(), n.getMonth() + 1, n.getDate());
  }

  /* 부활주일: Anonymous Gregorian algorithm (Meeus/Jones/Butcher) */
  function easter(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return ymd(y, Math.floor(n / 31), n % 31 + 1);
  }
  /* 대림절 첫째 주일: 성탄절 앞 네 번째 주일 */
  function advent(y) { var x = ymd(y, 12, 24); return add(x, -dow(x) - 21); }

  var SEASONS = {
    advent: { ko: '대림절', en: 'Advent', c: '#2f4f8a', r: ['이사야 9:2', 'Isaiah 9:2', 'ISA.9.2'],
      dk: '오신 예수님을 기억하고 다시 오실 예수님을 기다리는 네 주입니다. 교회력의 한 해가 여기서 시작됩니다.', de: 'Four weeks of remembering that Jesus came and waiting for him to come again. The church year begins here.' },
    christmas: { ko: '성탄절기', en: 'Christmastide', c: '#8a6529', r: ['누가복음 2:8-14', 'Luke 2:8-14', 'LUK.2.8-14'],
      dk: '성탄절부터 열이틀 동안, 우리 곁에 태어나신 예수님을 기뻐합니다.', de: 'Twelve days, from Christmas Day, of rejoicing that Jesus was born among us.' },
    epiphany: { ko: '주현절기', en: 'Season after Epiphany', c: '#2f6b57', r: ['마태복음 2:1-12', 'Matthew 2:1-12', 'MAT.2.1-12'],
      dk: '별을 따라온 동방의 박사들처럼, 예수님이 온 세상의 빛으로 나타나신 것을 기억합니다.', de: 'Like the wise men who followed the star, we remember that Jesus was revealed as light for the whole world.' },
    lent: { ko: '사순절', en: 'Lent', c: '#6b3f75', r: ['요엘 2:12-13', 'Joel 2:12-13', 'JOL.2.12-13'],
      dk: '주일을 뺀 사십 일 동안, 예수님의 십자가를 생각하며 하나님께로 돌아가는 길을 걷습니다.', de: 'Forty days, not counting Sundays, of turning back to God as we think of the cross.' },
    holyweek: { ko: '고난주간', en: 'Holy Week', c: '#8e2f3c', r: ['요한복음 13:1-15', 'John 13:1-15', 'JHN.13.1-15'],
      dk: '예루살렘에 들어가신 날부터 무덤에 계신 날까지, 예수님의 마지막 한 주를 따라갑니다.', de: "We follow Jesus through his last week, from the road into Jerusalem to the tomb." },
    easter: { ko: '부활절기', en: 'Eastertide', c: '#8a6529', r: ['누가복음 24:28-35', 'Luke 24:28-35', 'LUK.24.28-35'],
      dk: '부활하신 예수님과 함께 기뻐하는 오십 일입니다.', de: 'Fifty days of joy with the risen Jesus.' },
    pentecost: { ko: '성령강림절기', en: 'Season after Pentecost', c: '#2f6b57', r: ['사도행전 2:42-47', 'Acts 2:42-47', 'ACT.2.42-47'],
      dk: '성령께서 오셔서 교회가 태어났습니다. 배운 말씀을 날마다의 삶에서 자라게 하는 긴 계절입니다.', de: 'The Spirit came and the church was born. This is the long season of growing, day by day, in what we have learned.' }
  };
  var ORDER = ['advent', 'christmas', 'epiphany', 'lent', 'holyweek', 'easter', 'pentecost'];

  /* 대림절이 시작된 해(ay)로 부르는 교회력 한 해 */
  function churchYear(ay) {
    var A = advent(ay), E = easter(ay + 1), N = advent(ay + 1),
      st = { advent: A, christmas: ymd(ay, 12, 25), epiphany: ymd(ay + 1, 1, 6), lent: add(E, -46), holyweek: add(E, -7), easter: E, pentecost: add(E, 49) };
    return { ay: ay, start: A, next: N, easter: E, seasons: ORDER.map(function (k, i) {
      var s = st[k], e = add(i < 6 ? st[ORDER[i + 1]] : N, -1); return { key: k, start: s, end: e, days: diff(s, e) + 1 }; }) };
  }
  function yearOf(d) { var y = +d.slice(0, 4); return churchYear(d >= advent(y) ? y : y - 1); }
  function season(d) { var Y = yearOf(d), s = Y.seasons.filter(function (x) { return d >= x.start && d <= x.end; })[0]; return { key: s.key, start: s.start, end: s.end, days: s.days, n: diff(s.start, d) + 1, year: Y }; }

  var KO = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째'], EN = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth'];
  function nth(n) { var t = n % 100; return n + (t > 10 && t < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }

  /* 절기의 날들 */
  function feasts(ay) {
    var Y = churchYear(ay), E = Y.easter, y = ay + 1, ep = ymd(y, 1, 6), oct31 = ymd(y, 10, 31);
    function f(d, ko, en, dk, de, r, red) { return { d: d, ko: ko, en: en, dk: dk, de: de, r: r, kind: 'feast', red: !!red }; }
    return [
      f(Y.start, '대림절 첫째 주일', 'First Sunday of Advent', '교회력의 새해 첫날입니다.', 'The first day of the church year.', ['이사야 9:2', 'Isaiah 9:2', 'ISA.9.2']),
      f(ymd(ay, 12, 25), '성탄절', 'Christmas Day', '하나님이 사람이 되어 우리 곁에 오신 날입니다.', 'God became one of us and came to live among us.', ['누가복음 2:1-14', 'Luke 2:1-14', 'LUK.2.1-14']),
      f(ep, '주현절', 'Epiphany', '동방의 박사들이 아기 예수님께 경배한 일을 기억합니다.', 'We remember the wise men who came to worship the child Jesus.', ['마태복음 2:1-12', 'Matthew 2:1-12', 'MAT.2.1-12']),
      f(add(ep, 7 - dow(ep)), '주님의 침례 주일', 'Baptism of the Lord', '예수님이 요단 강에서 침례 받으신 일을 기억합니다.', 'We remember Jesus being baptized in the Jordan.', ['마태복음 3:13-17', 'Matthew 3:13-17', 'MAT.3.13-17']),
      f(add(E, -49), '산상변모주일', 'Transfiguration Sunday', '산 위에서 예수님의 영광이 환하게 드러난 일을 기억합니다.', 'We remember the glory of Jesus shining on the mountain.', ['마가복음 9:2-9', 'Mark 9:2-9', 'MRK.9.2-9']),
      f(add(E, -46), '재의 수요일', 'Ash Wednesday', '사순절이 시작되는 날입니다.', 'The first day of Lent.', ['요엘 2:12-13', 'Joel 2:12-13', 'JOL.2.12-13']),
      f(add(E, -7), '종려주일', 'Palm Sunday', '예수님이 예루살렘에 들어가신 일을 기억합니다. 고난주간이 시작됩니다.', 'We remember Jesus entering Jerusalem. Holy Week begins.', ['누가복음 19:28-40', 'Luke 19:28-40', 'LUK.19.28-40']),
      f(add(E, -3), '성목요일', 'Maundy Thursday', '제자들의 발을 씻기시고 마지막 저녁을 함께 드신 날입니다.', "Jesus washed his disciples' feet and shared the last supper.", ['요한복음 13:1-15', 'John 13:1-15', 'JHN.13.1-15']),
      f(add(E, -2), '성금요일', 'Good Friday', '예수님이 십자가에서 돌아가신 날입니다.', 'The day Jesus died on the cross.', ['요한복음 19:16-30', 'John 19:16-30', 'JHN.19.16-30']),
      f(E, '부활주일', 'Easter Sunday', '예수님이 다시 살아나신 날입니다.', 'The day Jesus rose again.', ['누가복음 24:1-12', 'Luke 24:1-12', 'LUK.24.1-12']),
      f(add(E, 39), '승천일', 'Ascension Day', '부활하신 지 사십 일째, 예수님이 하늘로 올라가신 일을 기억합니다.', 'Forty days after rising, Jesus was taken up into heaven.', ['사도행전 1:6-11', 'Acts 1:6-11', 'ACT.1.6-11']),
      f(add(E, 49), '성령강림주일', 'Pentecost', '성령께서 제자들에게 오신 날, 교회가 시작된 날입니다.', 'The Spirit came upon the disciples and the church began.', ['사도행전 2:1-13', 'Acts 2:1-13', 'ACT.2.1-13'], true),
      f(add(E, 56), '삼위일체주일', 'Trinity Sunday', '아버지와 아들과 성령, 한 분 하나님을 예배합니다.', 'We worship one God: Father, Son and Holy Spirit.', ['마태복음 28:16-20', 'Matthew 28:16-20', 'MAT.28.16-20']),
      f(add(oct31, -dow(oct31)), '종교개혁주일', 'Reformation Sunday', '1517년 시작된 종교개혁을 기억합니다.', 'We remember the Reformation that began in 1517.', ['로마서 1:16-17', 'Romans 1:16-17', 'ROM.1.16-17'], true),
      f(add(Y.next, -7), '왕이신 그리스도 주일', 'Christ the King', '교회력의 마지막 주일입니다. 예수님이 온 세상의 왕이심을 고백합니다.', 'The last Sunday of the church year. We confess Jesus as King of all.', ['골로새서 1:15-20', 'Colossians 1:15-20', 'COL.1.15-20'])
    ];
  }
  function feastsBetween(a, b) {
    var out = []; for (var y = +a.slice(0, 4) - 1; y <= +b.slice(0, 4); y++) feasts(y).forEach(function (f) { if (f.d >= a && f.d <= b) out.push(f); });
    return out.sort(byDate);
  }
  /* 주일마다의 이름 */
  function sundayName(d) {
    if (dow(d)) return null;
    var hit = feastsBetween(d, d)[0]; if (hit) return { ko: hit.ko, en: hit.en };
    var s = season(d), Y = s.year, n;
    if (s.key === 'advent') { n = diff(Y.start, d) / 7 + 1; return { ko: '대림절 ' + KO[n] + ' 주일', en: EN[n] + ' Sunday of Advent' }; }
    if (s.key === 'christmas') { n = Math.ceil(diff(s.start, d) / 7); return { ko: '성탄 후 ' + KO[n] + ' 주일', en: EN[n] + ' Sunday after Christmas' }; }
    if (s.key === 'epiphany') { n = Math.ceil(diff(s.start, d) / 7); return { ko: '주현 후 ' + KO[n] + ' 주일', en: EN[n] + ' Sunday after the Epiphany' }; }
    if (s.key === 'lent') { n = Math.ceil(diff(s.start, d) / 7); return { ko: '사순절 ' + KO[n] + ' 주일', en: EN[n] + ' Sunday in Lent' }; }
    if (s.key === 'easter') { n = diff(s.start, d) / 7 + 1; return { ko: '부활절 ' + KO[n] + ' 주일', en: EN[n] + ' Sunday of Easter' }; }
    n = diff(s.start, d) / 7; return { ko: '성령강림 후 제' + n + '주일', en: nth(n) + ' Sunday after Pentecost' };
  }

  /* ── 교회 예배·행사 ── 확인된 것만. 새 일정은 시트에 적는 것이 기본 */
  var FIXED = [{ d: '2026-12-31', ko: '송구영신예배', en: "New Year's Eve Service", mk: '밤 11:00', me: '11:00 PM', u: '/watchnight/' }];
  ['06', '07', '08', '09', '11', '12', '13', '14', '15', '16'].forEach(function (x, i) {
    var sat = x === '09' || x === '16'; /* 토요일은 6시 (2026-12-29 목사님) */
    FIXED.push({ d: '2027-01-' + x, ko: '신년 세겹줄기도회 ' + (i + 1) + '일차', en: 'New Year Threefold-Cord Prayer, day ' + (i + 1), mk: sat ? '오전 6:00 – 7:00' : '오전 5:30 – 6:30', me: sat ? '6:00 – 7:00 AM' : '5:30 – 6:30 AM', u: '/newyear/', run: 'threefold2027' });
  });
  var sheet = [];
  function key(s) { return String(s || '').replace(/\s/g, ''); }
  function regular(d) {
    var w = dow(d), first = +d.slice(8) <= 7;
    if (w === 0) return { d: d, ko: '주일연합예배' + (first ? ' · 주의 만찬' : ''), en: 'Sunday United Worship' + (first ? " · The Lord's Supper" : ''), mk: '오후 1:30', me: '1:30 PM', u: '/?tab=worship', base: '주일연합예배' };
    if (w === 6) return { d: d, ko: '토요가족기도회', en: 'Saturday Family Prayer', mk: '오전 6:00', me: '6:00 AM', u: '/saturday/', base: '토요가족기도회' };
    return null;
  }
  /* 특별한 일정: 고정 + 시트. 같은 날 같은 제목은 한 번만 */
  function specials(a, b) {
    var out = FIXED.filter(function (e) { return e.d >= a && e.d <= b; });
    sheet.forEach(function (e) {
      if (e.d < a || e.d > b) return;
      if (out.some(function (o) { return o.d === e.d && key(o.ko).indexOf(key(e.ko)) === 0; })) return;
      if (feastsBetween(e.d, e.d).some(function (f) { return key(f.ko) === key(e.ko); }) && !e.mk) return;
      out.push(e);
    });
    return out.map(function (e) { var o = {}; for (var k in e) o[k] = e[k]; o.kind = 'event'; return o; }).sort(byDate);
  }
  function eventsOn(d) {
    var sp = specials(d, d), r = regular(d);
    if (r) {
      /* 시트에 같은 모임을 다른 시간으로 적으면 그것이 이긴다. 세겹줄기도회 토요일에는 토요가족기도회가 따로 없다. */
      var off = sp.some(function (e) { return key(e.ko).indexOf(r.base) >= 0 || (dow(d) === 6 && e.run === 'threefold2027'); });
      if (!off) { r.kind = 'regular'; sp.push(r); }
    }
    return sp;
  }
  function byDate(x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : 0; }

  /* 시트 읽기 (첫 화면 「교회 일정」과 같은 시트) */
  var SHEET = '1ZhTnlt_pjGUcSk8mpP2aXpMdw3_jurNNbZVAyVkWm28';
  function csv(t) {
    var R = [], row = [], f = '', q = false;
    for (var i = 0; i < t.length; i++) { var c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { f += c; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n') { row.push(f); R.push(row); row = []; f = ''; } else if (c !== '\r') f += c; }
    if (f || row.length) { row.push(f); R.push(row); } return R;
  }
  function day(v) {
    v = String(v || '').trim(); var m = v.match(/^(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
    if (!m) { m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (m) m = [0, m[3], m[1], m[2]]; }
    var d = m ? m[1] + '-' + pad(m[2]) + '-' + pad(m[3]) : ''; return valid(d) ? d : '';
  }
  function readSheet(t) {
    sheet = csv(String(t || '')).slice(1).map(function (c) {
      var ko = (c[1] || '').trim(); return { d: day(c[0]), ko: ko, en: (c[2] || '').trim() || ko, mk: (c[3] || '').trim(), me: (c[4] || '').trim() || (c[3] || '').trim() };
    }).filter(function (e) { return e.d && e.ko; });
    return sheet;
  }
  function loadSheet(cb) {
    if (!root.fetch) return;
    fetch('https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?tqx=out:csv').then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) { readSheet(t); cb(true); }).catch(function () { cb(false); });
  }

  root.GMCYear = { today: today, add: add, diff: diff, dow: dow, ymd: ymd, easter: easter, advent: advent, churchYear: churchYear, yearOf: yearOf, season: season, SEASONS: SEASONS,
    feasts: feasts, feastsBetween: feastsBetween, sundayName: sundayName, specials: specials, eventsOn: eventsOn, readSheet: readSheet, loadSheet: loadSheet };
})(typeof window !== 'undefined' ? window : globalThis);
