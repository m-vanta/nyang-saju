/* ==========================================================================
   app/taeguk.js — 묘연 V3 시그니처 그래픽
   --------------------------------------------------------------------------
   · 태극 감응도 : 한 원 안에 두 사람의 오행 색이 들어간 두 면 + 내부 등고선 결
                   + 중앙 곡선 + 균형선·십자별. 점수·퍼센트는 넣지 않는다.
   · 일월오봉도 : 산(겹겹의 능선) · 해(주홍 원) · 구름선(여의주 모티프)
   · 프레임     : 아치 · 전통 모서리 · 세로 인주 바
   모든 좌표는 viewBox 안에서 고정값이라, 같은 입력이면 항상 같은 그림이 나온다.
   ========================================================================== */
(function (global) {
  'use strict';

  /* 오행 색 — 면(fill)과 선(line)을 나눈다. 金·土는 흰 바탕에서 선으로 쓰기엔
     밝아서, 선용으로 한 단계 어두운 명도를 함께 둔다. */
  var ELEM = {
    목: { fill: '#254E47', line: '#254E47', soft: 'rgba(37,78,71,.06)', hj: '木', ko: '나무', short: '목' },
    화: { fill: '#C33224', line: '#C33224', soft: 'rgba(195,50,36,.05)', hj: '火', ko: '불', short: '화' },
    토: { fill: '#B49359', line: '#9C7B44', soft: 'rgba(180,147,89,.07)', hj: '土', ko: '흙', short: '토' },
    금: { fill: '#B7BDC4', line: '#7D868F', soft: 'rgba(183,189,196,.12)', hj: '金', ko: '쇠', short: '금' },
    수: { fill: '#192D40', line: '#192D40', soft: 'rgba(25,45,64,.05)', hj: '水', ko: '물', short: '수' }
  };
  var ELEM_ORDER = ['목', '화', '토', '금', '수'];

  var seq = 0;
  function uid() { return 'tg' + (++seq); }
  function elemOf(name) { return ELEM[name] || ELEM.토; }

  /* ---------------- 태극 곡선 ---------------- */
  /* 위 → 아래. 위쪽은 오른쪽으로, 아래쪽은 왼쪽으로 부푼 S자. */
  function lobes(cx, cy, R) {
    var kx = R * 0.767, ky1 = R * 0.712, ky2 = R * 0.110;
    var s = 'M' + cx + ' ' + (cy - R) +
      ' C' + (cx + kx) + ' ' + (cy - ky1) + ' ' + (cx + kx) + ' ' + (cy - ky2) + ' ' + cx + ' ' + cy +
      ' C' + (cx - kx) + ' ' + (cy + ky2) + ' ' + (cx - kx) + ' ' + (cy + ky1) + ' ' + cx + ' ' + (cy + R);
    return {
      s: s,
      right: s + ' A' + R + ' ' + R + ' 0 0 0 ' + cx + ' ' + (cy - R) + ' Z',
      left: s + ' A' + R + ' ' + R + ' 0 0 1 ' + cx + ' ' + (cy - R) + ' Z'
    };
  }

  /* 내부 등고선 — 두 면의 중심(눈)에서 번지는 동심원을 면으로 잘라 낸다.
     결과적으로 면의 경계를 따라 흐르는 겹겹의 결이 남는다. */
  function contours(eye, color, R, weight) {
    var out = '';
    var step = R * 0.062;
    var w = weight == null ? 1 : weight;
    for (var r = R * 0.10; r < R * 1.62; r += step) {
      var o = (0.52 - (r / (R * 1.62)) * 0.26) * w;
      out += '<circle cx="' + eye[0].toFixed(1) + '" cy="' + eye[1].toFixed(1) + '" r="' + r.toFixed(1) +
        '" fill="none" stroke="' + color + '" stroke-opacity="' + o.toFixed(2) + '" stroke-width="0.85"/>';
    }
    return out;
  }

  /* 십자별 — 균형선 위에 놓이는 작은 네 갈래 별 */
  function star(x, y, s, color, opacity) {
    var t = s * 0.26;
    return '<path d="M' + x + ' ' + (y - s) + ' L' + (x + t) + ' ' + (y - t) + ' L' + (x + s) + ' ' + y +
      ' L' + (x + t) + ' ' + (y + t) + ' L' + x + ' ' + (y + s) + ' L' + (x - t) + ' ' + (y + t) +
      ' L' + (x - s) + ' ' + y + ' L' + (x - t) + ' ' + (y - t) + ' Z" fill="' + color +
      '" fill-opacity="' + (opacity == null ? 1 : opacity) + '"/>';
  }

  /* ---------------- 태극 감응도 (본그래픽) ---------------- */
  /* o = { a, b, label, phrase, sub, cls, aria, plain } */
  function taegeuk(o) {
    o = o || {};
    var A = elemOf(o.a), B = elemOf(o.b);
    var id = uid();
    var cx = 200, cy = 200, R = 146;
    var L = lobes(cx, cy, R);
    /* 두 면의 색이 비슷하면(같은 오행·수↔목) 결의 농도로 면을 나눈다 */
    var alike = (A.line === B.line);
    var wA = 1, wB = alike ? 0.6 : 0.82;

    var body = '' +
      /* 바깥 괘선 */
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="#111" stroke-opacity=".18" stroke-width="1"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 7) + '" fill="none" stroke="#111" stroke-opacity=".07" stroke-width="1"/>' +

      /* 오른쪽 면 — A */
      '<g clip-path="url(#' + id + 'r)">' +
      '<path d="' + L.right + '" fill="' + A.fill + '" fill-opacity=".045"/>' +
      contours([246, 252], A.line, R, wA) +
      '<path d="' + L.right + '" fill="none" stroke="' + A.line + '" stroke-width="1.3" stroke-opacity=".9"/>' +
      '</g>' +

      /* 왼쪽 면 — B */
      '<g clip-path="url(#' + id + 'l)">' +
      '<path d="' + L.left + '" fill="' + B.fill + '" fill-opacity=".045"/>' +
      contours([154, 148], B.line, R, wB) +
      '<path d="' + L.left + '" fill="none" stroke="' + B.line + '" stroke-width="1.3" stroke-opacity=".9"/>' +
      '</g>' +

      /* 중앙 곡선 */
      '<path d="' + L.s + '" fill="none" stroke="#111" stroke-opacity=".34" stroke-width="1"/>' +

      /* 균형선 */
      '<g stroke="#111" stroke-opacity=".16" stroke-width="1">' +
      '<line x1="0" y1="' + cy + '" x2="' + cx + '" y2="' + cy + '"/>' +
      '<line x1="' + cx + '" y1="' + cy + '" x2="400" y2="' + cy + '"/>' +
      '<line x1="' + cx + '" y1="0" x2="' + cx + '" y2="' + (cy - R - 14) + '"/>' +
      '<line x1="' + cx + '" y1="' + (cy + R + 14) + '" x2="' + cx + '" y2="400"/>' +
      '</g>' +
      '<g stroke="#111" stroke-opacity=".3" stroke-width="1">' +
      '<line x1="0" y1="' + (cy - 5) + '" x2="0" y2="' + (cy + 5) + '"/>' +
      '<line x1="400" y1="' + (cy - 5) + '" x2="400" y2="' + (cy + 5) + '"/>' +
      '</g>' +
      star(cx, 22, 7, '#C33224', .9) +
      star(cx, 378, 5, '#111', .35);

    if (!o.plain) {
      body +=
        '<circle cx="' + cx + '" cy="' + cy + '" r="64" fill="#FFFFFF"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="64" fill="none" stroke="#111" stroke-opacity=".14" stroke-width="1"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="58" fill="none" stroke="' + A.line + '" stroke-opacity=".16" stroke-width="1"/>' +
        (o.label ? '<text class="tg-label" x="' + cx + '" y="' + (cy - 19) + '" text-anchor="middle">' + esc(o.label) + '</text>' : '') +
        (o.phrase ? '<text class="tg-phrase" x="' + cx + '" y="' + (cy + 9) + '" text-anchor="middle">' + esc(o.phrase) + '</text>' : '') +
        (o.sub ? '<text class="tg-sub" x="' + cx + '" y="' + (cy + 30) + '" text-anchor="middle">' + esc(o.sub) + '</text>' : '');
    }

    return '<svg class="taeguk ' + (o.cls || '') + '" viewBox="0 0 400 400" role="img" aria-label="' +
      esc(o.aria || ('태극 감응도 · ' + (o.label || '') + ' ' + (o.phrase || ''))) + '">' +
      '<defs><clipPath id="' + id + 'r"><path d="' + L.right + '"/></clipPath>' +
      '<clipPath id="' + id + 'l"><path d="' + L.left + '"/></clipPath></defs>' +
      body + '</svg>';
  }

  /* ---------------- 작은 태극 (목록·노드용) ---------------- */
  function mini(a, b, cls) {
    var A = elemOf(a), B = elemOf(b);
    var cx = 20, cy = 20, R = 17;
    var L = lobes(cx, cy, R);
    return '<svg class="mtg ' + (cls || '') + '" viewBox="0 0 40 40" aria-hidden="true">' +
      '<path d="' + L.right + '" fill="' + A.fill + '" fill-opacity=".9"/>' +
      '<path d="' + L.left + '" fill="' + B.fill + '" fill-opacity=".9"/>' +
      '<path d="' + L.s + '" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-opacity=".9"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="#111" stroke-opacity=".22" stroke-width="1"/>' +
      '</svg>';
  }

  /* ---------------- 오행 조화 5원 ---------------- */
  /* countsA / countsB: {목:2, 화:1 ...}  center: 관계 결 텍스트 */
  function elemRing(o) {
    var A = o.countsA || {}, B = o.countsB || {};
    var cx = 170, cy = 168, RR = 112;
    var pos = {};
    ELEM_ORDER.forEach(function (e, i) {
      var ang = (-90 + i * 72) * Math.PI / 180;
      pos[e] = [cx + RR * Math.cos(ang), cy + RR * Math.sin(ang)];
    });
    /* 상생 오각형 */
    var penta = ELEM_ORDER.map(function (e) { var p = pos[e]; return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    /* 상극 별 */
    var kills = { 목: '토', 토: '수', 수: '화', 화: '금', 금: '목' };
    var pentagram = ELEM_ORDER.map(function (e) {
      var t = pos[e], u = pos[kills[e]];
      return '<line x1="' + t[0].toFixed(1) + '" y1="' + t[1].toFixed(1) + '" x2="' + u[0].toFixed(1) + '" y2="' + u[1].toFixed(1) + '"/>';
    }).join('');

    var nodes = ELEM_ORDER.map(function (e) {
      var p = pos[e], E = ELEM[e];
      var a = A[e] || 0, b = B[e] || 0;
      return '<g>' +
        '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="24" fill="' + E.fill + '" fill-opacity=".10"/>' +
        '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="24" fill="none" stroke="' + E.line + '" stroke-width="1.2"/>' +
        '<text class="er-hj" x="' + p[0].toFixed(1) + '" y="' + (p[1] + 1).toFixed(1) + '" text-anchor="middle">' + E.hj + '</text>' +
        '<text class="er-ko" x="' + p[0].toFixed(1) + '" y="' + (p[1] + 44).toFixed(1) + '" text-anchor="middle">' + E.short + '</text>' +
        '<text class="er-n" x="' + p[0].toFixed(1) + '" y="' + (p[1] + 62).toFixed(1) + '" text-anchor="middle">' + a + ' · ' + b + '</text>' +
        '</g>';
    }).join('');

    return '<svg class="ering" viewBox="0 0 340 344" role="img" aria-label="오행 조화 오원">' +
      '<polygon points="' + penta + '" fill="none" stroke="#111" stroke-opacity=".22" stroke-width="1"/>' +
      '<g stroke="#111" stroke-opacity=".10" stroke-width="1" stroke-dasharray="3 5">' + pentagram + '</g>' +
      nodes +
      '<text class="er-center-label" x="' + cx + '" y="' + (cy - 12) + '" text-anchor="middle">오행 조화</text>' +
      '<text class="er-center" x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle">' + esc(o.center || '') + '</text>' +
      '<text class="er-legend" x="' + cx + '" y="' + (cy + 40) + '" text-anchor="middle">나 · 상대</text>' +
      '</svg>';
  }

  /* ---------------- 일월오봉도 ---------------- */
  /* 골과 봉우리를 번갈아 잇되, 봉우리로 들어오고 나가는 사면을 급하게 두어 꼭짓점이 뾰족해진다.
     같은 path 를 아래로 조금씩 옮겨 겹치면 판화처럼 겹겹의 능선이 된다. */
  function ridgeD(pts) {
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1];
      var dx = b[0] - a[0], dy = b[1] - a[1];
      var c1, c2;
      if (b[2]) {            /* 골 → 봉우리 : 골에 머물다가 급히 숫는다 */
        c1 = [a[0] + dx * 0.62, a[1]];
        c2 = [b[0] - dx * 0.10, b[1] - dy * 0.58];
      } else if (a[2]) {     /* 봉우리 → 골 : 급히 내려와 골에 누운다 */
        c1 = [a[0] + dx * 0.10, a[1] - dy * 0.58];
        c2 = [a[0] + dx * 0.58, b[1]];
      } else {
        c1 = [a[0] + dx * 0.45, a[1]];
        c2 = [b[0] - dx * 0.45, b[1]];
      }
      d += ' C' + c1[0].toFixed(1) + ' ' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) +
        ' ' + b[0] + ' ' + b[1];
    }
    return d;
  }
  var ILWOL_FRONT = ridgeD([[-10, 168], [14, 126], [38, 86, 1], [68, 132], [96, 118], [124, 50, 1],
    [156, 126], [178, 118], [202, 90, 1], [234, 126], [256, 114], [278, 56, 1], [306, 126],
    [330, 96, 1], [352, 142], [382, 168]]);
  var ILWOL_BACK = ridgeD([[-10, 168], [24, 146], [60, 118, 1], [98, 150], [134, 140], [170, 112, 1],
    [206, 148], [236, 138], [268, 116, 1], [302, 148], [338, 130, 1], [382, 168]]);

  /* o = { sun: true, cls, dense } */
  function ilwol(o) {
    o = o || {};
    var n = o.dense ? 4 : 3;
    var layers = '';
    layers += '<path d="' + ILWOL_BACK + '" fill="none" stroke="#111" stroke-opacity=".16" stroke-width="1"/>';
    layers += '<path d="' + ILWOL_BACK + '" transform="translate(0,7)" fill="none" stroke="#111" stroke-opacity=".07" stroke-width="1"/>';
    for (var k = 0; k < n; k++) {
      layers += '<path d="' + ILWOL_FRONT + '" transform="translate(0,' + (k * 6) + ')" fill="none" stroke="#111" stroke-opacity="' +
        (0.82 - k * 0.22).toFixed(2) + '" stroke-width="' + (k === 0 ? 1.5 : 0.9) + '"/>';
    }
    var sun = o.sun === false ? '' :
      '<circle cx="286" cy="46" r="29" fill="#C33224"/>';
    var clouds = '' +
      '<g fill="none" stroke="#111" stroke-opacity=".32" stroke-width="1">' +
      '<path d="M28 132 q -15 0 -15 -10 q 0 -9 10 -9 q 8 0 9 8"/>' +
      '<path d="M28 132 q 27 0 27 -11 q 0 -10 -12 -10 q -9 0 -10 8"/>' +
      '<path d="M148 150 q -12 0 -12 -8 q 0 -7 8 -7 q 6 0 7 6"/>' +
      '<path d="M148 150 q 20 0 20 -8 q 0 -7 -9 -7 q -7 0 -8 6"/>' +
      '</g>';
    return '<svg class="ilwol ' + (o.cls || '') + '" viewBox="0 0 360 180" aria-hidden="true">' +
      sun + layers + clouds + '</svg>';
  }

  /* 구름선 — 화면 모서리 장식 */
  function cloudLine(cls) {
    return '<svg class="cloudline ' + (cls || '') + '" viewBox="0 0 160 90" aria-hidden="true">' +
      '<g fill="none" stroke="#111" stroke-opacity=".28" stroke-width="1">' +
      '<path d="M10 62 q -6 0 -6 -5 q 0 -5 6 -5 q 6 0 6 5"/>' +
      '<path d="M10 62 q 30 0 30 -10 q 0 -9 -11 -9 q -8 0 -9 7"/>' +
      '<path d="M52 76 q 34 0 34 -11 q 0 -9 -12 -9 q -9 0 -10 8"/>' +
      '<path d="M96 44 q 26 0 26 -9 q 0 -8 -10 -8 q -8 0 -9 7"/>' +
      '</g></svg>';
  }

  /* ---------------- 인연 개봉 연결선 ---------------- */
  /* opened / total 만큼 선이 채워진다 */
  function connection(o) {
    var A = elemOf(o.a), B = elemOf(o.b);
    var opened = Math.max(0, Math.min(o.total, o.opened));
    var cy = 30, x1 = 48, x2 = 252, R = 15;
    var seg = (x2 - x1) / o.total;
    var reach = x1 + seg * opened;
    var dots = '';
    for (var i = 1; i < o.total; i++) {
      var x = x1 + seg * i;
      dots += '<circle cx="' + x.toFixed(1) + '" cy="' + cy + '" r="' + (i <= opened ? 4 : 3) + '" fill="' +
        (i <= opened ? '#C33224' : '#FFFFFF') + '" stroke="#111" stroke-opacity="' + (i <= opened ? '.5' : '.22') + '" stroke-width="1"/>';
    }
    function lobe(cx, first) {
      var L = lobes(cx, cy, R);
      var a = first ? A : B, b = first ? B : A;
      return '<path d="' + L.right + '" fill="' + a.fill + '"/>' +
        '<path d="' + L.left + '" fill="' + b.fill + '"/>' +
        '<path d="' + L.s + '" fill="none" stroke="#FFFFFF" stroke-width="1"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="#111" stroke-opacity=".22"/>';
    }
    return '<svg class="conn" viewBox="0 0 300 62" role="img" aria-label="인연 개봉 ' + opened + ' / ' + o.total + ' 연결">' +
      '<line x1="' + x1 + '" y1="' + cy + '" x2="' + x2 + '" y2="' + cy + '" stroke="#111" stroke-opacity=".14" stroke-width="1"/>' +
      '<line x1="' + x1 + '" y1="' + cy + '" x2="' + reach.toFixed(1) + '" y2="' + cy + '" stroke="#C33224" stroke-width="1.6"/>' +
      dots + lobe(26, true) + lobe(274, false) +
      '<text class="conn-n" x="150" y="58" text-anchor="middle">' + opened + ' / ' + o.total + '</text>' +
      '</svg>';
  }

  /* ---------------- 관계 결 텍스트 ---------------- */
  /* 같은 오행 → ‘수비화’, 상생 → ‘목화상생’, 상극 → ‘목토상극’ */
  function compactRelation(mine, yours, kind) {
    var a = elemOf(mine).short, b = elemOf(yours).short;
    if (kind === '비화' || mine === yours) return a + '비화';
    if (kind === '상생') return a + b + '상생';
    return a + b + '상극';
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  global.MY_TAEGUK = {
    ELEM: ELEM,
    ELEM_ORDER: ELEM_ORDER,
    elemOf: elemOf,
    taegeuk: taegeuk,
    mini: mini,
    elemRing: elemRing,
    ilwol: ilwol,
    ILWOL_FRONT: ILWOL_FRONT,
    ILWOL_BACK: ILWOL_BACK,
    cloudLine: cloudLine,
    connection: connection,
    compactRelation: compactRelation,
    esc: esc
  };
})(typeof window !== 'undefined' ? window : globalThis);
