/* ==========================================================================
   app/core.js — 상태 · 저장 · 라우터 · 공통 UI (빈티지 모던 오리엔탈 에디션)
   --------------------------------------------------------------------------
   · 개인정보(이름·생년월일)는 localStorage 에만 둔다. URL·콘솔·전송 없음.
   · 화면은 해시 라우트(#/map, #/orbit/p01 …)로만 이동하고, 라우트에는
     사람 id·익명 코드만 들어간다.
   ========================================================================== */
(function (global) {
  'use strict';

  var STORE_KEY = 'myoyeon.v1';
  var REL = global.MY_REL;
  var PEOPLE = global.MY_PEOPLE;
  var TYPES = global.MY_TYPES;

  var DEFAULT_STATE = function () {
    return {
      v: 1,
      profile: null,
      values: {},
      musts: [],
      onboard: { step: 1, done: false },
      ui: { scenario: 'meet', person: null, depth: null, cardsOpen: {} },
      cards: {},
      link: { person: null, code: null, result: null },
      invites: {},
      apply: null
    };
  };

  var state = DEFAULT_STATE();

  function load() {
    try {
      var raw = global.localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.v === 1) {
        state = Object.assign(DEFAULT_STATE(), parsed);
        state.ui = Object.assign({ scenario: 'meet', person: null, depth: null, cardsOpen: {} }, parsed.ui || {});
        state.invites = parsed.invites || {};
        state.cards = parsed.cards || {};
        if (global.MY) global.MY.state = state;
      }
    } catch (e) { /* 저장소를 못 쓰는 환경이면 메모리 상태로만 동작한다 */ }
  }

  function save() {
    try { global.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* noop */ }
  }

  function resetAll() {
    state = DEFAULT_STATE();
    try { global.localStorage.removeItem(STORE_KEY); } catch (e) { /* noop */ }
  }

  function hasProfile() {
    return !!(state.profile && state.profile.birth && state.profile.birth.y);
  }

  /* ---------------- 계산 캐시 ---------------- */
  var cache = { me: null, meKey: '', charts: {} };

  function chartKey(b) { return [b.y, b.m, b.d, b.hourKnown === false ? 'x' : b.hourIdx, b.calendar || 'solar', b.isLeap ? 1 : 0].join('-'); }

  function me() {
    if (!hasProfile()) return null;
    var key = chartKey(state.profile.birth) + '|' + state.profile.name;
    if (cache.me && cache.meKey === key) return cache.me;
    var chart = REL.chartOf(state.profile.birth);
    var type = REL.typeOf(chart);
    cache.meKey = key;
    cache.me = { profile: state.profile, chart: chart, type: type };
    return cache.me;
  }

  function chartOfBirth(birth) {
    var key = chartKey(birth);
    if (!cache.charts[key]) cache.charts[key] = REL.chartOf(birth);
    return cache.charts[key];
  }

  function personById(id) {
    for (var i = 0; i < PEOPLE.length; i++) if (PEOPLE[i].id === id) return PEOPLE[i];
    return null;
  }

  function ageOf(year) { return 2026 - year; }

  /* 내 명식 기준으로 데모 인연의 궤도·조건을 계산해 돌려준다 */
  function viewOf(person) {
    var m = me();
    if (!m || !person) return null;
    var key = cache.meKey + '|' + state.ui.person + '|' + JSON.stringify(state.values) + '|' + JSON.stringify(state.musts) + '|' + (state.profile.prefAge ? state.profile.prefAge.min + '-' + state.profile.prefAge.max : '');
    if (person.__view && person.__viewKey === key) return person.__view;
    var chart = chartOfBirth(person.birth);
    var type = REL.typeOf(chart);
    var orbit = REL.orbitOf(m.chart, state.values, chart, person.values);
    var cond = REL.conditions({
      birth: m.profile.birth, area: m.profile.area, purpose: m.profile.purpose,
      prefAge: m.profile.prefAge, values: state.values, musts: state.musts
    }, person);
    var view = { person: person, chart: chart, type: type, orbit: orbit, cond: cond };
    person.__view = view;
    person.__viewKey = key;
    return view;
  }

  function allViews() {
    var out = [];
    PEOPLE.forEach(function (p) {
      var v = viewOf(p);
      if (v && v.cond.pass) out.push(v);
    });
    return out;
  }

  function visiblePeople() {
    var pref = state.profile && state.profile.prefer;
    var list = allViews();
    if (pref === '여성' || pref === '남성') {
      var filtered = list.filter(function (v) { return v.person.gender === pref; });
      if (filtered.length) return filtered;
    }
    return list;
  }

  /* ---------------- 라우터 ---------------- */
  function parseHash() {
    var h = (global.location.hash || '').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    var name = parts[0] || 'home';
    if (name === 'u') name = 'invite';
    return { name: name, id: parts[1] || null, raw: h };
  }

  var routes = {};
  function define(name, fn) { routes[name] = fn; }

  var ROUTE_META = {
    home: { bar: 'home', tab: null },
    onboard: { bar: 'sub', title: '나의 인연 지도 만들기', tab: null },
    map: { bar: 'sub', title: '나의 인연 지도', tab: 'map' },
    orbit: { bar: 'sub', title: '인연궤도', tab: 'orbit' },
    person: { bar: 'sub', title: '인연 상세', tab: 'orbit' },
    preview: { bar: 'sub', title: '우리의 연애 미리보기', tab: 'preview' },
    cards: { bar: 'sub', title: '인연 개봉', tab: 'cards' },
    link: { bar: 'sub', title: '두 사람 링크 궁합', tab: null },
    invite: { bar: 'sub', title: '초대받은 인연', tab: null },
    apply: { bar: 'sub', title: '소개팅 참여 신청', tab: null }
  };

  function go(route) {
    var target = '#/' + route.replace(/^#?\/?/, '');
    if (global.location.hash === target) render();
    else global.location.hash = target;
  }

  function render() {
    var r = parseHash();
    if (!routes[r.name]) { go('home'); return; }

    var needsProfile = ['map', 'orbit', 'person', 'preview', 'cards'].indexOf(r.name) >= 0;
    if (needsProfile && !hasProfile()) { go('onboard'); return; }

    var fn = routes[r.name];
    var view = document.getElementById('view');
    var result = fn(r) || '';
    view.innerHTML = result.html || result;
    view.setAttribute('data-route', r.name);
    drawTopbar(r);
    drawTabs(r);
    if (result.mount) result.mount(view);
    bindGo(view);
    global.scrollTo({ top: 0, behavior: 'auto' });
    var boot = document.getElementById('boot');
    if (boot) boot.classList.add('is-gone');
  }

  function bindGo(root) {
    root.querySelectorAll('[data-go]').forEach(function (el) {
      if (el.__go) return;
      el.__go = true;
      el.addEventListener('click', function (ev) {
        if (el.tagName === 'A' && el.getAttribute('href')) ev.preventDefault();
        go(el.getAttribute('data-go'));
      });
    });
  }

  function icon(name) {
    var p = {
      back: '<path d="M15 18l-6-6 6-6"/>',
      menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
      chev: '<path d="M9 6l6 6-6 6"/>',
      lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
      spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M17.7 6.3l-2.8 2.8M9.1 14.9l-2.8 2.8"/>',
      map: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9" ry="4.5" transform="rotate(-30 12 12)"/><circle cx="4.6" cy="8.2" r="1.3"/>',
      orbit: '<circle cx="12" cy="12" r="2.4"/><circle cx="12" cy="12" r="8.4"/><circle cx="18.6" cy="6.4" r="1.6"/>',
      play: '<path d="M8 5.5v13l11-6.5z"/>',
      cards: '<rect x="3.5" y="6" width="10" height="14" rx="2"/><path d="M8 3.5h9a2 2 0 012 2v11"/>',
      link: '<path d="M10 14a4 4 0 005.7 0l2.3-2.3a4 4 0 10-5.7-5.7L11 7.3"/><path d="M14 10a4 4 0 00-5.7 0l-2.3 2.3a4 4 0 105.7 5.7L13 16.7"/>',
      check: '<path d="M4 12.5l5 5L20 6.5"/>',
      close: '<path d="M6 6l12 12M18 6L6 18"/>',
      down: '<path d="M6 9l6 6 6-6"/>',
      heart: '<path d="M12 20s-7-4.6-7-9.4A4 4 0 0112 7a4 4 0 017 3.6C19 15.4 12 20 12 20z"/>'
    }[name] || '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  function menuMark() {
    return '<i><b></b><b></b><b></b></i>';
  }

  function drawTopbar(r) {
    var bar = document.getElementById('topbar');
    var meta = ROUTE_META[r.name] || ROUTE_META.home;
    bar.setAttribute('data-mode', meta.bar);
    if (meta.bar === 'home') {
      bar.innerHTML = '<a class="brand" href="#/home"><span class="brand-h">妙緣</span><span class="brand-en">Myoyeon</span></a>' +
        '<button class="menu-btn" data-menu aria-label="목록">목록' + menuMark() + '</button>';
    } else {
      var backTarget = r.name === 'person' ? 'orbit' : (r.name === 'preview' || r.name === 'cards') && r.id ? 'person/' + r.id : 'map';
      if (r.name === 'onboard') backTarget = 'home';
      if (r.name === 'link' || r.name === 'apply') backTarget = hasProfile() ? 'orbit' : 'home';
      if (r.name === 'invite') backTarget = 'home';
      bar.innerHTML = '<button class="iconbtn" data-back aria-label="뒤로">' + icon('back') + '</button>' +
        '<span class="topbar-title">' + (meta.title || '') + '</span>' +
        '<button class="menu-btn" data-menu aria-label="목록">목록' + menuMark() + '</button>';
      bar.querySelector('[data-back]').addEventListener('click', function () {
        if (global.history.length > 1) global.history.back();
        else go(backTarget);
      });
    }
    bar.querySelector('[data-menu]').addEventListener('click', function () { openMenu(); });
  }

  function drawTabs(r) {
    var bar = document.getElementById('tabbar');
    var meta = ROUTE_META[r.name] || {};
    if (!meta.tab) { bar.hidden = true; return; }
    bar.hidden = false;
    var items = [
      { tab: 'map', no: '01', label: '인연 지도', route: 'map' },
      { tab: 'orbit', no: '02', label: '인연궤도', route: 'orbit' },
      { tab: 'preview', no: '03', label: '연애 미리보기', route: state.ui.person ? 'preview/' + state.ui.person : 'orbit' },
      { tab: 'cards', no: '04', label: '인연 개봉', route: state.ui.person ? 'cards/' + state.ui.person : 'orbit' }
    ];
    bar.innerHTML = items.map(function (it) {
      return '<a href="#/' + it.route + '" data-go="' + it.route + '" data-no="' + it.no + '" class="' + (it.tab === meta.tab ? 'is-on' : '') + '">' +
        '<span>' + it.label + '</span></a>';
    }).join('');
    bindGo(bar);
  }

  /* ---------------- 공통 UI ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function josa(word, a, b) {
    var c = String(word).charCodeAt(String(word).length - 1);
    if (c < 0xAC00 || c > 0xD7A3) return word + a;
    return word + (((c - 0xAC00) % 28 !== 0) ? a : b);
  }

  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }

  function closeModal() {
    var root = document.getElementById('modal-root');
    root.classList.remove('is-on');
    root.innerHTML = '';
    document.body.classList.remove('is-locked');
  }

  function modal(inner, opts) {
    opts = opts || {};
    var root = document.getElementById('modal-root');
    root.innerHTML = '<div class="scrim" data-scrim></div>' +
      '<div class="sheet" role="dialog" aria-modal="true">' +
      '<div class="sheet-rule"></div>' +
      '<button class="iconbtn sheet-close" data-close aria-label="닫기">' + icon('close') + '</button>' +
      inner + '</div>';
    root.classList.add('is-on');
    document.body.classList.add('is-locked');
    root.querySelector('[data-scrim]').addEventListener('click', closeModal);
    root.querySelector('[data-close]').addEventListener('click', closeModal);
    if (opts.mount) opts.mount(root);
  }

  function menuRow(no, title, sub, route) {
    return '<button class="index-row" data-menu-go="' + route + '" style="width:100%;border-left:0;border-right:0;border-top:0">' +
      '<span class="index-no">' + no + '</span>' +
      '<span><span class="index-t">' + title + '</span><span class="index-d">' + sub + '</span></span>' +
      '</button>';
  }

  function openMenu() {
    modal(
      '<p class="kicker">Contents</p>' +
      '<h3 class="h2 mt-8">묘연 妙緣</h3>' +
      '<p class="cap mt-8">사주와 가치관 기반 관계 탐색 · 1차 MVP</p>' +
      '<div class="index mt-20">' +
      menuRow('01', '나의 인연 지도', '내 팔자 고양이와 관계의 욕구', 'map') +
      menuRow('02', '인연궤도', '공명 · 보완 · 탐색 궤도의 인연', 'orbit') +
      menuRow('03', '두 사람 링크 궁합', '짝사랑 · 지인과의 인연 궁합', 'link') +
      menuRow('04', '소개팅 참여 신청', '수도권 중심 실제 인연 신청', 'apply') +
      '</div>' +
      '<div class="btn-row"><button class="textlink" data-reset>내 정보 지우기</button></div>' +
      '<p class="cap mt-20">입력한 이름·생년월일은 이 기기(브라우저 저장소)에만 저장됩니다. 서버로 보내지 않아요. 실제 결제·매칭도 아직 연결되어 있지 않은 프로토타입입니다.</p>',
      {
        mount: function (root) {
          root.querySelectorAll('[data-menu-go]').forEach(function (b) {
            b.addEventListener('click', function () { closeModal(); go(b.getAttribute('data-menu-go')); });
          });
          root.querySelector('[data-reset]').addEventListener('click', function () {
            modal('<p class="kicker">Reset</p><h3 class="h2 mt-8">내 정보를 지울까요?</h3>' +
              '<p class="body mt-14">이 기기에 저장된 이름·생년월일·설문 응답·카드 답변이 모두 사라집니다. 되돌릴 수 없어요.</p>' +
              '<div class="btn-row"><button class="btn" data-yes>모두 지우기</button><button class="btn btn--line" data-no>취소</button></div>',
              {
                mount: function (r2) {
                  r2.querySelector('[data-no]').addEventListener('click', function () { closeModal(); });
                  r2.querySelector('[data-yes]').addEventListener('click', function () {
                    resetAll(); closeModal(); toast('저장된 정보를 지웠어요'); go('home');
                  });
                }
              });
          });
        }
      }
    );
  }

  /* ---------------- 화면 조각 ---------------- */
  function face(type, size) {
    return '<span class="face ' + (size || '') + '"><img src="assets/faces/white/' + type.face + '" alt="" loading="lazy" /></span>';
  }
  function kindChip(kind) {
    var cls = kind === '공명' ? 'tag--seal' : kind === '보완' ? 'tag--teal' : 'tag--brass';
    return '<span class="tag ' + cls + '">' + kind + ' 궤도</span>';
  }
  /* 태극 감응도·오행 5원·일월오봉도 같은 시그니처 그래픽 (app/taeguk.js) */
  function tg() { return global.MY_TAEGUK; }
  /* 섹션 머리 — 번호 · 제목 · 근거 배지 */
  function secHead(no, title, basis) {
    return '<div class="sec-head"><span class="sec-no"><span>' + no + '</span>' + title + '</span>' +
      (basis ? '<span class="basis">' + basis + '</span>' : '') + '</div>';
  }
  /* 세로 인주 바 라벨 */
  function vbar(title, basis) {
    return '<div class="vbar"><i></i><h3 class="vbar-t">' + title + '</h3>' +
      (basis ? '<span class="basis">' + basis + '</span>' : '') + '</div>';
  }
  /* 나 × 상대 — 아치 초상 비교 */
  function split(me, you) {
    return '<div class="split">' +
      '<div class="port"><div class="port-frame"><img src="assets/faces/white/' + me.type.face + '" alt="" /></div>' +
      '<span class="port-name">' + esc(me.name) + '</span><span class="port-sub">' + esc(me.type.short) + ' · ' + esc(me.type.elem) + '</span></div>' +
      '<span class="split-x">×</span>' +
      '<div class="port"><div class="port-frame"><img src="assets/faces/white/' + you.type.face + '" alt="" /></div>' +
      '<span class="port-name">' + esc(you.name) + '</span><span class="port-sub">' + esc(you.type.short) + ' · ' + esc(you.type.elem) + '</span></div>' +
      '</div>';
  }
  function elemChips(chart) {
    return '<div class="tags">' + ['목', '화', '토', '금', '수'].map(function (e) {
      var n = chart.counts[e];
      var on = n > 0;
      return '<span class="tag' + (on ? '' : ' tag--brass') + '">' + e + ' ' + n + '</span>';
    }).join('') + '</div>';
  }
  function pillarLine(chart) {
    var p = chart.pillars;
    var arr = [p.year, p.month, p.day];
    if (p.hour) arr.push(p.hour);
    return arr.map(function (x) { return x.hanja; }).join(' ');
  }
  function stamp(big) {
    return '<span class="stamp ' + (big || '') + '" aria-hidden="true">妙<br/>緣</span>';
  }
  function basisTag(t) { return '<span class="basis">' + esc(t) + '</span>'; }

  global.MY = {
    state: state,
    get: function () { return state; },
    set: function (fn) { fn(state); save(); },
    load: load,
    save: save,
    resetAll: resetAll,
    hasProfile: hasProfile,
    me: me,
    chartOfBirth: chartOfBirth,
    personById: personById,
    viewOf: viewOf,
    allViews: allViews,
    visiblePeople: visiblePeople,
    ageOf: ageOf,
    define: define,
    go: go,
    render: render,
    parseHash: parseHash,
    icon: icon,
    esc: esc,
    josa: josa,
    toast: toast,
    modal: modal,
    closeModal: closeModal,
    openMenu: openMenu,
    face: face,
    kindChip: kindChip,
    teg: tg,
    secHead: secHead,
    vbar: vbar,
    split: split,
    elemChips: elemChips,
    pillarLine: pillarLine,
    stamp: stamp,
    basisTag: basisTag,
    seed: function () { return Math.random().toString(36).slice(2, 8); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
