/* ==========================================================================
   app/views-home.js — 랜딩 · 온보딩 (V3 · 태극 감응도 × 일월오봉도)
   ========================================================================== */
(function (global) {
  'use strict';

  var MY = global.MY;
  var REL = global.MY_REL;
  var AXES = global.MY_VALUES;
  var T = global.MY_TAEGUK;

  function opt(v, label, sub, pressed, group) {
    return '<button class="opt" data-seg="' + group + '" data-val="' + MY.esc(v) + '" aria-pressed="' + (pressed ? 'true' : 'false') + '">' +
      '<span class="opt-mark"></span><span class="opt-text"><span class="opt-title">' + MY.esc(label) + '</span>' +
      (sub ? '<span class="opt-sub">' + MY.esc(sub) + '</span>' : '') + '</span></button>';
  }

  /* ============================ 랜딩 ============================ */
  MY.define('home', function () {
    var hasMe = MY.hasProfile();

    var hero = '<section class="hero">' +
      '<div class="hero-mast"><span>관계 탐색 · <b>제1호</b></span><span>사주 · 가치관 · 대화</span></div>' +

      '<div class="wordmark"><span class="ko">묘연</span><span class="hj">妙緣</span></div>' +
      '<p class="tagline">서로 다른 결, 하나의 조화</p>' +
      '<p class="hero-sub">감응도로 발견하는, 두 사람의 조화. 점수 대신 우리가 어떤 관계를 만들 수 있는지 봅니다.</p>' +

      '<div class="hero-visual">' +
      '<span class="arch" aria-hidden="true"></span>' +
      T.cloudLine() +
      T.taegeuk({
        a: '화', b: '목',
        label: '감응 · 感應', phrase: '조화', sub: '두 결이 만나는 자리',
        aria: '태극 감응도 · 조화'
      }) +
      '</div>' +
      '<div class="hero-meta-row"><span>감응도 · 感應圖</span><b>묘연 妙緣</b></div>' +

      '<div class="btn-row">' +
      '<button class="btn btn--arrow" data-go="' + (hasMe ? 'map' : 'onboard') + '">' + (hasMe ? '나의 인연 지도 이어보기' : '묘연 시작하기') + '</button>' +
      '<button class="btn btn--line" data-go="link">링크로 두 사람 궁합 보기</button>' +
      '</div>' +
      '</section>';

    var ilwol = '<div class="ilwol-band">' + T.ilwol({ dense: true }) + '</div>';

    var four = '<section class="section-title">' +
      '<p class="eyebrow">Four views</p>' +
      '<h2 class="h2">묘연이 보는 네 가지</h2>' +
      '<p class="page-lead">상대를 고르는 잣대가 아니라, 두 사람이 어떤 관계를 만들 수 있는지 보는 네 개의 창입니다.</p>' +
      '<div class="index">' +
      '<div class="index-row"><span class="index-no">01</span><span><span class="index-t">나의 인연 지도<small>命理</small></span><span class="index-d">팔자 고양이와 오행 감응도로 내 결을 먼저 봅니다</span></span></div>' +
      '<div class="index-row"><span class="index-no">02</span><span><span class="index-t">인연궤도<small>緣</small></span><span class="index-d">공명 · 보완 · 탐색, 순위 없는 관계 지도</span></span></div>' +
      '<div class="index-row"><span class="index-no">03</span><span><span class="index-t">우리의 연애 미리보기<small>對話</small></span><span class="index-d">7가지 상황으로 보는 두 사람의 결</span></span></div>' +
      '<div class="index-row"><span class="index-no">04</span><span><span class="index-t">인연 개봉<small>開封</small></span><span class="index-d">서로 답해야 열리는 블라인드 대화 카드</span></span></div>' +
      '</div>' +
      '</section>';

    var band = '<section class="band">' +
      '<svg class="band-art" viewBox="0 0 340 340" aria-hidden="true">' +
      '<g fill="none" stroke="#B49359" stroke-width=".8" stroke-opacity=".5">' +
      '<circle cx="170" cy="170" r="150" stroke-dasharray="1 6"/>' +
      '<ellipse cx="170" cy="170" rx="150" ry="60" transform="rotate(-24 170 170)"/>' +
      '<ellipse cx="170" cy="170" rx="112" ry="112" stroke-opacity=".3"/>' +
      '<circle cx="170" cy="170" r="44"/>' +
      '</g></svg>' +
      '<p class="kicker">What we don’t do</p>' +
      '<h2 class="band-title">궁합 점수는<br/>만들지 않습니다</h2>' +
      '<p class="band-sub">두 사람의 오행과 실제 설문 응답만 봅니다. 순위도, 확률도, 갈등이 생길 시점도 말하지 않아요.</p>' +
      '<div class="band-list">' +
      '<div class="band-row"><span class="n">[명리]</span><span><span class="t">오행의 관계</span><span class="d">상생 · 비화 · 상극 — 기질이 만나는 방식</span></span></div>' +
      '<div class="band-row"><span class="n">[설문]</span><span><span class="t">실제 응답</span><span class="d">다섯 질문에 고른 답을 그대로 인용</span></span></div>' +
      '<div class="band-row"><span class="n">[가설]</span><span><span class="t">관계의 결</span><span class="d">공명 · 보완 · 탐색, 순서에 의미 없음</span></span></div>' +
      '</div>' +
      '</section>';

    var quote = '<div class="quote-block">' +
      MY.stamp('stamp--lg') +
      '<p class="q">묘한 인연은,<br/>이유 없이 오지 않는다.</p>' +
      '<p class="by">妙緣 · Cat Taoist</p>' +
      '</div>';

    var foot = '<footer class="foot">' +
      '<div class="foot-brand"><span class="stamp stamp--sm" aria-hidden="true">妙<br/>緣</span>妙緣 · 猫道士 解說</div>' +
      '<p>묘연은 나와 나의 인연이 주인공이고, 냥도사는 관계를 해설하는 조력자로만 등장합니다.</p>' +
      '<p>사주 해석은 관계를 이해하는 하나의 관점이며, 미래나 결과를 예측하지 않습니다. 궁합 점수·순위도 만들지 않아요.</p>' +
      '<p>1차 MVP 프로토타입 · 결제와 실제 매칭은 아직 연결되어 있지 않습니다.</p>' +
      '<div class="foot-sign"><span class="en">Myoyeon — Vol.01</span><span class="mk">감응도로 발견하는 두 사람의 조화</span></div>' +
      '</footer>';

    return { html: '<div class="page">' + hero + ilwol + four + band + quote + foot + '</div>' };
  });

  /* ============================ 온보딩 ============================ */
  function draftFromState() {
    var st = MY.get();
    if (st.profile) {
      return {
        name: st.profile.name || '',
        gender: st.profile.gender || '여성',
        prefer: st.profile.prefer || '상관없음',
        calendar: st.profile.birth.calendar || 'solar',
        y: st.profile.birth.y, m: st.profile.birth.m, d: st.profile.birth.d,
        hourKnown: st.profile.birth.hourKnown !== false,
        hourIdx: st.profile.birth.hourIdx == null ? 6 : st.profile.birth.hourIdx,
        area: st.profile.area || '관악구',
        purpose: st.profile.purpose || '진지한 연애',
        prefMin: (st.profile.prefAge && st.profile.prefAge.min) || 28,
        prefMax: (st.profile.prefAge && st.profile.prefAge.max) || 38,
        values: Object.assign({}, st.values),
        musts: (st.musts || []).slice()
      };
    }
    return {
      name: '', gender: '여성', prefer: '상관없음', calendar: 'solar',
      y: 1994, m: 7, d: 21, hourKnown: true, hourIdx: 6,
      area: '관악구', purpose: '진지한 연애', prefMin: 28, prefMax: 38,
      values: {}, musts: []
    };
  }

  MY.define('onboard', function () {
    var st = MY.get();
    var step = st.onboard.step || 1;
    var isEdit = MY.hasProfile() && st.onboard.edit;
    st.onboard.draft = st.onboard.draft || draftFromState();
    var d = st.onboard.draft;

    var head = '<div class="form-head">' +
      '<div class="steps"><i class="' + (step >= 1 ? 'on' : '') + '"></i><i class="' + (step >= 2 ? 'on' : '') + '"></i><i class="' + (step >= 3 ? 'on' : '') + '"></i></div>' +
      '<p class="eyebrow">' + (isEdit ? '내 정보 수정' : '나의 인연 지도 만들기') + '</p>' +
      '<p class="step-no">' + (step === 1 ? '01 — 나' : step === 2 ? '02 — 조건' : '03 — 가치관') + '</p>' +
      '<h1 class="page-title mt-8">' + (step === 1 ? '먼저, 나를<br/>알려 주세요' : step === 2 ? '어떤 인연을<br/>찾고 있나요' : '관계에서 중요한<br/>다섯 가지') + '</h1>' +
      '<p class="page-lead">' + (step === 1 ? '생년월일시로 만세력 명식을 세우고, 팔자 고양이와 오행 감응도를 만듭니다.' :
        step === 2 ? '조건은 사람을 거르는 기준이 아니라, 서로의 생활을 맞추는 첫 단계예요.' :
        '같은 질문에 다르게 답하는 지점이, 두 사람이 확인해야 할 곳입니다.') + '</p>' +
      '</div>';

    var body = '';
    if (step === 1) body = step1(d);
    if (step === 2) body = step2(d);
    if (step === 3) body = step3(d);

    var nav = '<div class="btn-row">' +
      (step < 3
        ? '<button class="btn btn--arrow" data-next>다음</button>'
        : '<button class="btn btn--arrow" data-submit>' + (isEdit ? '수정 저장하기' : '나의 인연 지도 만들기') + '</button>') +
      (step > 1 ? '<button class="btn btn--line" data-prev>이전</button>' : '') +
      '</div>' +
      '<p class="cap center mt-14">입력한 정보는 이 기기에만 저장되고 서버로 보내지 않아요.</p>';

    return {
      html: '<div class="page">' + head + '<div>' + body + '</div>' + nav + '</div>',
      mount: function (root) {
        function setVal(k, v) { st.onboard.draft[k] = v; }

        root.querySelectorAll('[data-seg]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var group = btn.getAttribute('data-seg');
            var val = btn.getAttribute('data-val');
            root.querySelectorAll('[data-seg="' + group + '"]').forEach(function (b) {
              b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
            });
            if (group === 'calendar') setVal('calendar', val === '음력' ? 'lunar' : 'solar');
            else if (group === 'gender') setVal('gender', val);
            else if (group === 'prefer') setVal('prefer', val);
            else if (group === 'purpose') setVal('purpose', val);
            else if (group.indexOf('val_') === 0) {
              st.onboard.draft.values = st.onboard.draft.values || {};
              st.onboard.draft.values[group.slice(4)] = val;
            }
          });
        });

        function numVal(el) { return Number(el.value); }
        var yn = root.querySelector('#f-name');
        if (yn) yn.addEventListener('input', function () { setVal('name', yn.value.trim()); });
        ['y', 'm', 'd'].forEach(function (k) {
          var el = root.querySelector('#f-' + k);
          if (el) el.addEventListener('change', function () { setVal(k, numVal(el)); });
        });
        var hour = root.querySelector('#f-hour');
        if (hour) hour.addEventListener('change', function () { setVal('hourIdx', Number(hour.value)); });
        var noHour = root.querySelector('#f-nohour');
        if (noHour) noHour.addEventListener('change', function () {
          setVal('hourKnown', !noHour.checked);
          if (hour) hour.disabled = noHour.checked;
        });
        var area = root.querySelector('#f-area');
        if (area) area.addEventListener('change', function () { setVal('area', area.value); });
        var pmin = root.querySelector('#f-pmin');
        if (pmin) pmin.addEventListener('change', function () { setVal('prefMin', numVal(pmin)); });
        var pmax = root.querySelector('#f-pmax');
        if (pmax) pmax.addEventListener('change', function () { setVal('prefMax', numVal(pmax)); });

        root.querySelectorAll('[data-must]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var id = btn.getAttribute('data-must');
            var arr = st.onboard.draft.musts || [];
            var i = arr.indexOf(id);
            if (i >= 0) arr.splice(i, 1);
            else {
              if (arr.length >= 2) { MY.toast('필수 조건은 두 개까지 고를 수 있어요'); return; }
              arr.push(id);
            }
            st.onboard.draft.musts = arr;
            btn.setAttribute('aria-pressed', i >= 0 ? 'false' : 'true');
          });
        });

        var example = root.querySelector('[data-example]');
        if (example) example.addEventListener('click', function () {
          st.onboard.draft = {
            name: '하린', gender: '여성', prefer: '상관없음', calendar: 'solar',
            y: 1995, m: 4, d: 12, hourKnown: true, hourIdx: 7,
            area: '관악구', purpose: '진지한 연애', prefMin: 28, prefMax: 38,
            values: { contact: 'b', space: 'b', conflict: 'a', money: 'a', affection: 'b' },
            musts: ['conflict']
          };
          MY.render();
        });

        var next = root.querySelector('[data-next]');
        if (next) next.addEventListener('click', function () {
          var err = validateStep(step, st.onboard.draft, root);
          if (err) { showErr(root, err); return; }
          st.onboard.step = step + 1;
          MY.save();
          MY.render();
        });
        var prev = root.querySelector('[data-prev]');
        if (prev) prev.addEventListener('click', function () {
          st.onboard.step = step - 1;
          MY.save();
          MY.render();
        });
        var submit = root.querySelector('[data-submit]');
        if (submit) submit.addEventListener('click', function () {
          var err = validateStep(3, st.onboard.draft, root);
          if (err) { showErr(root, err); return; }
          finish(st.onboard.draft);
        });
      }
    };
  });

  function step1(d) {
    var years = [];
    for (var y = 2007; y >= 1972; y--) years.push(y);
    var days = [];
    for (var i = 1; i <= 31; i++) days.push(i);
    var HOURS = global.NyangTables.HOURS;

    return '' +
      '<div class="field"><label class="label" for="f-name">어떻게 불러 드릴까요<span class="req">*</span></label>' +
      '<input class="input" id="f-name" maxlength="12" placeholder="이름 또는 닉네임" value="' + MY.esc(d.name) + '" /></div>' +

      '<div class="field"><span class="label">성별</span><div class="segmented">' +
      ['여성', '남성', '선택 안 함'].map(function (g) {
        return '<button data-seg="gender" data-val="' + g + '" aria-pressed="' + (d.gender === g) + '">' + g + '</button>';
      }).join('') + '</div></div>' +

      '<div class="field"><span class="label">만나고 싶은 인연</span><div class="segmented">' +
      ['여성', '남성', '상관없음'].map(function (g) {
        return '<button data-seg="prefer" data-val="' + g + '" aria-pressed="' + (d.prefer === g) + '">' + g + '</button>';
      }).join('') + '</div><span class="hint">인연궤도에 놓일 데모 프로필을 고르는 기준이에요.</span></div>' +

      '<div class="field"><span class="label">생년월일<span class="req">*</span></span>' +
      '<div class="segmented" style="margin-bottom:18px">' +
      ['양력', '음력'].map(function (c) {
        return '<button data-seg="calendar" data-val="' + c + '" aria-pressed="' + ((d.calendar === 'lunar') === (c === '음력')) + '">' + c + '</button>';
      }).join('') + '</div>' +
      '<div class="date-row">' +
      '<select class="select" id="f-y">' + years.map(function (y) { return '<option value="' + y + '"' + (y === d.y ? ' selected' : '') + '>' + y + '년</option>'; }).join('') + '</select>' +
      '<select class="select" id="f-m">' + Array.from({ length: 12 }, function (_, i) { return i + 1; }).map(function (m) { return '<option value="' + m + '"' + (m === d.m ? ' selected' : '') + '>' + m + '월</option>'; }).join('') + '</select>' +
      '<select class="select" id="f-d">' + days.map(function (x) { return '<option value="' + x + '"' + (x === d.d ? ' selected' : '') + '>' + x + '일</option>'; }).join('') + '</select>' +
      '</div><span class="hint">음력은 윤달 여부를 따로 묻지 않고 평달로 계산해요.</span></div>' +

      '<div class="field"><label class="label" for="f-hour">태어난 시간</label>' +
      '<select class="select" id="f-hour"' + (d.hourKnown === false ? ' disabled' : '') + '>' +
      HOURS.map(function (h) {
        return '<option value="' + h.idx + '"' + (Number(d.hourIdx) === h.idx ? ' selected' : '') + '>' + h.label + ' · ' + h.range + '</option>';
      }).join('') + '</select>' +
      '<label class="check"><input type="checkbox" id="f-nohour"' + (d.hourKnown === false ? ' checked' : '') + ' /><span>태어난 시간을 몰라요 (시주를 빼고 여섯 글자로 봐요)</span></label></div>' +

      '<button class="textlink mt-28" data-example type="button">예시 값으로 채워 보기</button>';
  }

  function step2(d) {
    var AREAS = REL.AREAS;
    var purposes = REL.PURPOSE;
    var mins = [], maxs = [];
    for (var a = 24; a <= 45; a++) mins.push(a);
    for (var b = 25; b <= 50; b++) maxs.push(b);
    return '' +
      '<div class="field"><span class="label">희망 연령</span><div class="field-row">' +
      '<select class="select" id="f-pmin">' + mins.map(function (x) { return '<option value="' + x + '"' + (x === d.prefMin ? ' selected' : '') + '>만 ' + x + '세</option>'; }).join('') + '</select>' +
      '<select class="select" id="f-pmax">' + maxs.map(function (x) { return '<option value="' + x + '"' + (x === d.prefMax ? ' selected' : '') + '>만 ' + x + '세</option>'; }).join('') + '</select>' +
      '</div><span class="hint">서로의 희망 범위 안에 들어야 인연궤도에 올라요.</span></div>' +

      '<div class="field"><label class="label" for="f-area">생활권</label>' +
      '<select class="select" id="f-area">' + AREAS.map(function (a) { return '<option' + (a === d.area ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select>' +
      '<span class="hint">1차 MVP는 수도권 중심이에요. 같은·가까운 생활권을 먼저 보여 드려요.</span></div>' +

      '<div class="field"><span class="label">연애 목적</span><div class="opts">' +
      purposes.slice().reverse().map(function (p) {
        return opt(p, p, p === '결혼을 전제로' ? '장기적인 관계를 그리고 있어요' : p === '진지한 연애' ? '가볍지 않게, 오래 가는 관계' : '서두르지 않고 알아가요', d.purpose === p, 'purpose');
      }).join('') + '</div></div>';
  }

  function step3(d) {
    var html = '';
    AXES.forEach(function (axis, idx) {
      html += '<div class="field"><span class="label"><span class="num" style="color:var(--red)">' + (idx + 1) + '</span> ' + MY.esc(axis.question) + '</span><div class="opts">' +
        axis.options.map(function (o) {
          return opt(o.id, o.label, o.line, d.values[axis.id] === o.id, 'val_' + axis.id);
        }).join('') + '</div></div>';
    });
    html += '<div class="field"><span class="label">타협할 수 없는 필수 조건 <span class="hint" style="display:inline">(최대 2개)</span></span><div class="tags">' +
      AXES.map(function (a) {
        var on = (d.musts || []).indexOf(a.id) >= 0;
        return '<button class="tag" data-must="' + a.id + '" aria-pressed="' + on + '" style="padding:10px 12px;font-size:13px">' + MY.esc(a.label) + '</button>';
      }).join('') + '</div><span class="hint">상대가 다른 답을 골랐을 때, 인연 상세에서 짚어 드려요.</span></div>';
    return html;
  }

  function validateStep(step, d, root) {
    if (step === 1) {
      if (!d.name || d.name.length < 1) return '불러 드릴 이름을 적어 주세요.';
      if (!d.y || !d.m || !d.d) return '생년월일을 골라 주세요.';
      try {
        REL.chartOf({ y: d.y, m: d.m, d: d.d, hourIdx: d.hourKnown === false ? null : d.hourIdx, calendar: d.calendar, isLeap: false });
      } catch (e) {
        return e.message || '생년월일을 확인해 주세요.';
      }
    }
    if (step === 2) {
      if (Number(d.prefMin) >= Number(d.prefMax)) return '희망 연령의 시작이 끝보다 빨라야 해요.';
      if (!d.area) return '생활권을 골라 주세요.';
    }
    if (step === 3) {
      var missing = AXES.filter(function (a) { return !d.values[a.id]; });
      if (missing.length) return missing[0].label + ' 질문에 답해 주세요.';
    }
    return null;
  }

  function showErr(root, msg) {
    var el = root.querySelector('.err');
    if (!el) {
      el = document.createElement('p');
      el.className = 'err';
      var nav = root.querySelector('.btn-row');
      nav.parentNode.insertBefore(el, nav);
    }
    el.textContent = msg;
    el.classList.add('is-on');
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  function finish(d) {
    var st = MY.get();
    var wasEdit = st.onboard.edit && st.profile;
    st.profile = {
      name: d.name,
      gender: d.gender,
      prefer: d.prefer,
      birth: {
        y: Number(d.y), m: Number(d.m), d: Number(d.d),
        hourKnown: d.hourKnown !== false,
        hourIdx: d.hourKnown === false ? null : Number(d.hourIdx),
        ziSide: 'early',
        calendar: d.calendar === 'lunar' ? 'lunar' : 'solar',
        isLeap: false
      },
      area: d.area,
      purpose: d.purpose,
      prefAge: { min: Number(d.prefMin), max: Number(d.prefMax) }
    };
    st.values = d.values;
    st.musts = d.musts || [];
    st.onboard.step = 1;
    st.onboard.done = true;
    st.onboard.edit = false;
    st.onboard.draft = null;
    if (!st.ui.person) {
      var people = MY.visiblePeople();
      var first = people.filter(function (v) { return v.orbit.type !== '탐색'; })[0] || people[0];
      if (first) st.ui.person = first.person.id;
    }
    MY.save();
    MY.toast(wasEdit ? '내 정보를 수정했어요' : '인연 지도를 만들었어요');
    MY.go('map');
  }
})(typeof window !== 'undefined' ? window : globalThis);
