/* ==========================================================================
   app/views-home.js — 랜딩 · 온보딩
   ========================================================================== */
(function (global) {
  'use strict';

  var MY = global.MY;
  var REL = global.MY_REL;
  var AXES = global.MY_VALUES;

  function opt(v, label, sub, pressed, group) {
    return '<button class="opt" data-seg="' + group + '" data-val="' + MY.esc(v) + '" aria-pressed="' + (pressed ? 'true' : 'false') + '">' +
      '<span class="opt-mark"></span><span class="opt-text"><span class="opt-title">' + MY.esc(label) + '</span>' +
      (sub ? '<span class="opt-sub">' + MY.esc(sub) + '</span>' : '') + '</span></button>';
  }

  /* ============================ 랜딩 ============================ */
  MY.define('home', function () {
    var st = MY.get();
    var hasMe = MY.hasProfile();
    var m = MY.me();

    var hero = '<div class="hero">' +
      '<div class="hero-orbit">' +
      '<svg viewBox="0 0 340 340" aria-hidden="true">' +
      '<g class="orbit-rings" style="transform-origin:170px 170px">' +
      '<ellipse cx="170" cy="170" rx="150" ry="66" fill="none" stroke="rgba(23,27,50,.14)" stroke-width="1"/>' +
      '<ellipse cx="170" cy="170" rx="150" ry="66" fill="none" stroke="rgba(167,155,229,.55)" stroke-width="1" transform="rotate(60 170 170)"/>' +
      '<ellipse cx="170" cy="170" rx="150" ry="66" fill="none" stroke="rgba(217,154,168,.5)" stroke-width="1" transform="rotate(120 170 170)"/>' +
      '</g>' +
      '<circle cx="170" cy="170" r="112" fill="none" stroke="rgba(23,27,50,.07)" stroke-width="1" class="orbit-dash"/>' +
      '<circle cx="49" cy="170" r="3.2" fill="#171B32" opacity=".5"/>' +
      '<circle cx="291" cy="170" r="2.6" fill="#A79BE5"/>' +
      '<circle cx="170" cy="58" r="2.4" fill="#D99AA8"/>' +
      '<circle cx="252" cy="250" r="2.2" fill="#171B32" opacity=".28"/>' +
      '</svg>' +
      '<div class="hero-mark"><span class="hanja">妙緣</span><span class="ko">MYOYEON</span></div>' +
      '</div>' +
      '<h1 class="display hero-title"><span class="em">묘하게</span> 끌리는 데는<br/>이유가 있으니까.</h1>' +
      '<p class="hero-sub">사주와 가치관 기반 관계 탐색 소개팅.<br/>점수 대신, 우리가 어떤 연애를 하게 될지 봅니다.</p>' +
      '<div class="btn-row">' +
      '<button class="btn" data-go="' + (hasMe ? 'map' : 'onboard') + '">' + (hasMe ? '나의 인연 지도 이어보기' : '나의 인연 지도 만들기') + '</button>' +
      '<button class="btn btn--ghost" data-go="link">링크로 두 사람 궁합 보기</button>' +
      '</div>' +
      '</div>';

    var philosophy = '<ul class="philosophy">' +
      '<li><span class="ph-no">01</span><span><span class="ph-txt">사주로 관심을 갖고</span><span class="ph-sub">타고난 기질과 끌림의 결을 먼저 봅니다</span></span></li>' +
      '<li><span class="ph-no">02</span><span><span class="ph-txt">가치관으로 확인하고</span><span class="ph-sub">실제 생활의 답으로 맞는지 확인합니다</span></span></li>' +
      '<li><span class="ph-no">03</span><span><span class="ph-txt">대화로 결정한다</span><span class="ph-sub">답변이 모이면 열리는 카드로 대화를 시작합니다</span></span></li>' +
      '</ul>';

    var core = '<div class="core-list">' +
      '<div class="core-row"><span class="core-no">01</span><div><div class="core-t">나의 인연 지도</div><div class="core-d">팔자 고양이 · 연애 성향 · 끌림의 유형 · 관계의 욕구</div></div></div>' +
      '<div class="core-row"><span class="core-no">02</span><div><div class="core-t">인연궤도</div><div class="core-d">공명 · 보완 · 탐색, 순위 없는 관계 지도</div></div></div>' +
      '<div class="core-row"><span class="core-no">03</span><div><div class="core-t">우리의 연애 미리보기</div><div class="core-d">7가지 상황으로 보는 두 사람의 결</div></div></div>' +
      '<div class="core-row"><span class="core-no">04</span><div><div class="core-t">인연 개봉</div><div class="core-d">서로 답해야 열리는 블라인드 대화 카드</div></div></div>' +
      '</div>';

    var foot = '<div class="foot">' +
      '<div class="foot-brand">妙緣 · 猫道士 解說</div>' +
      '<p>묘연은 나와 나의 인연이 주인공이고, 냥도사는 관계를 해설하는 조력자로만 등장합니다.</p>' +
      '<p>사주 해석은 관계를 이해하는 하나의 관점이며, 미래나 결과를 예측하지 않습니다. 궁합 점수·순위도 만들지 않아요.</p>' +
      '<p class="mt-8">1차 MVP 프로토타입 · 결제와 실제 매칭은 아직 연결되어 있지 않습니다.</p>' +
      '</div>';

    return {
      html: '<div class="wrap">' + hero + philosophy +
        '<section class="section"><p class="eyebrow">What we read</p><h2 class="h2">묘연이 보는 네 가지</h2>' + core + '</section>' +
        foot + '</div>',
      mount: function (root) {
        if (hasMe && m) {
          var b = root.querySelector('.btn-row .btn');
          if (b) b.setAttribute('data-go', 'map');
        }
      }
    };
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

    var head = '<div class="steps"><i class="' + (step >= 1 ? 'on' : '') + '"></i><i class="' + (step >= 2 ? 'on' : '') + '"></i><i class="' + (step >= 3 ? 'on' : '') + '"></i></div>' +
      '<p class="eyebrow">' + (isEdit ? '내 정보 수정' : '나의 인연 지도 만들기') + '</p>' +
      '<h1 class="h1">' + (step === 1 ? '먼저, 나를 알려 주세요' : step === 2 ? '어떤 인연을 찾고 있나요' : '관계에서 중요한 다섯 가지') + '</h1>' +
      '<p class="lead">' + (step === 1 ? '생년월일시로 만세력 명식을 세우고, 팔자 고양이를 찾습니다.' :
        step === 2 ? '조건은 사람을 거르는 기준이 아니라, 서로의 생활을 맞추는 첫 단계예요.' :
        '같은 질문에 다르게 답하는 지점이, 두 사람이 확인해야 할 곳입니다.') + '</p>';

    var body = '';
    if (step === 1) body = step1(d);
    if (step === 2) body = step2(d);
    if (step === 3) body = step3(d);

    var nav = '<div class="btn-row">' +
      (step < 3
        ? '<button class="btn" data-next>다음</button>'
        : '<button class="btn" data-submit>' + (isEdit ? '수정 저장하기' : '나의 인연 지도 만들기') + '</button>') +
      (step > 1 ? '<button class="btn btn--ghost" data-prev>이전</button>' : '') +
      '</div>' +
      '<p class="cap center mt-14">입력한 정보는 이 기기에만 저장되고 서버로 보내지 않아요.</p>';

    return {
      html: '<div class="wrap">' + head + '<div class="mt-28">' + body + '</div>' + nav + '</div>',
      mount: function (root) {
        /* 값 반영 */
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

        /* 필수 조건 (최대 2) */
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

        /* 이동 */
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
      '<div class="segmented mt-8" style="margin-bottom:10px">' +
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

      '<button class="textlink" data-example type="button">예시 값으로 채워 보기</button>';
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
      html += '<div class="field"><span class="label">' + (idx + 1) + '. ' + MY.esc(axis.question) + '</span><div class="opts">' +
        axis.options.map(function (o) {
          return opt(o.id, o.label, o.line, d.values[axis.id] === o.id, 'val_' + axis.id);
        }).join('') + '</div></div>';
    });
    html += '<div class="field"><span class="label">타협할 수 없는 필수 조건 <span class="hint" style="display:inline">(최대 2개)</span></span><div class="chips">' +
      AXES.map(function (a) {
        var on = (d.musts || []).indexOf(a.id) >= 0;
        return '<button class="chip' + (on ? ' chip--purple' : '') + '" data-must="' + a.id + '" aria-pressed="' + on + '" style="padding:9px 14px;font-size:13px">' + MY.esc(a.label) + '</button>';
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
    MY.go(wasEdit ? 'map' : 'map');
  }
})(typeof window !== 'undefined' ? window : globalThis);
