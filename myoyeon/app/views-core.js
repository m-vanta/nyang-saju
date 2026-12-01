/* ==========================================================================
   app/views-core.js — CORE 01 인연 지도 · CORE 02 인연궤도 · CORE 03 연애 미리보기
   ========================================================================== */
(function (global) {
  'use strict';

  var MY = global.MY;
  var REL = global.MY_REL;
  var AXES = global.MY_VALUES;
  var SCEN = global.MY_SCENARIOS;

  var ELEM_CHAR = {
    목: '천천히 자라되 방향이 분명한 사람',
    화: '감정이 먼저 웃는 사람, 온도가 보이는 사람',
    토: '자리를 지키고 말보다 행동이 앞서는 사람',
    금: '정리가 빠르고 기준이 분명한 사람',
    수: '받아 주고 흐르는 사람, 대화가 깊은 사람'
  };
  var ELEM_COLOR = { 목: '#2C443B', 화: '#A93226', 토: '#B5945B', 금: '#6E6A60', 수: '#1F2B45' };
  var ELEM_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };

  function basisChip(text) { return '<span class="tag">' + MY.esc(text) + '</span>'; }
  function secHead(no, title, basis) {
    return '<div class="sec-head"><span class="sec-no"><span>' + no + '</span>' + title + '</span>' + (basis ? '<span class="basis">' + basis + '</span>' : '') + '</div>';
  }

  /* ==================================================================
     CORE 01 · 나의 인연 지도
     ================================================================== */
  MY.define('map', function () {
    var m = MY.me();
    var st = MY.get();
    var c = m.chart;
    var t = m.type;
    var name = m.profile.name;

    var dominant = c.tiedMax.length > 1
      ? c.tiedMax.join('·') + '이 함께 큰 편'
      : c.tiedMax[0] + '이 가장 큰 편';
    var lacking = c.lacking.length ? c.lacking.join('·') + '이 거의 없는 편' : '다섯 오행이 모두 있는 편';

    var drawElem = global.NyangTables.ELEM_MAKES[c.dayMasterElem];
    var tensionElem = global.NyangTables.ELEM_KILLED[c.dayMasterElem];

    var survey = AXES.map(function (axis) {
      var o = REL.optionOf(axis, st.values[axis.id]);
      return '<div class="kv-row"><span class="kv-k">' + axis.label + '</span><span class="kv-v">' +
        (o ? '‘' + o.label + '’' : '—') + (o ? '<small>' + o.need + '</small>' : '') + '</span></div>';
    }).join('');

    var musts = (st.musts || []).map(function (id) {
      var axis = REL.axisOf(id);
      var o = REL.optionOf(axis, st.values[id]);
      return '<div class="kv-row"><span class="kv-k">' + (axis ? axis.label : id) + '</span><span class="kv-v">' +
        (o ? '‘' + o.label + '’' : '') + '</span></div>';
    }).join('');

    var elemRows = ['목', '화', '토', '금', '수'].map(function (e) {
      var n = c.counts[e];
      var pct = c.total ? Math.round(n / c.total * 100) : 0;
      return '<div class="elem-row"><span class="elem-name">' + e + '<span class="hj">' + ELEM_HANJA[e] + '</span></span>' +
        '<span class="elem-track"><i style="width:' + pct + '%;background:' + ELEM_COLOR[e] + '"></i></span>' +
        '<span class="elem-n">' + n + '</span></div>';
    }).join('');

    var html = '<div class="page">' +
      '<div class="form-head">' +
      '<p class="kicker">Core 01 · 나의 인연 지도</p>' +
      '<h1 class="h1 mt-14">나는 어떤 사람에게 끌리고,<br/>어떤 관계를 원하는 사람일까</h1>' +
      '<p class="lead">상대를 찾기 전에, 내 결부터 봅니다.</p>' +
      '</div>' +

      '<div class="ident">' +
      MY.face(t) +
      '<div class="ident-body">' +
      '<div class="ident-name">' + MY.esc(name) + '</div>' +
      '<div class="ident-sub">' + t.hanja + ' · ' + t.short + ' · ' + t.name + '</div>' +
      '<div class="tags">' + basisChip('일주 ' + c.pillars.day.hanja) + basisChip('일간 ' + c.dayMasterHanja) +
      (c.flags.hourUnknown ? basisChip('시주 없음 · 6글자') : basisChip('사주 8글자')) + '</div>' +
      '</div>' +
      MY.stamp() +
      '</div>' +
      '<p class="body mt-20">' + MY.esc(t.essence) + '</p>' +

      '<section class="sec">' + secHead('01', '팔자 고양이', '[명리]') +
      '<h3 class="h3">' + MY.esc(t.name) + ' <span class="serif" style="color:var(--muted);font-size:13px">' + t.hanja + '</span></h3>' +
      '<p class="body mt-14">' + MY.esc(t.love.replace(/\{name\}/g, name)) + '</p>' +
      '</section>' +

      '<section class="sec">' + secHead('02', '오행의 균형', '[명리]') +
      '<div>' + elemRows + '</div>' +
      '<p class="cap mt-14">가장 큰 기운은 <span class="strong">' + dominant + '</span>, ' + lacking + '. 이 균형이 연애에서 드러나는 방식이 아래 두 가지예요.</p>' +
      '</section>' +

      '<section class="sec">' + secHead('03', '끌림의 유형', '[명리 · 가설]') +
      '<h3 class="h3">먼저 마음이 가는 쪽</h3>' +
      '<p class="body mt-8">내 기운이 낳는 ' + drawElem + '의 결 — ' + ELEM_CHAR[drawElem] + '. ' +
      MY.esc(name) + ' 님은 이 결을 가진 사람에게 먼저 다가가고 싶어지는 편이에요.</p>' +
      '<h3 class="h3 mt-28">자꾸 눈이 가는 쪽</h3>' +
      '<p class="body mt-8">나를 누르는 ' + tensionElem + '의 결 — ' + ELEM_CHAR[tensionElem] + '. ' +
      '편하지만은 않은데 자꾸 신경이 쓰이는 쪽이에요. 끌림과 긴장이 같이 오는 조합입니다.</p>' +
      '<div class="note"><div class="note-head">' + MY.face(t, 'face--xs') + '<span class="note-who">냥도사 해설</span></div>' +
      '<p>오행의 상생·상극은 기질이 서로 어떻게 닿는지를 설명하는 관점이에요. 누가 더 맞는 사람인지를 가르는 기준은 아니에요.</p>' +
      '<span class="basis">근거 · 일간 ' + c.dayMasterHanja + ' · 오행 분포</span></div>' +
      '</section>' +

      '<section class="sec">' + secHead('04', '관계의 욕구', '[설문]') +
      '<p class="body">다섯 답이 ' + MY.esc(name) + ' 님이 관계에서 채우려는 것들이에요. 이게 비어 있으면 사소한 일이 서운함으로 남아요.</p>' +
      '<div class="kv mt-14">' + survey + '</div>' +
      '</section>' +

      '<section class="sec">' + secHead('05', '연애 주의점', '[기질]') +
      t.caution.map(function (x, i) {
        return '<div class="fr"><span class="fr-no">' + (i + 1) + '</span><p>' + MY.esc(x.text.replace(/\{name\}/g, name)) + '</p></div>';
      }).join('') +
      '</section>' +

      '<section class="sec">' + secHead('06', '나의 필수 조건', '[설문]') +
      (musts ? '<div class="kv">' + musts + '</div><p class="cap mt-8">상대가 다른 답을 고르면 인연 상세에서 짚어 드려요.</p>' : '<p class="body">아직 필수 조건을 고르지 않았어요.</p>') +
      '<div class="kv mt-14">' +
      '<div class="kv-row"><span class="kv-k">희망 연령</span><span class="kv-v">만 ' + m.profile.prefAge.min + '세 ~ 만 ' + m.profile.prefAge.max + '세</span></div>' +
      '<div class="kv-row"><span class="kv-k">생활권</span><span class="kv-v">' + MY.esc(m.profile.area) + '</span></div>' +
      '<div class="kv-row"><span class="kv-k">연애 목적</span><span class="kv-v">' + MY.esc(m.profile.purpose) + '</span></div>' +
      '</div>' +
      '<button class="textlink mt-20" data-edit>내 정보 수정하기 ' + MY.icon('chev') + '</button>' +
      '</section>' +

      '<section class="sec">' + secHead('07', '인연 카드', '[공유용]') +
      cardPreview(m, t, c) +
      '<div class="btn-row btn-row--inline mt-20"><button class="btn btn--sm" data-save-card>이미지로 저장</button>' +
      '<button class="btn btn--sm btn--line" data-share-card>공유하기</button></div>' +
      '</section>' +

      '<div class="btn-row mt-36"><button class="btn btn--arrow" data-go="orbit">인연궤도 열기</button></div>' +
      '<div class="foot"><div class="foot-brand"><span class="stamp stamp--sm" aria-hidden="true">妙<br/>緣</span>妙緣 · 猫道士 解說</div>' +
      '<p>사주 해석[명리] · 설문 응답[설문] · 관계에 대한 가설[가설]을 구분해 보여 드려요. 점수와 순위는 만들지 않습니다.</p></div>' +
      '</div>';

    return {
      html: html,
      mount: function (root) {
        root.querySelector('[data-edit]').addEventListener('click', function () {
          var st = MY.get();
          st.onboard.edit = true;
          st.onboard.step = 1;
          st.onboard.draft = null;
          MY.save();
          MY.go('onboard');
        });
        root.querySelector('[data-save-card]').addEventListener('click', function () { exportCard(m, t, c); });
        root.querySelector('[data-share-card]').addEventListener('click', function () { shareCard(m, t, c); });
      }
    };
  });

  function cardPreview(m, t, c) {
    return '<div class="share-card">' +
      '<div class="sc-top"><span class="sc-brand">妙緣</span><span class="sc-en">Myoyeon · 나의 인연 카드</span></div>' +
      '<span class="sc-slit" aria-hidden="true"></span>' +
      '<div class="sc-face-in">' + MY.face(t) + '</div>' +
      '<div class="sc-name">' + MY.esc(m.profile.name) + '</div>' +
      '<div class="sc-type">' + MY.esc(t.name) + ' · ' + t.hanja + '</div>' +
      '<p class="sc-essence">' + MY.esc(t.essence) + '</p>' +
      '<div class="sc-meta">일주 ' + c.pillars.day.hanja + ' · ' + c.dayMasterHanja + ' · 오행 ' + c.tiedMax.join('·') + '</div>' +
      '<div class="sc-tags">' + (t.tags || []).map(function (x) { return '<span>' + MY.esc(x) + '</span>'; }).join('') + '</div>' +
      '<div class="sc-foot"><p>묘하게 끌리는 데는 이유가 있으니까</p><span>사주로 관심을 갖고 · 가치관으로 확인하고 · 대화로 결정한다</span></div>' +
      '</div>';
  }

  function exportCard(m, t, c) {
    var canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1350;
    var ctx = canvas.getContext('2d');
    var fonts = (document.fonts && document.fonts.load)
      ? Promise.all([
        document.fonts.load('800 78px Paperlogy'),
        document.fonts.load('700 34px Paperlogy'),
        document.fonts.load('400 34px Paperlogy'),
        document.fonts.load('400 30px "Myoyeon Serif"'),
        document.fonts.load('400 26px "Myoyeon Hanja"')
      ]).catch(function () { })
      : Promise.resolve();
    var image = new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = 'assets/faces/' + t.face;
    });
    Promise.all([fonts, image]).then(function (res) {
      drawCard(ctx, m, t, c, res[1]);
      download(canvas);
    });
  }

  function sealOnCanvas(ctx, x, y, w, h) {
    ctx.fillStyle = '#A93226';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(247,240,228,.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
    ctx.fillStyle = '#F7F0E4';
    ctx.textAlign = 'center';
    ctx.font = '400 26px "Myoyeon Hanja", serif';
    ctx.fillText('妙', x + w / 2, y + h / 2 - 2);
    ctx.fillText('緣', x + w / 2, y + h / 2 + 28);
  }

  function drawCard(ctx, m, t, c, img) {
    var W = 1080, H = 1350;
    ctx.fillStyle = '#F3EDE2'; ctx.fillRect(0, 0, W, H);

    /* 종이 결 */
    ctx.save();
    for (var i = 0; i < 2400; i++) {
      var gx = Math.random() * W, gy = Math.random() * H;
      ctx.fillStyle = 'rgba(18,20,26,' + (Math.random() * 0.03).toFixed(3) + ')';
      ctx.fillRect(gx, gy, 1.4, 1.4);
    }
    ctx.restore();

    /* 이중 괘선 */
    ctx.strokeStyle = 'rgba(18,20,26,.34)';
    ctx.lineWidth = 2;
    ctx.strokeRect(44, 44, W - 88, H - 88);
    ctx.strokeStyle = 'rgba(18,20,26,.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(60, 60, W - 120, H - 120);

    /* 상단 */
    ctx.textAlign = 'left';
    ctx.fillStyle = '#12141A';
    ctx.font = '400 34px "Myoyeon Hanja", serif';
    ctx.fillText('妙緣', 92, 132);
    ctx.fillStyle = 'rgba(18,20,26,.45)';
    ctx.font = '700 16px Paperlogy, sans-serif';
    ctx.fillText('M Y O Y E O N', 218, 128);

    sealOnCanvas(ctx, W - 132, 96, 48, 66);

    /* 고양이 */
    if (img) {
      ctx.save();
      ctx.beginPath(); ctx.arc(W / 2, 408, 150, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#EAE2D3'; ctx.fillRect(W / 2 - 160, 258, 320, 320);
      ctx.drawImage(img, W / 2 - 158, 258, 316, 316);
      ctx.restore();
      ctx.beginPath(); ctx.arc(W / 2, 408, 150, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(18,20,26,.28)'; ctx.lineWidth = 2; ctx.stroke();
    }

    /* 이름 */
    ctx.textAlign = 'center';
    ctx.fillStyle = '#12141A';
    ctx.font = '800 78px Paperlogy, sans-serif';
    ctx.fillText(m.profile.name, W / 2, 706);

    ctx.font = '700 30px Paperlogy, sans-serif';
    ctx.fillStyle = '#A93226';
    ctx.fillText(t.name + ' · ' + t.hanja, W / 2, 762);

    /* 한 줄 */
    ctx.font = '400 32px "Myoyeon Serif", serif';
    ctx.fillStyle = 'rgba(18,20,26,.78)';
    wrapText(ctx, t.essence, W / 2, 844, 760, 52, 2);

    /* 규칙선 */
    ctx.strokeStyle = 'rgba(18,20,26,.18)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(180, 952); ctx.lineTo(W - 180, 952); ctx.stroke();

    ctx.font = '500 22px Paperlogy, sans-serif';
    ctx.fillStyle = 'rgba(18,20,26,.55)';
    ctx.fillText('일주 ' + c.pillars.day.hanja + '   ·   일간 ' + c.dayMasterHanja + '   ·   오행 ' + c.tiedMax.join('·'), W / 2, 998);

    var tags = (t.tags || []).join('   ·   ');
    if (tags) {
      ctx.font = '400 22px Paperlogy, sans-serif';
      ctx.fillStyle = 'rgba(18,20,26,.42)';
      ctx.fillText(tags, W / 2, 1042);
    }

    /* 하단 */
    ctx.font = '400 32px "Myoyeon Serif", serif';
    ctx.fillStyle = '#12141A';
    ctx.fillText('묘하게 끌리는 데는 이유가 있으니까', W / 2, 1150);
    ctx.font = '400 19px Paperlogy, sans-serif';
    ctx.fillStyle = 'rgba(18,20,26,.45)';
    ctx.fillText('사주로 관심을 갖고 · 가치관으로 확인하고 · 대화로 결정한다', W / 2, 1196);
    ctx.font = '400 16px Paperlogy, sans-serif';
    ctx.fillStyle = 'rgba(18,20,26,.3)';
    ctx.fillText('묘연 妙緣 · 사주와 가치관 기반 관계 탐색', W / 2, 1250);
  }

  function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
    var words = String(text).split(' ');
    var line = '', lines = [];
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    lines.slice(0, maxLines).forEach(function (l, i) { ctx.fillText(l, x, y + i * lineH); });
  }

  function download(canvas) {
    canvas.toBlob(function (blob) {
      if (!blob) { MY.toast('이미지를 만들지 못했어요'); return; }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = 'myoyeon-card.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      MY.toast('인연 카드를 저장했어요');
    }, 'image/png');
  }

  function shareCard(m, t) {
    var text = '묘연 · 나의 인연 카드 — ' + m.profile.name + ' / ' + t.name + ' (' + t.hanja + ')\n' + t.essence + '\n“묘하게 끌리는 데는 이유가 있으니까.”';
    if (navigator.share) {
      navigator.share({ title: '묘연 · 나의 인연 카드', text: text, url: location.origin + location.pathname }).catch(function () { });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function () { MY.toast('카드 문구를 복사했어요'); });
    } else {
      MY.toast('공유를 지원하지 않는 브라우저예요');
    }
  }

  /* ==================================================================
     CORE 02 · 인연궤도
     ================================================================== */
  MY.define('orbit', function () {
    var m = MY.me();
    var views = MY.visiblePeople();
    var groups = { '공명': [], '보완': [], '탐색': [] };
    views.forEach(function (v) { groups[v.orbit.type].push(v); });

    if (!views.length) {
      return {
        html: '<div class="page"><p class="kicker">Core 02 · 인연궤도</p><h1 class="h1 mt-14">조건에 맞는 인연이 없어요</h1>' +
          '<p class="lead">희망 연령이나 생활권을 조금 넓히면 궤도에 오르는 인연이 생겨요.</p>' +
          '<div class="btn-row"><button class="btn" data-edit>조건 넓히기</button><button class="btn btn--line" data-go="map">나의 인연 지도</button></div></div>',
        mount: function (root) {
          root.querySelector('[data-edit]').addEventListener('click', function () {
            var st = MY.get(); st.onboard.edit = true; st.onboard.step = 2; st.onboard.draft = null; MY.save(); MY.go('onboard');
          });
        }
      };
    }

    var positions = layout(groups);
    var svg = orbitSvg(positions);
    var tone = { '공명': 'brass', '보완': 'pine', '탐색': 'stone' };
    var nodes = positions.map(function (p) {
      var v = p.v;
      var lx = (p.cos * 34).toFixed(1), ly = (p.sin * 22).toFixed(1);
      return '<button class="node" data-node="' + v.person.id + '" data-tone="' + tone[v.orbit.type] + '" style="left:' + p.x + '%;top:' + p.y + '%" aria-label="' + MY.esc(v.person.name) + ' 인연 상세">' +
        MY.face(v.type) + '<span class="nm" style="left:calc(50% + ' + lx + 'px);top:calc(50% + ' + ly + 'px)">' + MY.esc(v.person.name) + '</span></button>';
    }).join('');

    var swatch = { '공명': '#C9A96A', '보완': '#9FB3A6', '탐색': '#9A9388' };
    var legend = '<div class="legend">' + ['공명', '보완', '탐색'].map(function (k) {
      var desc = k === '공명' ? '닮은 결을 발견하는 관계' : k === '보완' ? '다른 장점이 채워지는 관계' : '차이를 알아가는 관계';
      return '<div><span class="lw"><span class="dot" style="background:' + swatch[k] + '"></span>' + k + '<span class="lc">' + groups[k].length + '</span></span>' +
        '<span class="ld">' + desc + '</span></div>';
    }).join('') + '</div>';

    var list = ['공명', '보완', '탐색'].map(function (k, gi) {
      var arr = groups[k];
      if (!arr.length) return '';
      return '<section class="sec">' + secHead('0' + (gi + 1), k + ' 궤도', arr.length + '명') + '<div>' +
        arr.map(function (v) {
          return '<button class="person-row" data-node="' + v.person.id + '">' + MY.face(v.type, 'face--sm') +
            '<span class="person-main"><span class="person-name">' + MY.esc(v.person.name) + ' ' + MY.kindChip(k) + '</span>' +
            '<span class="person-sub">' + MY.ageOf(v.person.ageYear) + '세 · ' + MY.esc(v.person.area) + ' · ' + MY.esc(v.person.job) + '</span></span>' +
            MY.icon('chev') + '</button>';
        }).join('') + '</div></section>';
    }).join('');

    var html = '<div class="page">' +
      '<div class="stage-band">' +
      '<p class="kicker">Core 02 · 인연궤도</p>' +
      '<h1 class="stage-title"><b>' + MY.esc(m.profile.name) + '</b> 님을 중심으로<br/>같은 결의 인연이 놓였어요</h1>' +
      '<p class="stage-lead">조건만 맞는 사람이 아니라, 어떤 관계를 만들 수 있는 사람인지 봅니다.</p>' +
      '<div class="orbit-stage">' + svg +
      '<div class="orbit-center"><span class="hanja">妙緣</span><span class="nm">' + MY.esc(m.profile.name) + '</span><span class="sm">' + m.type.name + '</span></div>' + nodes + '</div>' +
      legend +
      '<p class="orbit-note">궤도는 관계의 결이고, 순위가 아니에요. 같은 궤도 안의 순서에도 의미가 없습니다.</p>' +
      '<p class="orbit-note">지금 보시는 인연 ' + views.length + '명은 화면 확인용 데모 프로필이에요. 실제 회원이 아닙니다.</p>' +
      '</div>' +
      list +
      '<div class="btn-row mt-28"><button class="btn btn--line" data-go="apply">실제 소개팅 참여 신청하기</button></div>' +
      '</div>';

    return {
      html: html,
      mount: function (root) {
        root.querySelectorAll('[data-node]').forEach(function (b) {
          b.addEventListener('click', function () { MY.go('person/' + b.getAttribute('data-node')); });
        });
      }
    };
  });

  function layout(groups) {
    var keys = ['공명', '보완', '탐색'];
    var total = keys.reduce(function (n, k) { return n + groups[k].length; }, 0);
    var active = keys.filter(function (k) { return groups[k].length; });
    var gap = active.length > 1 ? 15 : 0;
    var usable = 360 - gap * active.length;
    var out = [];
    var cursor = -90 - 12;
    active.forEach(function (k) {
      var n = groups[k].length;
      var span = usable * (n / total);
      var pad = Math.min(13, span / (n * 2.1));
      var start = cursor + pad / 2;
      var inner = span - pad;
      groups[k].forEach(function (v, i) {
        var ang = start + inner * ((i + 0.5) / n);
        var rad = ang * Math.PI / 180;
        out.push({ v: v, ang: ang, x: 50 + 30.6 * Math.cos(rad), y: 50 + 37.2 * Math.sin(rad), key: k, cos: Math.cos(rad), sin: Math.sin(rad) });
      });
      cursor += span + gap;
    });
    return out;
  }

  function orbitSvg(positions) {
    var cx = 175, cy = 210, rx = 107, ry = 150;
    var colors = { '공명': '#C9A96A', '보완': '#9FB3A6', '탐색': '#9A9388' };
    function pt(ang) {
      var r = ang * Math.PI / 180;
      return [cx + rx * Math.cos(r), cy + ry * Math.sin(r)];
    }
    /* 눈금 — 천문도 테두리 */
    var ticks = '';
    for (var i = 0; i < 72; i++) {
      var a = (i / 72) * Math.PI * 2;
      var r1 = 168, r2 = i % 6 === 0 ? 156 : 162;
      ticks += '<line x1="' + (cx + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (cy + r1 * Math.sin(a) * 0.92).toFixed(1) +
        '" x2="' + (cx + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (cy + r2 * Math.sin(a) * 0.92).toFixed(1) + '"/>';
    }
    var arcs = '';
    ['공명', '보완', '탐색'].forEach(function (k) {
      var pts = positions.filter(function (p) { return p.key === k; });
      if (!pts.length) return;
      var a0 = pts[0].ang - 9, a1 = pts[pts.length - 1].ang + 9;
      if (pts.length === 1) { a0 = pts[0].ang - 16; a1 = pts[0].ang + 16; }
      var p0 = pt(a0), p1 = pt(a1);
      var large = (a1 - a0) > 180 ? 1 : 0;
      arcs += '<path d="M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) +
        ' A' + rx + ' ' + ry + ' 0 ' + large + ' 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) +
        '" fill="none" stroke="' + colors[k] + '" stroke-width="1.6" opacity=".85" stroke-linecap="round"/>';
    });
    return '<svg viewBox="0 0 350 396" aria-hidden="true">' +
      '<g stroke="rgba(201,169,106,.34)" stroke-width=".7">' + ticks + '</g>' +
      '<ellipse cx="175" cy="210" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="rgba(243,237,226,.26)" stroke-width="1" stroke-dasharray="2 5"/>' +
      '<ellipse cx="175" cy="210" rx="72" ry="101" fill="none" stroke="rgba(243,237,226,.10)" stroke-width="1"/>' +
      '<ellipse cx="175" cy="210" rx="140" ry="190" fill="none" stroke="rgba(243,237,226,.08)" stroke-width="1"/>' +
      arcs +
      '<circle cx="175" cy="210" r="62" fill="none" stroke="rgba(201,169,106,.22)" stroke-width="1"/>' +
      '</svg>';
  }

  /* ==================================================================
     인연 상세
     ================================================================== */
  MY.define('person', function (r) {
    var person = MY.personById(r.id);
    if (!person) { return { html: '<div class="page"><p class="body">인연을 찾지 못했어요.</p></div>' }; }
    var st = MY.get();
    st.ui.person = person.id; MY.save();
    var v = MY.viewOf(person);
    var m = MY.me();
    var cmp = v.orbit.compare;
    var rel = v.orbit.relation;

    var condRows =
      '<div class="kv-row"><span class="kv-k">희망 연령</span><span class="kv-v">' + MY.ageOf(person.ageYear) + '세 ' +
      '<small>내 희망 ' + v.cond.ageRange.min + '~' + v.cond.ageRange.max + '세 · ' + (v.cond.ageOk ? '범위 안' : '범위 밖') + '</small></span></div>' +
      '<div class="kv-row"><span class="kv-k">생활권</span><span class="kv-v">' + MY.esc(person.area) + '<small>' + MY.esc(m.profile.area) + ' 기준 · ' + v.cond.areaLabel + '</small></span></div>' +
      '<div class="kv-row"><span class="kv-k">연애 목적</span><span class="kv-v">' + MY.esc(person.purpose) + '<small>' + v.cond.purpose.label + '</small></span></div>' +
      (v.cond.musts.mine.length ? '<div class="kv-row"><span class="kv-k">내 필수 조건</span><span class="kv-v">' +
        v.cond.musts.mine.map(function (x) { return x.axis + ' · ' + (x.ok ? '같아요' : '다른 답'); }).join(' / ') +
        '<small>다른 답이어도 관계를 막지는 않아요. 확인할 지점일 뿐이에요.</small></span></div>' : '') +
      (v.cond.musts.theirs.length ? '<div class="kv-row"><span class="kv-k">상대의 조건</span><span class="kv-v">' +
        v.cond.musts.theirs.map(function (x) { return x.axis + ' · ' + x.mine; }).join(' / ') + '</span></div>' : '');

    var cmpCards = cmp.total ? axisRows(cmp) : '';

    var html = '<div class="page">' +
      '<div class="form-head">' +
      '<p class="kicker">인연 · ' + v.orbit.type + ' 궤도</p>' +
      '</div>' +
      '<div class="ident">' + MY.face(v.type) + '<div class="ident-body">' +
      '<div class="ident-name">' + MY.esc(person.name) + '</div>' +
      '<div class="ident-sub">' + MY.ageOf(person.ageYear) + '세 · ' + MY.esc(person.area) + ' · ' + MY.esc(person.job) + '</div>' +
      '<div class="tags">' + MY.kindChip(v.orbit.type) + '<span class="tag">' + v.type.name + ' · ' + v.type.hanja + '</span></div>' +
      '</div>' + MY.stamp() + '</div>' +
      '<p class="body mt-20">' + MY.esc(person.intro) + '</p>' +
      '<div class="tags mt-14">' + person.tags.map(function (t) { return '<span class="tag">' + MY.esc(t) + '</span>'; }).join('') + '</div>' +
      '<p class="cap mt-14">데모 프로필이에요. 실제 회원 정보가 아닙니다.</p>' +

      '<section class="sec">' + secHead('01', '우리의 결', '[명리]') +
      '<h3 class="h3">' + MY.esc(rel.label) + '</h3>' +
      '<p class="body mt-8">' + MY.esc(rel.line) + '</p>' +
      '<div class="kv mt-14">' + v.orbit.reasons.map(function (x) { return '<div class="kv-row"><span class="kv-k">근거</span><span class="kv-v">' + MY.esc(x) + '</span></div>'; }).join('') + '</div>' +
      '</section>' +

      '<section class="sec">' + secHead('02', '1단계 · 조건', '[상호 조건]') +
      '<div class="kv">' + condRows + '</div></section>' +

      '<section class="sec">' + secHead('03', '2단계 · 가치관', '[설문]') +
      '<p class="body">같은 답 ' + cmp.same.length + '개, 다른 답 ' + cmp.diff.length + '개. 다른 답은 틀린 답이 아니라 확인할 지점이에요.</p>' +
      '<div class="compare">' + cmpCards + '</div></section>' +

      '<section class="sec">' + secHead('04', '3단계 · 사주', '[명리]') +
      '<div class="kv">' +
      '<div class="kv-row"><span class="kv-k">나</span><span class="kv-v">' + m.chart.pillars.day.hanja + ' · ' + m.type.name + ' · ' + m.chart.dayMasterHanja + '</span></div>' +
      '<div class="kv-row"><span class="kv-k">상대</span><span class="kv-v">' + v.chart.pillars.day.hanja + ' · ' + v.type.name + ' · ' + v.chart.dayMasterHanja + '</span></div>' +
      '</div>' +
      '<div class="note"><div class="note-head">' + MY.face(m.type, 'face--xs') + '<span class="note-who">냥도사 해설</span></div>' +
      '<p>' + MY.esc(v.type.name) + '은 ' + MY.esc(v.type.essence) + ' 두 사람의 오행은 ' + MY.esc(rel.phrase) + '로 이어져요. ' +
      '이건 두 기질이 만나는 방식을 설명하는 것이지, 관계의 성공을 예고하는 값이 아니에요.</p>' +
      '<span class="basis">근거 · 일주 ' + m.chart.pillars.day.hanja + ' × ' + v.chart.pillars.day.hanja + ' · 오행 분포</span></div>' +
      '</section>' +

      '<div class="btn-row mt-36"><button class="btn btn--arrow" data-go="preview/' + person.id + '">우리의 연애 미리보기</button>' +
      '<button class="btn btn--line" data-go="cards/' + person.id + '">인연 개봉 카드 열기</button></div>' +
      '</div>';

    return { html: html };
  });

  function axisRows(cmp) {
    return cmp.same.concat(cmp.diff).map(function (row) {
      var axis = REL.axisOf(row.id);
      if (row.same) {
        return '<div class="cmp">' +
          '<div class="cmp-h"><span class="cmp-axis">' + MY.esc(axis.label) + '</span><span class="cap">같은 방향</span></div>' +
          '<div class="cmp-side"><span class="cmp-who">나 · 상대</span><span class="cmp-val">' + MY.esc(row.mine) + '</span></div>' +
          '</div>';
      }
      return '<div class="cmp is-diff">' +
        '<div class="cmp-h"><span class="cmp-axis">' + MY.esc(axis.label) + '</span><span class="cap">다른 방향</span></div>' +
        '<div class="cmp-side"><span class="cmp-who">나</span><span class="cmp-val">' + MY.esc(row.mine) + '</span></div>' +
        '<div class="cmp-side"><span class="cmp-who you">상대</span><span class="cmp-val">' + MY.esc(row.yours) + '</span></div>' +
        '</div>';
    }).join('');
  }

  /* ==================================================================
     CORE 03 · 우리의 연애 미리보기
     ================================================================== */
  function ctxOf(person) {
    var m = MY.me();
    var v = MY.viewOf(person);
    return {
      me: { name: m.profile.name, values: MY.get().values, chart: m.chart, type: m.type },
      you: { name: person.name, values: person.values, chart: v.chart, type: v.type },
      relation: v.orbit.relation,
      view: v
    };
  }

  MY.define('preview', function (r) {
    var person = MY.personById(r.id) || MY.personById(MY.get().ui.person);
    if (!person) return { html: '<div class="page"><div class="empty"><p class="body">궤도에서 인연을 먼저 골라 주세요.</p><button class="btn mt-20" data-go="orbit">인연궤도 보기</button></div></div>' };
    var st = MY.get();
    st.ui.person = person.id; MY.save();

    var ctx = ctxOf(person);
    var current = SCEN.find(function (s) { return s.id === st.ui.scenario; }) || SCEN[0];
    var data = current.build(ctx);
    var t = MY.me().type;
    var unlocked = st.ui.depth === current.id;

    var tabs = '<div class="tabs" role="tablist">' + SCEN.map(function (s) {
      return '<button class="tab" role="tab" data-tab="' + s.id + '" aria-selected="' + (s.id === current.id) + '">' +
        '<span class="n">' + s.no + '</span><span class="l">' + s.title + '</span></button>';
    }).join('') + '</div>';

    var allSame = data.mine.every(function (x, i) { return x.label === data.yours[i].label; });
    var resp = '<div class="resp">' +
      '<div class="resp-item"><div class="resp-who">나의 응답 <em>· ' + MY.esc(ctx.me.name) + '</em>' + (allSame ? '<span class="same-tag">같은 응답</span>' : '') + '</div>' +
      data.mine.map(function (x) { return '<span class="resp-label">' + MY.esc(x.axis + ' · ' + x.label) + '</span><div class="resp-line">' + MY.esc(x.line) + '</div>'; }).join('') + '</div>' +
      '<div class="resp-item"><div class="resp-who you">상대의 응답 <em>· ' + MY.esc(person.name) + '</em>' + (allSame ? '<span class="same-tag">같은 응답</span>' : '') + '</div>' +
      data.yours.map(function (x) { return '<span class="resp-label">' + MY.esc(x.axis + ' · ' + x.label) + '</span><div class="resp-line">' + MY.esc(x.line) + '</div>'; }).join('') + '</div>' +
      '</div>';
    var friction = data.friction.map(function (f) {
      return '<div class="fr"><span class="fr-tag' + (f.tag === '설문 일치' ? ' is-same' : '') + '">' + f.tag + '</span><p>' + MY.esc(f.text) + '</p></div>';
    }).join('');

    var tuning = '<ol class="steps-list">' + data.tuning.map(function (x) { return '<li><p>' + MY.esc(x) + '</p></li>'; }).join('') + '</ol>';
    var ask = '<div class="quote">' + data.ask.map(function (q) { return '<p>' + MY.esc(q) + '</p>'; }).join('') + '</div>';

    var depthBlock = unlocked
      ? '<div class="unlocked"><span class="unlocked-badge">' + MY.icon('spark') + '미리보기로 열린 심층 해설</span><p>' + MY.esc(data.depth) + '</p></div>'
      : '<div class="lock"><div class="lock-h">' + MY.icon('lock') + '심층 시뮬레이션 · ' + current.title + '</div>' +
        '<p class="lock-teaser is-blur">' + MY.esc(data.depth) + '</p>' +
        '<div class="lock-price"><b>1,900원</b><span>심층 연애 리포트 (준비 중)</span></div>' +
        '<div class="btn-row"><button class="btn btn--sm" data-pay>1,900원으로 열어보기</button>' +
        '<button class="btn btn--sm btn--line" data-preview>미리보기로 하나 열어보기</button></div></div>';

    var html = '<div class="page">' +
      '<div class="form-head">' +
      '<p class="kicker">Core 03 · 우리의 연애 미리보기</p>' +
      '<h1 class="h1 mt-14">' + MY.esc(ctx.me.name) + ' × ' + MY.esc(person.name) + '<br/>우리는 어떤 연애를 하게 될까</h1>' +
      '<p class="lead">' + MY.esc(ctx.view.orbit.relation.label) + ' · ' + MY.esc(ctx.view.orbit.relation.phrase) + '</p>' +
      '</div>' +
      tabs +
      '<div class="scenario-head"><span class="scenario-no">' + current.no + '</span>' +
      '<h2 class="scenario-title">' + current.title + '</h2><p class="scenario-sub">' + current.sub + '</p></div>' +

      '<div class="block"><div class="block-h"><span class="block-t">우리의 응답<span class="basis">[설문]</span></span></div>' + resp + '</div>' +

      '<div class="block"><div class="block-h"><span class="block-t">어긋날 수 있는 지점<span class="basis">[설문 차이 · 기질]</span></span></div>' +
      '<div class="friction">' + friction + '</div></div>' +

      '<div class="block"><div class="block-h"><span class="block-t">냥도사 해설<span class="basis">[명리]</span></span></div>' +
      '<div class="note"><div class="note-head">' + MY.face(t, 'face--xs') + '<span class="note-who">냥도사</span></div>' +
      '<p>' + MY.esc(data.catNote) + '</p><span class="basis">근거 · ' + data.basis.map(MY.esc).join(' · ') + '</span></div></div>' +

      '<div class="block"><div class="block-h"><span class="block-t">조율 방법<span class="basis">[관계 가설]</span></span></div>' + tuning + '</div>' +
      '<div class="block"><div class="block-h"><span class="block-t">확인할 질문<span class="basis">[대화]</span></span></div>' + ask + '</div>' +
      depthBlock +
      '<p class="cap mt-20">사주 해석[명리] · 실제 설문 응답[설문] · 관계에 대한 가설[가설]을 구분해 보여 드려요. 갈등이 생길 시점이나 관계의 결과를 예측하지 않습니다.</p>' +

      '<div class="btn-row mt-28"><button class="btn btn--line" data-go="cards/' + person.id + '">인연 개봉 카드로 대화 시작</button></div>' +
      '</div>';

    return {
      html: html,
      mount: function (root) {
        var activeTab = root.querySelector('[data-tab][aria-selected="true"]');
        if (activeTab) {
          var box = activeTab.parentNode;
          box.scrollLeft = Math.max(0, activeTab.offsetLeft - (box.clientWidth - activeTab.offsetWidth) / 2);
        }
        root.querySelectorAll('[data-tab]').forEach(function (b) {
          b.addEventListener('click', function () {
            var st2 = MY.get();
            st2.ui.scenario = b.getAttribute('data-tab');
            MY.save(); MY.render();
          });
        });
        var pay = root.querySelector('[data-pay]');
        if (pay) pay.addEventListener('click', function () {
          MY.modal('<p class="kicker">Deep Report</p><h3 class="h2 mt-8">결제 준비 중이에요</h3>' +
            '<p class="body mt-14">심층 연애 리포트는 <span class="strong">1,900원</span>으로 준비하고 있어요. 지금은 결제가 연결되지 않아 실제로 결제되지 않습니다.</p>' +
            '<div class="kv mt-14">' +
            '<div class="kv-row"><span class="kv-k">상품</span><span class="kv-v">심층 연애 시뮬레이션 · ' + MY.esc(current.title) + '</span></div>' +
            '<div class="kv-row"><span class="kv-k">가격</span><span class="kv-v">1,900원 (첫 가격 실험안)</span></div>' +
            '<div class="kv-row"><span class="kv-k">상태</span><span class="kv-v">결제 연동 전 · 무료 미리보기 제공 중</span></div>' +
            '</div>' +
            '<div class="btn-row"><button class="btn" data-preview2>미리보기로 하나 열어보기</button><button class="btn btn--line" data-close2>닫기</button></div>' +
            '<p class="cap mt-14">정식 출시 전에는 가격·환불 정책·사업자 정보를 먼저 고지할 예정이에요.</p>',
            {
              mount: function (mroot) {
                mroot.querySelector('[data-close2]').addEventListener('click', MY.closeModal);
                mroot.querySelector('[data-preview2]').addEventListener('click', function () {
                  var st3 = MY.get(); st3.ui.depth = current.id; MY.save(); MY.closeModal(); MY.render();
                  MY.toast('심층 해설을 미리보기로 열었어요');
                });
              }
            });
        });
        var pv = root.querySelector('[data-preview]');
        if (pv) pv.addEventListener('click', function () {
          var st3 = MY.get(); st3.ui.depth = current.id; MY.save(); MY.render();
          MY.toast('심층 해설을 미리보기로 열었어요');
        });
      }
    };
  });
})(typeof window !== 'undefined' ? window : globalThis);
