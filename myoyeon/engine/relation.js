/* ==========================================================================
   engine/relation.js — 명식 계산 + 두 사람 관계 해석 + 궤도 배정
   --------------------------------------------------------------------------
   · 만세력 계산은 engine/chart.js(NyangDomain)를 그대로 쓴다(값을 다시 만들지 않음).
   · 점수·순위·확률을 만들지 않는다. 두 명식의 오행 관계와 실제 설문 응답만 센다.
   · 궤도는 ‘관계의 결’이고, 같은 궤도 안의 순서는 의미가 없다.
   ========================================================================== */
(function (global) {
  'use strict';

  var D = global.NyangDomain;
  var T = global.NyangTables;
  if (!D || !T) throw new Error('relation: engine 이 먼저 로드되어야 합니다.');

  var TYPES = global.MY_TYPES;
  var AXES = global.MY_VALUES;

  var ELEM_KO = { 목: '나무', 화: '불', 토: '흙', 금: '쇠', 수: '물' };
  var ELEM_HJ = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };

  function typeOf(chart) {
    var t = TYPES[chart.dayMaster] || TYPES[0];
    return t;
  }

  function chartOf(birth) {
    var hourIdx = (birth.hourKnown === false || birth.hourIdx === null || birth.hourIdx === undefined)
      ? null : Number(birth.hourIdx);
    return D.chart({
      year: Number(birth.y), month: Number(birth.m), day: Number(birth.d),
      hourIdx: hourIdx,
      ziSide: birth.ziSide || 'early',
      calendar: birth.calendar === 'lunar' ? 'lunar' : 'solar',
      isLeap: !!birth.isLeap,
      gender: birth.gender || null
    }, { clock: 'korea-legal' });
  }

  /* ---------------- 오행 관계 ---------------- */

  function elemRelation(mine, yours) {
    if (mine === yours) {
      return {
        kind: '비화', tone: 'same',
        label: ELEM_KO[mine] + ' 같은 결',
        phrase: mine + '비화(' + ELEM_HJ[mine] + '·' + ELEM_HJ[yours] + ')',
        line: '두 사람 모두 ' + ELEM_KO[mine] + '의 결이에요. 반응하는 방식이 닮아서 서로를 예측하기 쉬운 대신, 같은 지점에서 같이 흔들리기도 해요.'
      };
    }
    if (T.ELEM_MAKES[mine] === yours) {
      return {
        kind: '상생', tone: 'give',
        label: '내가 채워 주는 결',
        phrase: ELEM_KO[mine] + '이 ' + ELEM_KO[yours] + '을 낳는 ' + mine + '생' + yours + '(' + ELEM_HJ[mine] + '生' + ELEM_HJ[yours] + ')',
        line: '내 기운이 상대를 살리는 방향이에요. 관계에서 먼저 다가가고 챙기는 쪽이 되기 쉬워요. 다만 그게 당연해지지 않도록 확인이 필요해요.'
      };
    }
    if (T.ELEM_MAKES[yours] === mine) {
      return {
        kind: '상생', tone: 'take',
        label: '나를 채워 주는 결',
        phrase: ELEM_KO[yours] + '이 ' + ELEM_KO[mine] + '을 낳는 ' + yours + '생' + mine + '(' + ELEM_HJ[yours] + '生' + ELEM_HJ[mine] + ')',
        line: '상대의 기운이 나를 채워 주는 방향이에요. 곁에 있으면 회복되는 느낌이 들 수 있어요. 대신 기대는 법을 배우지 않으면 한쪽이 지쳐요.'
      };
    }
    if (T.ELEM_KILLS[mine] === yours) {
      return {
        kind: '상극', tone: 'press',
        label: '내가 방향을 잡는 결',
        phrase: ELEM_KO[mine] + '이 ' + ELEM_KO[yours] + '을 누르는 ' + mine + '극' + yours + '(' + ELEM_HJ[mine] + '剋' + ELEM_HJ[yours] + ')',
        line: '내가 방향을 잡으려는 힘이 생겨요. 상대는 편안해하지만, 내가 조급해지면 관계가 일처럼 느껴질 수 있어요.'
      };
    }
    return {
      kind: '상극', tone: 'pressed',
      label: '나를 긴장시키는 결',
      phrase: ELEM_KO[yours] + '이 ' + ELEM_KO[mine] + '을 누르는 ' + yours + '극' + mine + '(' + ELEM_HJ[yours] + '剋' + ELEM_HJ[mine] + ')',
      line: '상대의 기준이 나를 긴장하게 만들어요. 끌림과 부담이 같이 오는 조합이라, 서로의 속도를 확인하는 대화가 중요해요.'
    };
  }

  /* ---------------- 가치관 비교 ---------------- */

  function axisOf(id) {
    for (var i = 0; i < AXES.length; i++) if (AXES[i].id === id) return AXES[i];
    return null;
  }
  function optionOf(axis, id) {
    if (!axis) return null;
    for (var i = 0; i < axis.options.length; i++) if (axis.options[i].id === id) return axis.options[i];
    return null;
  }

  function compareValues(a, b) {
    var same = [], diff = [];
    AXES.forEach(function (axis) {
      var x = a[axis.id], y = b[axis.id];
      if (!x || !y) return;
      var mine = optionOf(axis, x), yours = optionOf(axis, y);
      var row = { id: axis.id, label: axis.label, short: axis.short, same: x === y,
        mine: mine ? mine.label : '', yours: yours ? yours.label : '' };
      if (x === y) same.push(row); else diff.push(row);
    });
    return { same: same, diff: diff, total: same.length + diff.length };
  }

  /* ---------------- 궤도 ---------------- */

  function orbitOf(meChart, meValues, youChart, youValues) {
    var rel = elemRelation(meChart.dayMasterElem, youChart.dayMasterElem);
    var cmp = compareValues(meValues, youValues);
    var type, reasons = [];

    var sameElem = rel.kind === '비화';
    if (sameElem || cmp.same.length >= 4) {
      type = '공명';
      if (sameElem) reasons.push('일간이 같은 ' + meChart.dayMasterElem + '의 결이에요 (' + meChart.dayMasterHanja + ' · ' + youChart.dayMasterHanja + ')');
      if (cmp.same.length >= 4) reasons.push('가치관 5개 중 ' + cmp.same.length + '개가 같은 방향이에요');
      if (!sameElem && cmp.same.length >= 3) reasons.push('오행은 ' + rel.kind + '이지만, 닮은 지점이 더 많아요');
    } else if (rel.kind === '상생') {
      type = '보완';
      reasons.push(rel.phrase + ' — 서로 다른 기운이 채워지는 방향이에요');
      reasons.push('가치관은 ' + cmp.same.length + '개가 겹치고 ' + cmp.diff.length + '개가 달라요');
    } else if (cmp.same.length >= 3) {
      type = '보완';
      reasons.push('가치관 5개 중 ' + cmp.same.length + '개가 같은 방향이에요');
      reasons.push('오행은 ' + rel.phrase + '이지만, 생활의 결이 가까워요');
    } else {
      type = '탐색';
      reasons.push(rel.phrase + ' — 서로의 기준이 부딪히는 지점이 있어요');
      reasons.push('가치관 차이가 ' + cmp.diff.length + '개라서, 알아갈 것이 많은 조합이에요');
    }
    return { type: type, relation: rel, compare: cmp, reasons: reasons };
  }

  /* ---------------- 1단계 조건 ---------------- */

  var AREA_GROUP = {
    '관악구': '서울 서남', '동작구': '서울 서남', '서초구': '서울 서남', '강남구': '서울 서남',
    '영등포구': '서울 서남', '마포구': '서울 서북', '성동구': '서울 동북', '송파구': '서울 동남',
    '강서구': '서울 서남', '노원구': '서울 동북', '성남시': '경기 남부', '수원시': '경기 남부',
    '안양시': '경기 남부', '인천 남동구': '인천'
  };
  var SEOUL = ['관악구', '동작구', '서초구', '강남구', '영등포구', '마포구', '성동구', '송파구', '강서구', '노원구'];
  var GYEONGGI = ['성남시', '수원시', '안양시'];
  var INCHEON = ['인천 남동구'];

  function areaDistance(a, b) {
    if (!a || !b) return 2;
    if (a === b) return 0;
    if (AREA_GROUP[a] && AREA_GROUP[a] === AREA_GROUP[b]) return 1;
    var inSeoul = function (x) { return SEOUL.indexOf(x) >= 0; };
    if (inSeoul(a) && inSeoul(b)) return 1;
    if ((inSeoul(a) && GYEONGGI.indexOf(b) >= 0) || (inSeoul(b) && GYEONGGI.indexOf(a) >= 0)) return 2;
    return 3;
  }
  var AREA_LABEL = ['같은 생활권', '가까운 생활권', '이동 가능한 거리', '조금 먼 거리'];

  var PURPOSE = ['천천히 알아가요', '진지한 연애', '결혼을 전제로'];
  function purposeFit(a, b) {
    var ia = PURPOSE.indexOf(a), ib = PURPOSE.indexOf(b);
    if (ia < 0 || ib < 0) return { ok: true, label: '확인 필요' };
    var gap = Math.abs(ia - ib);
    if (gap === 0) return { ok: true, label: '목적이 같아요' };
    if (gap === 1) return { ok: true, label: '방향이 이어지는 목적' };
    return { ok: false, label: '목적이 달라요' };
  }

  function mustCheck(meMusts, meValues, youMusts, youValues) {
    var out = { mine: [], theirs: [] };
    (meMusts || []).forEach(function (id) {
      var axis = axisOf(id);
      var a = optionOf(axis, meValues[id]), b = optionOf(axis, youValues[id]);
      if (!axis) return;
      out.mine.push({ axis: axis.label, ok: meValues[id] === youValues[id],
        mine: a ? a.label : '', yours: b ? b.label : '' });
    });
    (youMusts || []).forEach(function (id) {
      var axis = axisOf(id);
      var a = optionOf(axis, youValues[id]), b = optionOf(axis, meValues[id]);
      if (!axis) return;
      out.theirs.push({ axis: axis.label, ok: youValues[id] === meValues[id],
        mine: a ? a.label : '', yours: b ? b.label : '' });
    });
    return out;
  }

  function ageAt(year, now) { return (now || 2026) - year; }

  function conditions(me, you, now) {
    var meAge = ageAt(me.birth.y, now), youAge = ageAt(you.birth.y, now);
    var range = me.prefAge || { min: 27, max: 39 };
    var ageOk = youAge >= range.min && youAge <= range.max;
    var dist = areaDistance(me.area, you.area);
    var purpose = purposeFit(me.purpose, you.purpose);
    var musts = mustCheck(me.musts, me.values, you.musts, you.values);
    return {
      meAge: meAge, youAge: youAge, ageOk: ageOk, ageRange: range,
      dist: dist, areaLabel: AREA_LABEL[dist], areaOk: dist <= 1,
      purpose: purpose, musts: musts,
      pass: ageOk && dist <= 2 && purpose.ok
    };
  }

  global.MY_REL = {
    chartOf: chartOf,
    typeOf: typeOf,
    elemRelation: elemRelation,
    compareValues: compareValues,
    orbitOf: orbitOf,
    conditions: conditions,
    axisOf: axisOf,
    optionOf: optionOf,
    areaDistance: areaDistance,
    AREA_LABEL: AREA_LABEL,
    AREAS: Object.keys(AREA_GROUP),
    PURPOSE: PURPOSE,
    ELEM_KO: ELEM_KO,
    ELEM_HJ: ELEM_HJ
  };
})(typeof window !== 'undefined' ? window : globalThis);
