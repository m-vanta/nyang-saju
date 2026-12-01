/* ==========================================================================
   data/scenarios.js — 우리의 연애 미리보기 7가지 상황
   --------------------------------------------------------------------------
   · 응답 비교는 두 사람이 실제로 고른 설문 항목을 그대로 인용한다.
   · ‘어긋날 수 있는 지점’은 [설문 차이]와 [기질 차이]로 나눠 표시한다.
   · 냥도사 해설은 명리 근거(오행 관계)만 말하고, 미래를 예측하지 않는다.
   ========================================================================== */
(function (global) {
  'use strict';

  var ELEM_LINE = {
    목: '곧게 뻗는 기질이라 좋고 싫음이 말에 먼저 묻어나는 편이에요',
    화: '온도가 빨리 오르는 기질이라 마음이 생기면 표현이 앞서요',
    토: '천천히 움직이는 기질이라 쉽게 흔들리지 않는 대신 변화가 늦어요',
    금: '정리가 빠른 기질이라 결론을 먼저 내고 설명은 나중에 하는 편이에요',
    수: '받아 주는 기질이라 속마음이 늦게 열리고, 대신 오래 남아요'
  };

  var ELEM_PACE = {
    목: '자라나는 속도로 천천히 가까워지고',
    화: '빨리 뜨겁게 시작하고',
    토: '자리를 잡는 데 시간이 걸리고',
    금: '빠르게 정하고 확실하게 가고',
    수: '스며들듯 가까워지고'
  };

  function optOf(vals, axisId) {
    var axes = global.MY_VALUES;
    for (var i = 0; i < axes.length; i++) {
      if (axes[i].id !== axisId) continue;
      var axis = axes[i];
      for (var j = 0; j < axis.options.length; j++) {
        if (axis.options[j].id === vals[axisId]) return { axis: axis, option: axis.options[j] };
      }
    }
    return null;
  }
  function pairKey(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
  function gapOf(axis, a, b) {
    if (a === b) return null;
    return axis.gap[pairKey(a, b)] || null;
  }
  function tuneOf(axis, a, b) {
    if (a === b) return null;
    return axis.tune[pairKey(a, b)] || null;
  }

  /* 공통 뼈대: 두 축을 받아 응답·차이·조율·질문을 만든다 */
  function build(ctx, def) {
    var me = ctx.me, you = ctx.you;
    var pairs = def.axes.map(function (id) {
      var m = optOf(me.values, id), y = optOf(you.values, id);
      return { id: id, axis: m.axis, mine: m.option, yours: y.option };
    });
    var mine = pairs.map(function (p) { return { axis: p.axis.short, label: p.mine.label, line: p.mine.line }; });
    var yours = pairs.map(function (p) { return { axis: p.axis.short, label: p.yours.label, line: p.yours.line }; });

    var friction = [];
    pairs.forEach(function (p) {
      if (p.mine.id !== p.yours.id) {
        friction.push({ tag: '설문 차이', text: gapOf(p.axis, p.mine.id, p.yours.id) });
      }
    });
    (def.temper || []).forEach(function (t) { friction.push({ tag: '기질 차이', text: t(ctx) }); });
    if (!friction.length) {
      pairs.forEach(function (p) {
        friction.push({ tag: '설문 일치', text: p.axis.same });
      });
    }

    var tuning = [];
    pairs.forEach(function (p) {
      var t = tuneOf(p.axis, p.mine.id, p.yours.id);
      if (t) tuning.push(t);
    });
    (def.tune || []).forEach(function (f) { tuning.push(f(ctx)); });
    if (tuning.length < 2 && def.tuneSame) tuning.push(def.tuneSame);

    var ask = [];
    pairs.forEach(function (p) { if (p.yours.ask) ask.push(p.yours.ask); });
    ask.push(def.askExtra ? def.askExtra(ctx) : null);
    ask = ask.filter(Boolean).slice(0, 3);

    return {
      mine: mine,
      yours: yours,
      friction: friction.slice(0, 3),
      catNote: def.note(ctx, pairs),
      tuning: tuning.slice(0, 3),
      ask: ask,
      depth: def.depth(ctx, pairs),
      basis: def.basis(ctx)
    };
  }

  function sameAllNote(pairs) {
    var same = pairs.filter(function (p) { return p.mine.id === p.yours.id; }).length;
    return same === pairs.length;
  }

  var SCENARIOS = [
    {
      id: 'meet',
      tuneSame: '같은 속도로 다가가는 편이니, 첫 만남 뒤에 “오늘 어땠어요?”를 먼저 물어보면 온도가 오래가요.', no: '01', title: '처음 만났을 때', sub: '관심이 먼저 닿는 지점',
      axes: ['affection'],
      temper: [function (c) {
        return '첫 만남에서 ' + c.me.name + ' 님은 ' + ELEM_PACE[c.me.type.elem] +
          ', ' + c.you.name + ' 님은 ' + ELEM_PACE[c.you.type.elem] + ' 대화의 온도가 먼저 올라가는 쪽이에요.';
      }],
      note: function (c) {
        return '명리에서는 ' + c.relation.phrase + '로 봐요. ' + c.me.name + ' 님은 ' + ELEM_LINE[c.me.type.elem] +
          ', ' + c.you.name + ' 님은 ' + ELEM_LINE[c.you.type.elem] + '. 첫 만남에서는 이 두 기질이 대화의 속도로 드러나요.';
      },
      tune: [function (c) {
        return '첫 만남 뒤에는 인상보다 기억을 남겨 보세요. ' + c.you.name + ' 님이 했던 말 하나를 다시 꺼내면 두 번째 만남이 훨씬 자연스러워져요.';
      }],
      askExtra: function (c) { return c.you.name + ' 님은 처음 만난 날 어떤 순간에 마음이 열렸어요?'; },
      depth: function (c) {
        return '첫 만남의 호감은 대개 대화의 리듬에서 갈려요. ' + c.me.name + ' 님과 ' + c.you.name + ' 님의 경우, ' +
          '서로의 표현 방식을 한 번 짚어 주면 두 번째 만남의 기대치가 훨씬 가까워져요. 이어지는 주제는 ‘요즘 하루는 어떻게 흘러가는지’가 좋아요.';
      },
      basis: function (c) { return [c.me.type.hanja, c.you.type.hanja, '설문 · 애정 표현']; }
    },
    {
      id: 'some',
      tuneSame: '비슷한 속도로 가까워지니, 확인하지 않은 마음이 쌓이지 않도록 한 번은 직접 “나 요즘 마음이 커”라고 말해 보세요.', no: '02', title: '썸을 탈 때', sub: '관계가 진전되는 속도',
      axes: ['contact', 'conflict'],
      temper: [function (c) {
        return '답장의 속도를 마음의 크기로 읽는지, 대화의 밀도로 읽는지가 달라요. ' +
          c.me.name + ' 님은 ' + ELEM_PACE[c.me.type.elem] + ' 가까워지고, ' + c.you.name + ' 님은 ' + ELEM_PACE[c.you.type.elem] + ' 가까워져요.';
      }],
      note: function (c) {
        return '썸은 서로의 속도를 확인하는 구간이에요. 명리에서는 ' + c.relation.phrase + '라서, 한쪽이 먼저 당겨도 ' +
          '다른 쪽이 같은 방식으로 당기지 않으면 애정의 크기 차이처럼 보일 수 있어요. 실제 마음의 차이가 아니라 표현의 차이일 가능성이 커요.';
      },
      tune: [function (c) {
        return '확신이 필요할 때는 “나 요즘 너한테 마음이 커”처럼 상태를 말해 보세요. 상대는 재촉이 아니라 정보로 받아들여요.';
      }],
      askExtra: function (c) { return c.you.name + ' 님은 가까워지는 속도가 어느 정도면 편해요?'; },
      depth: function (c) {
        return '썸이 길어지는 이유는 대개 ‘확인하지 않은 마음’이 쌓여서예요. 두 사람 사이에 확인되지 않은 채 남은 질문을 하나씩 지워 가는 것이 이 단계의 핵심이에요. ' +
          '다음 만남에서 ‘우리 지금 어떤 사이인지’를 직접 물어보는 편이, 추측으로 몇 주를 보내는 것보다 서로에게 덜 피곤해요.';
      },
      basis: function (c) { return [c.me.type.hanja, c.you.type.hanja, '설문 · 연락 빈도']; }
    },
    {
      id: 'daily',
      tuneSame: '표현 방식이 같아도, 좋았던 순간은 말로 남겨 보세요. 같은 방식끼리는 말해 주는 편이 더 오래 기억돼요.', no: '03', title: '평소 연애', sub: '연락과 애정 표현의 결',
      axes: ['affection', 'contact'],
      note: function (c) {
        return '두 사람의 일상은 ‘표현의 방식’과 ‘연락의 리듬’에서 갈리는 경우가 많아요. ' +
          c.relation.phrase + '인 두 사람은 같은 마음도 다른 채널로 보내기 때문에, 채널을 맞춰 주는 것만으로 만족이 크게 올라가요.';
      },
      tune: [function (c) {
        return '매일 한 번, 그날 고마웠던 일을 한 문장으로 말해 보세요. ' + c.you.name + ' 님이 어떤 방식으로 마음을 보여주는지 알아가는 데 도움이 돼요.';
      }],
      askExtra: function (c) { return c.you.name + ' 님은 요즘 어떤 순간에 ‘좋다’고 느껴요?'; },
      depth: function (c) {
        return '평소의 만족도는 큰 이벤트보다 ‘반복되는 작은 확인’에서 만들어져요. 두 사람이 서로의 표현을 어떤 이름으로 부르는지 정해 두면, ' +
          '서운함이 생겼을 때 감정이 아니라 말로 이야기할 수 있게 돼요.';
      },
      basis: function (c) { return [c.me.type.hanja, c.you.type.hanja, '설문 · 표현/연락']; }
    },
    {
      id: 'busy',
      tuneSame: '바쁜 날의 연락 신호를 미리 정해 두면, 같은 답을 골랐어도 서운함이 쌓이지 않아요.', no: '04', title: '바쁜 일상', sub: '상대방이 바쁜 날',
      axes: ['space', 'contact'],
      temper: [function (c) {
        return '바쁠 때 연락이 줄면, 한쪽은 ‘관심이 줄었다’로, 다른 쪽은 ‘지금은 집중할 때’로 읽어요. ' +
          c.me.name + ' 님은 ' + ELEM_LINE[c.me.type.elem] + ', ' + c.you.name + ' 님은 ' + ELEM_LINE[c.you.type.elem] + '.';
      }],
      note: function (c) {
        return '명리에서는 ' + c.relation.phrase + '로 봐요. 바쁜 날의 연락은 애정의 크기가 아니라 회복 방식의 차이예요. ' +
          '한 사람은 연결로 안심하고, 다른 사람은 몰입으로 회복해요. 이 차이를 알면 같은 상황이 덜 서운해져요.';
      },
      tune: [function (c) {
        return '바쁜 날의 연락 기준을 미리 정해 보세요. “바쁘면 이모지 하나만, 끝나면 한 줄”처럼 두 사람만의 신호를 만들면 됩니다.';
      }],
      askExtra: function () { return '바쁜 날에도 짧게 상황을 공유하는 건 어때요?'; },
      depth: function (c) {
        return '바쁜 시기가 반복되면 관계는 ‘연락의 총량’이 아니라 ‘연락이 돌아오는 방식’으로 신뢰를 쌓아요. ' +
          '두 사람이 바쁠 때의 규칙을 한 번 정해 두면, 다음 바쁜 날에는 서운함 대신 서로의 리듬을 기다릴 수 있어요.';
      },
      basis: function (c) { return [c.me.type.hanja, c.you.type.hanja, '설문 · 개인 시간']; }
    },
    {
      id: 'fight',
      tuneSame: '회복 속도가 비슷하니, 다툰 뒤에 “지금 이야기할까?”를 먼저 물어보는 것만으로 충분해요.', no: '05', title: '다투었을 때', sub: '갈등을 푸는 방식',
      axes: ['conflict', 'space'],
      tone: 'depth-first',
      note: function (c) {
        return '다툼의 회복 속도는 기질에 따라 다르게 나타나요. ' + c.relation.phrase + '인 두 사람은 ' +
          '한쪽이 빨리 확인하고 싶어 하고, 다른 쪽이 정리할 시간을 필요로 할 때 가장 자주 어긋나요.';
      },
      tune: [function () {
        return '“지금 이야기할까, 한 시간 뒤에 이야기할까”를 먼저 물어보세요. 시간을 정하는 것만으로도 압박이 줄어요.';
      }],
      askExtra: function (c) { return c.you.name + ' 님이 화났을 때, 어떻게 하면 편해져요?'; },
      depth: function (c) {
        return '갈등이 길어지는 지점은 대개 ‘누가 맞는가’가 아니라 ‘언제 이야기할 것인가’예요. ' +
          '두 사람만의 회복 순서(쉬기 → 안부 → 사실 → 마음)를 정해 두면, 같은 다툼이 반복되지 않아요.';
      },
      basis: function (c) { return [c.me.type.hanja, c.you.type.hanja, '설문 · 갈등 해결']; }
    },
    {
      id: 'travel',
      tuneSame: '취향이 비슷하니, 여행 전에 예산·혼자 시간·꼭 하고 싶은 것 세 가지만 확인해 두세요.', no: '06', title: '여행할 때', sub: '계획과 예산, 그리고 혼자만의 시간',
      axes: ['money', 'space'],
      note: function (c) {
        return '여행은 소비 감각과 혼자만의 시간이 한꺼번에 드러나는 장면이에요. ' +
          c.relation.phrase + '라서 서로의 방식이 다르게 보일 수 있지만, 이건 취향 차이에 가까워요.';
      },
      tune: [function () {
        return '여행 전에 ‘예산·혼자 시간·꼭 하고 싶은 것 하나’를 서로 적어 보세요. 세 가지만 맞춰도 여행의 절반은 편해져요.';
      }],
      askExtra: function (c) { return c.you.name + ' 님은 여행에서 어떤 시간이 제일 좋아요?'; },
      depth: function (c) {
        return '여행에서 갈등이 생기는 지점은 계획대로 안 될 때의 대처 방식이에요. ' +
          '한 사람이 즉시 대안을 찾고 다른 사람이 잠깐 쉬고 싶어 하면, 그 차이를 미리 말해 두는 것만으로도 분위기가 크게 달라져요.';
      },
      basis: function (c) { return [c.me.type.hanja, c.you.type.hanja, '설문 · 소비/개인 시간']; }
    },
    {
      id: 'marry',
      tuneSame: '생활 감각이 비슷해도 돈·집안일·휴일은 말로 확인해야 해요. 같은 답이어도 기준은 다를 수 있어요.', no: '07', title: '결혼을 생각할 때', sub: '경제관념과 장기적인 가치관',
      axes: ['money', 'space'],
      note: function (c) {
        return '결혼을 생각하는 단계에서는 사주보다 생활의 조건이 더 크게 작용해요. ' +
          c.relation.phrase + '는 두 사람의 대화 방식을 설명해 주지만, 생활 방식은 실제 대화로만 확인할 수 있어요.';
      },
      tune: [function () {
        return '돈, 집안일, 휴일의 세 가지만 먼저 이야기해 보세요. 이 세 가지가 맞으면 나머지는 조율이 쉬워요.';
      }],
      askExtra: function () { return '우리가 함께 산다면, 평일 저녁은 어떻게 보내고 싶어요?'; },
      depth: function (c) {
        return '장기 관계에서 중요한 것은 지금의 합이 아니라, 어긋났을 때 다시 맞추는 능력이에요. ' +
          '두 사람이 각자 중요하게 여기는 조건을 말해 두고, 그것만은 양보하지 않겠다는 선을 서로 아는 것이 안전해요.';
      },
      basis: function (c) { return [c.me.type.hanja, c.you.type.hanja, '설문 · 소비/개인 시간']; }
    }
  ];

  SCENARIOS.forEach(function (s) {
    s.build = function (ctx) { return build(ctx, s); };
  });

  global.MY_SCENARIOS = SCENARIOS;
  global.MY_SCENARIO_HELPERS = { optOf: optOf, sameAllNote: sameAllNote, ELEM_LINE: ELEM_LINE, ELEM_PACE: ELEM_PACE };
})(typeof window !== 'undefined' ? window : globalThis);
