/* ==========================================================================
   app/views-more.js — CORE 04 인연 개봉 · 링크 궁합 · 참여 신청
   ========================================================================== */
(function (global) {
  'use strict';

  var MY = global.MY;
  var REL = global.MY_REL;
  var AXES = global.MY_VALUES;

  var ELEM_LINE = {
    목: '곧게 뻗는 기질이라 좋고 싫음이 말에 먼저 묻어나는 편이에요',
    화: '온도가 빨리 오르는 기질이라 마음이 생기면 표현이 앞서요',
    토: '천천히 움직이는 기질이라 쉽게 흔들리지 않는 대신 변화가 늦어요',
    금: '정리가 빠른 기질이라 결론을 먼저 내고 설명은 나중에 하는 편이에요',
    수: '받아 주는 기질이라 속마음이 늦게 열리고, 대신 오래 남아요'
  };
  var ELEM_PACE = {
    목: '천천히 방향을 정하는', 화: '빠르게 뜨거워지는', 토: '자리를 잡는 데 시간이 걸리는',
    금: '빠르게 정하고 확실하게 가는', 수: '스며들듯 가까워지는'
  };
  var ELEM_KO = { 목: '나무', 화: '불', 토: '흙', 금: '쇠', 수: '물' };
  var SAME_ELEM = {
    목: '바쁠 때도 곧게 자기 길을 가는 편이라, 서로의 몰입을 이해하는 대신 안부를 잊기 쉬워요.',
    화: '바쁠 때 감정이 먼저 올라오는 편이라, 서로의 급한 마음이 부딪힐 수 있어요.',
    토: '바쁠 때 말수가 줄고 자리를 지키는 편이라, 연락이 없어도 괜찮은지 확인이 필요해요.',
    금: '바쁠 때 정리부터 하는 편이라, 연락이 끊긴 것처럼 보일 수 있어요.',
    수: '바쁠 때 속으로 삼키는 편이라, 서로 괜찮은 척하다가 나중에 터질 수 있어요.'
  };

  function secHead(no, title, basis) {
    return '<div class="sec-head"><span class="sec-no"><span>' + no + '</span>' + title + '</span>' + (basis ? '<span class="basis">' + basis + '</span>' : '') + '</div>';
  }

  /* ==================================================================
     CORE 04 · 인연 개봉 카드
     ================================================================== */
  var CARDS = [
    {
      id: 'gleam', kind: '설렘 카드', axis: 'affection',
      q: '가장 좋아하는 데이트는 어떤 모습인가요?',
      hint: '정답은 없어요. 떠오르는 장면을 편하게 적어 주세요.',
      ask: ['그 데이트에서 가장 기억에 남는 순간은 언제였어요?', '다음에 그런 데이트를 한다면 어디로 가고 싶어요?']
    },
    {
      id: 'discover', kind: '발견 카드', axis: 'space',
      q: '혼자만의 시간은 얼마나 필요한가요?',
      hint: '서로의 충전 방식을 알아가는 질문이에요.',
      ask: ['혼자 충전한 날엔 어떤 걸 하고 싶어져요?', '같이 있는 날은 어떤 모습이면 좋아요?']
    },
    {
      id: 'relation', kind: '관계 카드', axis: 'conflict',
      q: '다투었을 때 어떻게 풀고 싶나요?',
      hint: '틀린 답은 없어요. 회복의 방식만 다를 뿐이에요.',
      ask: ['다툰 뒤에 먼저 연락하는 편이에요?', '“이제 괜찮아”를 어떤 신호로 알면 좋아요?']
    }
  ];

  MY.define('cards', function (r) {
    var person = MY.personById(r.id) || MY.personById(MY.get().ui.person);
    if (!person) return { html: '<div class="page"><div class="empty"><p class="body">궤도에서 인연을 먼저 골라 주세요.</p><button class="btn mt-20" data-go="orbit">인연궤도 보기</button></div></div>' };
    var st = MY.get();
    st.ui.person = person.id; MY.save();

    var m = MY.me();
    var v = MY.viewOf(person);
    var store = st.cards[person.id] || {};
    var opened = CARDS.filter(function (c) { return store[c.id]; }).length;

    var cards = CARDS.map(function (c) {
      var ans = store[c.id];
      var axis = REL.axisOf(c.axis);
      var mineOpt = REL.optionOf(axis, st.values[c.axis]);
      var youOpt = REL.optionOf(axis, person.values[c.axis]);
      var same = st.values[c.axis] === person.values[c.axis];

      if (!ans) {
        return '<div class="blind" data-card="' + c.id + '">' +
          '<div class="blind-top"><span class="blind-kind">' + c.kind + '</span><span class="blind-state">답하면 열려요</span></div>' +
          '<p class="blind-q">' + MY.esc(c.q) + '</p>' +
          '<p class="blind-hint">' + MY.esc(c.hint) + '</p>' +
          '<textarea class="textarea" data-input="' + c.id + '" maxlength="200" placeholder="내 답변을 적어 주세요"></textarea>' +
          '<button class="btn" data-submit="' + c.id + '">답변 제출하고 상대 답 보기</button>' +
          MY.stamp() +
          '</div>';
      }

      var common;
      if (same) {
        common = '두 분 다 ' + axis.label + '에서 ‘' + mineOpt.label + '’을 골랐어요. ' + axis.same;
      } else {
        var other = null;
        for (var ai = 0; ai < AXES.length; ai++) {
          var ax = AXES[ai];
          if (ax.id === c.axis) continue;
          if (st.values[ax.id] && st.values[ax.id] === person.values[ax.id]) { other = ax; break; }
        }
        if (other) {
          common = other.label + '에서는 두 분 다 ‘' + REL.optionOf(other, st.values[other.id]).label + '’을 골랐어요. 답변이 달라도 겹치는 결이 있어요.';
        } else {
          common = '다섯 항목이 모두 다른 답이에요. 다른 지점이 많다는 건 알아갈 재료가 많다는 뜻이에요.';
        }
      }
      var sum = '<div class="summary">' +
        '<div class="summary-h">' + MY.face(m.type, 'face--xs') + '<span class="who">냥도사 요약</span></div>' +
        '<div class="sum-row"><span class="sum-k">공통점</span><span>' + MY.esc(common) + '</span></div>' +
        '<div class="sum-row"><span class="sum-k">차이점</span><span>' + MY.esc(same
          ? '답변의 표현은 달라도, 중심에 두는 마음은 비슷해 보여요.'
          : '나 ‘' + mineOpt.label + '’ · 상대 ‘' + youOpt.label + '’. ' + (axis.gap[pairKey(mineOpt.id, youOpt.id)] || '')) + '</span></div>' +
        '<div class="followup"><b>다음에 물어볼 질문</b>' + c.ask.map(function (q) { return '<p>' + MY.esc(q) + '</p>'; }).join('') + '</div>' +
        '</div>';

      return '<div class="blind is-open" data-card="' + c.id + '">' +
        '<div class="blind-top"><span class="blind-kind">' + c.kind + '</span><span class="blind-state">함께 열렸어요</span></div>' +
        '<p class="blind-q">' + MY.esc(c.q) + '</p>' +
        '<div class="reveal"><div class="reveal-who">' + MY.face(v.type, 'face--xs') + ' ' + MY.esc(person.name) + ' 님의 답변</div>' +
        '<p class="reveal-answer">' + MY.esc(person.cards[c.id]) + '</p>' +
        '<p class="mine-answer">나 · ' + MY.esc(ans.text) + '</p></div>' +
        '</div>' + sum;
    }).join('');

    var html = '<div class="page">' +
      '<div class="form-head">' +
      '<p class="kicker">Core 04 · 인연 개봉</p>' +
      '<h1 class="h1 mt-14">' + MY.esc(person.name) + ' 님과<br/>답이 모이면 열리는 카드</h1>' +
      '<p class="lead">내가 먼저 답하면 상대의 답이 함께 열려요. 카드가 열린 만큼 대화의 재료가 쌓입니다.</p>' +
      '<div class="tags mt-20"><span class="tag tag--seal">' + opened + ' / ' + CARDS.length + ' 카드 열림</span>' +
      '<span class="tag">' + MY.esc(person.name) + ' · ' + v.type.name + '</span></div>' +
      '</div>' +
      '<div class="mt-20">' + cards + '</div>' +
      (opened === CARDS.length
        ? '<div class="note mt-28"><div class="note-head">' + MY.face(m.type, 'face--xs') + '<span class="note-who">냥도사</span></div>' +
          '<p>세 장이 모두 열렸어요. 이제는 카드가 아니라 대화로 넘어갈 시간이에요. 답변에서 서로 달랐던 지점 하나를 골라 물어보면 좋아요.</p></div>' +
          '<div class="btn-row"><button class="btn btn--arrow" data-go="apply">실제 소개팅 참여 신청하기</button>' +
          '<button class="btn btn--line" data-go="preview/' + person.id + '">연애 미리보기 다시 보기</button></div>'
        : '') +
      '<p class="cap mt-20">이 카드는 프로토타입용이에요. 답변은 이 기기에만 저장되고, 상대(데모)의 답변은 미리 준비된 문장입니다.</p>' +
      '</div>';

    return {
      html: html,
      mount: function (root) {
        root.querySelectorAll('[data-submit]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var id = btn.getAttribute('data-submit');
            var area = root.querySelector('[data-input="' + id + '"]');
            var text = (area.value || '').trim();
            if (text.length < 2) { MY.toast('답변을 한 줄 이상 적어 주세요'); area.focus(); return; }
            var st2 = MY.get();
            st2.cards[person.id] = st2.cards[person.id] || {};
            st2.cards[person.id][id] = { text: text, at: Date.now() };
            MY.save();
            MY.render();
            var el = document.querySelector('[data-card="' + id + '"]');
            if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
          });
        });
      }
    };
  });

  function pairKey(a, b) { return a < b ? a + '|' + b : b + '|' + a; }

  /* ==================================================================
     두 사람 링크 궁합
     ================================================================== */
  function yearOpts(sel) {
    var out = [];
    for (var y = 2007; y >= 1972; y--) out.push('<option value="' + y + '"' + (y === sel ? ' selected' : '') + '>' + y + '년</option>');
    return out.join('');
  }
  function monthOpts(sel) {
    var out = [];
    for (var i = 1; i <= 12; i++) out.push('<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + i + '월</option>');
    return out.join('');
  }
  function dayOpts(sel) {
    var out = [];
    for (var i = 1; i <= 31; i++) out.push('<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + i + '일</option>');
    return out.join('');
  }
  function hourOpts(sel) {
    return global.NyangTables.HOURS.map(function (h) {
      return '<option value="' + h.idx + '"' + (Number(sel) === h.idx ? ' selected' : '') + '>' + h.label + ' · ' + h.range + '</option>';
    }).join('');
  }

  function birthFields(prefix, d) {
    d = d || {};
    return '<div class="segmented" style="margin-bottom:16px">' +
      ['양력', '음력'].map(function (c) {
        return '<button data-cal="' + prefix + '" data-val="' + c + '" aria-pressed="' + ((d.calendar === 'lunar') === (c === '음력')) + '">' + c + '</button>';
      }).join('') + '</div>' +
      '<div class="date-row">' +
      '<select class="select" data-f="' + prefix + '-y">' + yearOpts(d.y || 1993) + '</select>' +
      '<select class="select" data-f="' + prefix + '-m">' + monthOpts(d.m || 5) + '</select>' +
      '<select class="select" data-f="' + prefix + '-d">' + dayOpts(d.d || 12) + '</select>' +
      '</div>' +
      '<select class="select mt-14" data-f="' + prefix + '-h">' + hourOpts(d.hourIdx == null ? 6 : d.hourIdx) + '</select>' +
      '<label class="check"><input type="checkbox" data-f="' + prefix + '-nohour"' + (d.hourKnown === false ? ' checked' : '') + ' /><span>태어난 시간을 몰라요</span></label>';
  }

  MY.define('link', function () {
    var st = MY.get();
    var hasMe = MY.hasProfile();
    var link = st.link || {};
    if (link.you && link.you.birth) return linkResult(link, hasMe);

    var meBlock = hasMe
      ? '<span class="label">나</span><div class="kv"><div class="kv-row"><span class="kv-k">생년월일</span><span class="kv-v">' + MY.esc(st.profile.name) + ' · ' +
        st.profile.birth.y + '.' + pad(st.profile.birth.m) + '.' + pad(st.profile.birth.d) + (st.profile.birth.hourKnown === false ? ' (시간 모름)' : '') + '</span></div></div>'
      : '<div class="field"><label class="label" for="f-me-name">내 이름 또는 닉네임</label>' +
        '<input class="input" id="f-me-name" maxlength="12" placeholder="나를 부를 이름" /></div>' +
        '<div class="field"><span class="label">내 생년월일</span>' + birthFields('me', { y: 1994, m: 7, d: 21, hourIdx: 6 }) + '</div>';

    var html = '<div class="page">' +
      '<div class="form-head">' +
      '<p class="kicker">두 사람 링크 궁합</p>' +
      '<h1 class="h1 mt-14">짝사랑도, 지인도<br/>두 사람의 인연 궤도를 봅니다</h1>' +
      '<p class="lead">상대의 생년월일시만 알면, 사주로 두 사람의 결을 먼저 볼 수 있어요. 가치관 설문은 각자 답해야 열립니다.</p>' +
      '</div>' +

      '<div class="field mt-28">' + meBlock + '</div>' +

      '<div class="field"><label class="label" for="f-you-name">상대 이름 <span class="hint" style="display:inline">(선택)</span></label>' +
      '<input class="input" id="f-you-name" maxlength="12" placeholder="이니셜이나 애칭도 괜찮아요" />' +
      '<span class="hint">이름은 결과 화면에만 쓰이고, 링크에는 담기지 않아요.</span></div>' +

      '<div class="field"><span class="label">상대 생년월일<span class="req">*</span></span>' + birthFields('you', { y: 1992, m: 3, d: 8, hourIdx: 6 }) + '</div>' +

      '<div class="btn-row"><button class="btn btn--arrow" data-run>두 사람의 결 보기</button></div>' +
      '<p class="cap center mt-14">입력한 생년월일은 이 기기에만 저장되고 서버로 보내지 않아요.</p>' +
      '</div>';

    return {
      html: html,
      mount: function (root) {
        var draft = { me: { calendar: 'solar' }, you: { calendar: 'solar' } };
        root.querySelectorAll('[data-cal]').forEach(function (b) {
          b.addEventListener('click', function () {
            var who = b.getAttribute('data-cal'); var val = b.getAttribute('data-val');
            root.querySelectorAll('[data-cal="' + who + '"]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
            draft[who].calendar = val === '음력' ? 'lunar' : 'solar';
          });
        });
        root.querySelectorAll('[data-f]').forEach(function (el) {
          var key = el.getAttribute('data-f');
          var parts = key.split('-');
          var who = parts[0], field = parts[1];
          el.addEventListener('change', function () {
            draft[who] = draft[who] || {};
            if (field === 'nohour') draft[who].hourKnown = !el.checked;
            else if (field === 'h') draft[who].hourIdx = Number(el.value);
            else draft[who][field] = Number(el.value);
          });
        });

        root.querySelector('[data-run]').addEventListener('click', function () {
          var st2 = MY.get();
          var meBirth;
          if (hasMe) {
            meBirth = Object.assign({}, st2.profile.birth);
          } else {
            var nm = root.querySelector('#f-me-name').value.trim();
            if (!nm) { MY.toast('내 이름을 적어 주세요'); return; }
            meBirth = Object.assign({ calendar: 'solar' }, draft.me);
            if (!meBirth.y) meBirth = { calendar: 'solar', y: 1994, m: 7, d: 21, hourIdx: 6, hourKnown: true };
            meBirth.name = nm;
          }
          var you = Object.assign({ calendar: 'solar' }, draft.you);
          if (!you.y) you = { calendar: 'solar', y: 1992, m: 3, d: 8, hourIdx: 6, hourKnown: true };

          try {
            REL.chartOf(meBirth);
            REL.chartOf(you);
          } catch (e) { MY.toast('생년월일을 확인해 주세요'); return; }

          var youName = (root.querySelector('#f-you-name').value || '').trim() || '상대';
          st2.link = {
            me: { name: hasMe ? st2.profile.name : meBirth.name, birth: meBirth },
            you: { name: youName, birth: {
              y: you.y, m: you.m, d: you.d, hourKnown: you.hourKnown !== false,
              hourIdx: you.hourKnown === false ? null : you.hourIdx, calendar: you.calendar || 'solar', isLeap: false
            } },
            code: null, at: Date.now()
          };
          MY.save();
          MY.render();
        });
      }
    };
  });

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function linkResult(link, hasMe) {
    var st = MY.get();
    var meChart = MY.chartOfBirth(link.me.birth);
    var youChart = MY.chartOfBirth(link.you.birth);
    var meType = REL.typeOf(meChart), youType = REL.typeOf(youChart);
    var rel = REL.elemRelation(meChart.dayMasterElem, youChart.dayMasterElem);
    var kind = rel.kind === '비화' ? '공명' : rel.kind === '상생' ? '보완' : '탐색';

    var scenes = [
      {
        t: '처음 만났을 때',
        p: (meType.elem === youType.elem
          ? '두 사람 모두 ' + ELEM_KO[meChart.dayMasterElem] + '의 결이라, 첫 만남의 속도도 비슷해요. 그래서 편한 대신, 서로가 먼저 다가오기를 기다리는 시간이 생길 수 있어요.'
          : link.me.name + ' 님은 ' + ELEM_PACE[meType.elem] + ' 사람이고, ' + link.you.name + ' 님은 ' + ELEM_PACE[youType.elem] + ' 사람이에요. ' +
            '첫 만남에서는 이 속도 차이가 대화의 온도로 드러나요.'),
        tip: '인상보다 기억을 남겨 보세요. 상대가 했던 말 하나를 다시 꺼내면 두 번째 만남이 자연스러워져요.',
        ask: link.you.name + ' 님은 처음 만난 날 어떤 순간에 마음이 열렸어요?'
      },
      {
        t: '상대가 바쁜 날',
        p: (meType.elem === youType.elem
          ? '두 사람 모두 ' + ELEM_KO[meChart.dayMasterElem] + '의 결이에요. ' + SAME_ELEM[meType.elem] + ' 바쁜 날 연락이 줄면, 서로 비슷한 이유로 서운해질 수 있어요.'
          : link.me.name + ' 님은 ' + ELEM_LINE[meType.elem] + '. ' + link.you.name + ' 님은 ' + ELEM_LINE[youType.elem] + '. ' +
            '바쁜 날 연락이 줄면 한쪽은 관심이 줄었다고, 다른 쪽은 집중할 때라고 읽어요.'),
        tip: '바쁜 날의 연락 기준을 미리 정해 두세요. 바쁘면 이모지 하나, 끝나면 한 줄 같은 신호면 충분해요.',
        ask: '바쁜 날에도 짧게 상황을 공유하는 건 어때요?'
      },
      {
        t: '다투었을 때',
        p: '명리에서는 ' + rel.phrase + '로 봐요. ' + rel.line,
        tip: '“지금 이야기할까, 한 시간 뒤에 이야기할까”를 먼저 물어보세요. 시간을 정하는 것만으로 압박이 줄어요.',
        ask: link.you.name + ' 님이 화났을 때, 어떻게 하면 편해져요?'
      }
    ];

    var code = st.link.code;

    var html = '<div class="page">' +
      '<div class="form-head">' +
      '<p class="kicker">두 사람의 결 · 사주 기반</p>' +
      '<h1 class="h1 mt-14">' + MY.esc(link.me.name) + ' <span style="color:var(--seal)">×</span> ' + MY.esc(link.you.name) + '</h1>' +
      '<p class="lead">' + MY.esc(rel.label) + ' · ' + MY.esc(rel.phrase) + '</p>' +
      '</div>' +

      '<div class="pair mt-20">' +
      '<div class="pair-side">' + MY.face(meType, 'face--md') +
      '<div><div class="person-name">' + MY.esc(link.me.name) + '</div><div class="person-sub">' + meType.name + ' · ' + meChart.dayMasterHanja + '</div></div></div>' +
      '<span class="pair-x">×</span>' +
      '<div class="pair-side">' + MY.face(youType, 'face--md') +
      '<div><div class="person-name">' + MY.esc(link.you.name) + '</div><div class="person-sub">' + youType.name + ' · ' + youChart.dayMasterHanja + '</div></div></div>' +
      '</div>' +

      '<div class="tags mt-14">' + MY.kindChip(kind) + '<span class="tag">' + rel.kind + '</span>' +
      '<span class="tag tag--brass">가치관 설문 전</span></div>' +

      '<div class="note mt-20"><div class="note-head">' + MY.face(meType, 'face--xs') + '<span class="note-who">냥도사 해설</span></div>' +
      '<p>' + MY.esc(rel.line) + ' 이건 두 기질이 만나는 방식을 설명하는 관점이고, 관계의 결과를 예고하지는 않아요.</p>' +
      '<span class="basis">근거 · 일주 ' + meChart.pillars.day.hanja + ' × ' + youChart.pillars.day.hanja + ' · 일간 ' + meChart.dayMasterHanja + ' × ' + youChart.dayMasterHanja + '</span></div>' +

      scenes.map(function (s, i) {
        return '<section class="sec">' + secHead('0' + (i + 1), s.t, '[명리]') +
          '<p class="body">' + MY.esc(s.p) + '</p>' +
          '<div class="kv mt-14"><div class="kv-row"><span class="kv-k">조율</span><span class="kv-v">' + MY.esc(s.tip) + '</span></div>' +
          '<div class="kv-row"><span class="kv-k">질문</span><span class="kv-v">' + MY.esc(s.ask) + '</span></div></div></section>';
      }).join('') +

      '<div class="lock mt-28"><div class="lock-h">' + MY.icon('lock') + '가치관으로 확인하면 더 정확해져요</div>' +
      '<p class="lock-teaser">상대가 다섯 질문에 답하면, 연락·개인 시간·갈등 해결·소비·표현이 실제로 맞는지 비교할 수 있어요. 설문은 초대 링크로 받을 수 있게 준비 중이에요.</p></div>' +

      '<section class="sec">' + secHead('04', '이 결과 공유하기', '[익명 링크]') +
      '<p class="body">생년월일 없이, 익명 코드만 담은 링크를 만들 수 있어요.</p>' +
      (code
        ? '<div class="kv mt-14"><div class="kv-row"><span class="kv-k">링크</span><span class="kv-v" style="word-break:break-all;font-size:12px">' + MY.esc(inviteUrl(code)) + '</span></div></div>' +
          '<div class="btn-row btn-row--inline mt-14"><button class="btn btn--sm" data-copy>링크 복사</button>' +
          '<button class="btn btn--sm btn--line" data-share>공유하기</button></div>'
        : '<div class="btn-row btn-row--inline mt-14"><button class="btn btn--sm" data-make>익명 링크 만들기</button></div>') +
      '<p class="cap mt-14">링크에는 이름·생년월일이 들어가지 않아요. 결과는 이 기기의 저장소에만 있고, 다른 기기에서는 초대 안내만 보여요.</p>' +
      '</section>' +

      '<div class="btn-row mt-28"><button class="btn btn--line" data-again>다른 사람과 보기</button>' +
      (hasMe ? '' : '<button class="btn" data-go="onboard">나의 인연 지도도 만들기</button>') + '</div>' +
      '</div>';

    return {
      html: html,
      mount: function (root) {
        var make = root.querySelector('[data-make]');
        if (make) make.addEventListener('click', function () {
          var st2 = MY.get();
          var c = 'my' + MY.seed();
          st2.invites[c] = { at: Date.now(), me: st2.link.me, you: st2.link.you, kind: kind };
          st2.link.code = c;
          MY.save(); MY.render();
          MY.toast('익명 링크를 만들었어요');
        });
        var copy = root.querySelector('[data-copy]');
        if (copy) copy.addEventListener('click', function () {
          var url = inviteUrl(MY.get().link.code);
          if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { MY.toast('링크를 복사했어요'); });
          else MY.toast(url);
        });
        var share = root.querySelector('[data-share]');
        if (share) share.addEventListener('click', function () {
          var url = inviteUrl(MY.get().link.code);
          if (navigator.share) navigator.share({ title: '묘연 · 두 사람의 인연 궤도', url: url }).catch(function () { });
          else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { MY.toast('링크를 복사했어요'); });
        });
        root.querySelector('[data-again]').addEventListener('click', function () {
          var st2 = MY.get(); st2.link = { person: null, code: null, result: null }; MY.save(); MY.render();
        });
      }
    };
  }

  function inviteUrl(code) {
    var base = location.origin + location.pathname;
    return base + '#/u/' + code;
  }

  /* ==================================================================
     초대 링크로 들어온 화면
     ================================================================== */
  MY.define('invite', function (r) {
    var st = MY.get();
    var inv = st.invites && st.invites[r.id];
    if (!inv) {
      return {
        html: '<div class="page">' +
          '<div class="form-head">' +
          '<p class="kicker">초대받은 인연</p>' +
          '<h1 class="h1 mt-14">이 링크는<br/>다른 기기에서 만들어진 초대예요</h1>' +
          '<p class="lead">1차 MVP에서는 두 사람의 결과가 서버로 전송되지 않고, 초대를 만든 기기의 저장소에만 남아요. 그래서 지금 이 기기에서는 결과를 열 수 없습니다.</p>' +
          '</div>' +
          '<p class="body mt-20">정식 버전에서는 초대받은 분이 자기 생년월일을 넣으면, 서버에서 두 사람의 결을 계산해 보여 줄 예정이에요. 지금은 내 인연 지도를 먼저 만들어 볼 수 있어요.</p>' +
          '<div class="btn-row mt-28"><button class="btn btn--arrow" data-go="onboard">나의 인연 지도 만들기</button>' +
          '<button class="btn btn--line" data-go="link">내가 두 사람 궁합 보기</button></div>' +
          '</div>'
      };
    }
    var data = linkResult(inv, MY.hasProfile());
    var banner = '<div class="page" style="padding-bottom:0"><span class="tag tag--seal">초대받은 인연 궤도</span></div>';
    return {
      html: banner + data.html,
      mount: data.mount
    };
  });

  /* ==================================================================
     실제 소개팅 참여 신청
     ================================================================== */
  MY.define('apply', function () {
    var st = MY.get();
    if (st.apply && st.apply.no) {
      return {
        html: '<div class="page">' +
          '<div class="form-head">' +
          '<p class="kicker">참여 신청 완료</p>' +
          '<h1 class="h1 mt-14">신청이 접수됐어요</h1>' +
          '<p class="lead">지금은 1차 MVP라 서버로 보내지 않고 이 기기에만 저장했어요. 접수번호를 확인해 주세요.</p>' +
          '</div>' +
          '<div class="kv mt-20"><div class="kv-row"><span class="kv-k">접수번호</span><span class="kv-v">' + MY.esc(st.apply.no) + '</span></div>' +
          '<div class="kv-row"><span class="kv-k">신청자</span><span class="kv-v">' + MY.esc(st.apply.data.name) + '</span></div>' +
          '<div class="kv-row"><span class="kv-k">생활권</span><span class="kv-v">' + MY.esc(st.apply.data.area) + '</span></div>' +
          '<div class="kv-row"><span class="kv-k">목적</span><span class="kv-v">' + MY.esc(st.apply.data.purpose) + '</span></div>' +
          '</div>' +
          '<div class="note mt-20"><div class="note-head">' + MY.face(MY.me() ? MY.me().type : global.MY_TYPES[0], 'face--xs') + '<span class="note-who">냥도사</span></div>' +
          '<p>정식 오픈에서는 남녀 비율과 생활권 분포를 확인한 뒤, 조건이 맞는 분께 순차적으로 안내할 예정이에요. 접수번호는 이 화면을 벗어나면 다시 볼 수 없으니 기억해 주세요.</p></div>' +
          '<div class="btn-row mt-28"><button class="btn btn--line" data-go="orbit">인연궤도 다시 보기</button></div>' +
          '<p class="cap mt-20">저장된 신청 정보를 지우고 싶다면 상단 메뉴에서 ‘내 정보 지우기’를 눌러 주세요.</p>' +
          '</div>'
      };
    }

    var AREAS = REL.AREAS;
    var ages = [];
    for (var y = 2007; y >= 1972; y--) ages.push(y);

    var html = '<div class="page">' +
      '<div class="form-head">' +
      '<p class="kicker">실제 소개팅 참여 신청</p>' +
      '<h1 class="h1 mt-14">조건이 맞는 인연이 모이면<br/>먼저 알려 드릴게요</h1>' +
      '<p class="lead">1차 MVP는 수요를 확인하는 단계예요. 성별·연령·생활권 분포를 보고 실제 매칭을 시작합니다.</p>' +
      '</div>' +

      '<div class="field mt-28"><label class="label" for="a-name">닉네임<span class="req">*</span></label>' +
      '<input class="input" id="a-name" maxlength="12" placeholder="소개할 때 쓸 이름" value="' + MY.esc(st.profile ? st.profile.name : '') + '" /></div>' +

      '<div class="field"><span class="label">성별<span class="req">*</span></span><div class="segmented" data-group="gender">' +
      ['여성', '남성'].map(function (g) {
        var on = st.profile && st.profile.gender === g;
        return '<button data-seg="gender" data-val="' + g + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + g + '</button>';
      }).join('') + '</div></div>' +

      '<div class="field"><label class="label" for="a-year">출생연도<span class="req">*</span></label>' +
      '<select class="select" id="a-year">' + ages.map(function (a) {
        return '<option value="' + a + '"' + (st.profile && st.profile.birth.y === a ? ' selected' : '') + '>' + a + '년 (만 ' + MY.ageOf(a) + '세)</option>';
      }).join('') + '</select></div>' +

      '<div class="field"><label class="label" for="a-area">생활권<span class="req">*</span></label>' +
      '<select class="select" id="a-area">' + AREAS.map(function (a) {
        return '<option' + (st.profile && st.profile.area === a ? ' selected' : '') + '>' + a + '</option>';
      }).join('') + '</select></div>' +

      '<div class="field"><span class="label">연애 목적<span class="req">*</span></span><div class="opts">' +
      REL.PURPOSE.map(function (p) {
        var on = st.profile && st.profile.purpose === p;
        return '<button class="opt" data-seg="purpose" data-val="' + p + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="opt-mark"></span><span class="opt-text"><span class="opt-title">' + p + '</span></span></button>';
      }).join('') + '</div></div>' +

      '<div class="field"><label class="label" for="a-contact">연락받을 곳<span class="req">*</span></label>' +
      '<input class="input" id="a-contact" placeholder="카카오톡 오픈채팅 ID 또는 이메일" />' +
      '<span class="hint">실제 오픈 전에는 이 연락처로 안내만 드려요. 지금은 저장되지 않고 화면에서만 확인합니다.</span></div>' +

      '<div class="field"><label class="label" for="a-note">한 줄 소개 <span class="hint" style="display:inline">(선택)</span></label>' +
      '<input class="input" id="a-note" maxlength="60" placeholder="예) 주말엔 산책, 평일엔 요리해요" /></div>' +

      '<label class="check"><input type="checkbox" id="a-age" /><span>만 19세 이상이며, 입력한 정보가 사실임을 확인해요.</span></label>' +
      '<label class="check"><input type="checkbox" id="a-privacy" /><span>소개팅 매칭 목적의 정보 수집·이용에 동의해요. (1차 MVP에서는 이 기기에만 저장됩니다)</span></label>' +

      '<div class="btn-row mt-20"><button class="btn btn--arrow" data-apply>참여 신청하기</button></div>' +
      '<p class="cap mt-14">이 화면은 프로토타입이에요. 실제 서버 전송·본인 인증·매칭은 아직 연결되어 있지 않습니다.</p>' +
      '</div>';

    return {
      html: html,
      mount: function (root) {
        var draft = {
          gender: st.profile ? st.profile.gender : '',
          purpose: st.profile ? st.profile.purpose : ''
        };
        root.querySelectorAll('[data-seg]').forEach(function (b) {
          b.addEventListener('click', function () {
            var g = b.getAttribute('data-seg');
            var v = b.getAttribute('data-val');
            root.querySelectorAll('[data-seg="' + g + '"]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
            draft[g] = v;
          });
        });

        root.querySelector('[data-apply]').addEventListener('click', function () {
          var name = root.querySelector('#a-name').value.trim();
          var year = Number(root.querySelector('#a-year').value);
          var area = root.querySelector('#a-area').value;
          var contact = root.querySelector('#a-contact').value.trim();
          var note = root.querySelector('#a-note').value.trim();
          var okAge = root.querySelector('#a-age').checked;
          var okPriv = root.querySelector('#a-privacy').checked;

          if (name.length < 1) { MY.toast('닉네임을 적어 주세요'); return; }
          if (!draft.gender) { MY.toast('성별을 골라 주세요'); return; }
          if (!draft.purpose) { MY.toast('연애 목적을 골라 주세요'); return; }
          if (contact.length < 3) { MY.toast('연락받을 곳을 적어 주세요'); return; }
          if (!okAge || !okPriv) { MY.toast('확인·동의 항목을 체크해 주세요'); return; }

          var now = new Date();
          var no = 'MY-' + String(now.getFullYear()).slice(2) + pad(now.getMonth() + 1) + pad(now.getDate()) + '-' + MY.seed().slice(0, 4).toUpperCase();
          var st2 = MY.get();
          st2.apply = {
            no: no, at: now.getTime(),
            data: { name: name, gender: draft.gender, year: year, area: area, purpose: draft.purpose, note: note, contacted: contact.slice(0, 40) }
          };
          MY.save();
          MY.render();
          MY.toast('신청이 접수됐어요');
        });
      }
    };
  });
})(typeof window !== 'undefined' ? window : globalThis);
