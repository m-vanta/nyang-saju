/* ==========================================================================
   묘연 개편 준비 안내 — 기기 저장소 정리 스크립트
   --------------------------------------------------------------------------
   원칙 (이 파일을 고칠 때도 지킨다)
   1) 묘연이 쓴 키만 지운다 — 이름이 정확히 'myoyeon.' 으로 시작하는 키.
      다른 서비스 키는 이름만 세고 값은 읽지 않으며, 절대 지우지 않는다.
   2) 저장소를 통째로 비우는 clear() 를 쓰지 않는다. 키 단위 removeItem 만
      쓴다. (같은 출처의 냥도사 데이터를 지우지 않기 위해서)
   3) 저장된 값은 화면·콘솔·네트워크 어디에도 남기지 않는다. 화면에는 개수만 쓴다.
   4) 동적 HTML 을 만들지 않는다. 화면 갱신은 textContent 로만 한다. (XSS 표면 0)
   5) URL 파라미터를 읽지 않는다. 보안·접근 제한을 URL 로 만들지 않는다.
   6) 네트워크 요청을 하지 않는다. (CSP default-src 'none')
   ========================================================================== */
(function () {
  'use strict';

  var NS = 'myoyeon.';        /* 묘연이 쓴 키의 접두사 */
  var NYANG = 'nyangsaJu.';   /* 냥도사 키 — 건드리지 않는다 */

  /* 값이 개인정보를 담고 있는지 '있음/없음'만 판정한다. 값 자체는 쓰지 않는다. */
  var FIELD = /"(?:contact|contacted|contacts|email|mail|phone|tel|mobile|hp|kakao|kakaoid|kakaotalk|birth|birthday|birthdate|birthinput|birthraw|birthymd)"\s*:/i;
  var PHONE = /(?:\+?82[-\s]?)?0?1[016789][-\s.]?\d{3,4}[-\s.]?\d{4}/;
  var EMAIL = /[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/;

  function looksSensitive(raw) {
    if (!raw) return false;
    return FIELD.test(raw) || PHONE.test(raw) || EMAIL.test(raw);
  }

  function area(kind) {
    try {
      var store = kind === 'session' ? window.sessionStorage : window.localStorage;
      return store || null;
    } catch (e) {
      return null;
    }
  }

  /* 키 이름만 모은다. 접근이 막혀 있으면 null. */
  function listKeys(store) {
    var out = [];
    try {
      var n = store.length;
      for (var i = 0; i < n; i++) {
        var k = store.key(i);
        if (typeof k === 'string' && k) out.push(k);
      }
      return out;
    } catch (e) {
      return null;
    }
  }

  function isMine(k) {
    return typeof k === 'string' && k.indexOf(NS) === 0 && k.length > NS.length;
  }

  function emptyResult(blocked) {
    return { blocked: !!blocked, before: 0, removed: 0, sensitive: 0, nyang: 0, remaining: 0, failed: 0 };
  }

  /* 한 저장소 정리 — 묘연 키만 지우고, 나머지는 세기만 한다. */
  function sweepOne(store) {
    var keys = listKeys(store);
    if (!keys) return emptyResult(true);

    var before = 0, removed = 0, sensitive = 0, nyang = 0, failed = 0;

    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k.indexOf(NYANG) === 0) { nyang += 1; continue; }
      if (!isMine(k)) continue;

      before += 1;

      var raw = '';
      try { raw = store.getItem(k) || ''; } catch (e) { raw = ''; }
      if (looksSensitive(raw)) sensitive += 1;

      try {
        store.removeItem(k);
        removed += 1;
      } catch (e) {
        failed += 1;
      }
    }

    var after = listKeys(store);
    var remaining = 0;
    if (after) {
      for (var j = 0; j < after.length; j++) {
        if (isMine(after[j])) remaining += 1;
      }
    }

    return {
      blocked: false,
      before: before,
      removed: removed,
      sensitive: sensitive,
      nyang: nyang,
      remaining: remaining,
      failed: failed
    };
  }

  function sweepAll() {
    var local = area('local');
    var session = area('session');

    var a = local ? sweepOne(local) : emptyResult(true);
    var b = session ? sweepOne(session) : emptyResult(false);

    return {
      blocked: a.blocked,
      before: a.before + b.before,
      removed: a.removed + b.removed,
      sensitive: a.sensitive + b.sensitive,
      nyang: a.nyang + b.nyang,
      remaining: a.remaining + b.remaining,
      failed: a.failed + b.failed
    };
  }

  /* ---------------- 화면 ---------------- */

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function paint(r) {
    if (r.blocked) {
      setText('state-text', '브라우저가 저장 공간 접근을 막고 있어 이 기기의 묘연 데이터를 확인하지 못했어요. 사이트 데이터 저장을 허용한 뒤 새로고침해 주세요.');
      setText('fact-before', '확인할 수 없음');
      setText('fact-after', '확인할 수 없음');
      setText('fact-nyang', '확인할 수 없음');
      return;
    }

    if (r.before === 0) {
      setText('state-text', '이 브라우저에는 남아 있던 묘연 데이터가 없었어요. 냥도사 데이터는 그대로입니다.');
    } else {
      var line = '묘연 임시 데이터 ' + r.before + '개 항목을 이 브라우저에서 지웠습니다.';
      if (r.sensitive > 0) {
        line += ' 그중 ' + r.sensitive + '개에는 연락처나 생년월일시가 들어 있었어요.';
      }
      setText('state-text', line);
    }

    setText(
      'fact-before',
      r.before + '개 항목' + (r.sensitive > 0 ? ' · 개인정보 포함 ' + r.sensitive + '개' : '')
    );
    setText(
      'fact-after',
      r.remaining === 0 ? '0개 — 남은 묘연 데이터가 없어요' : r.remaining + '개 — 다시 확인해 주세요'
    );
    setText(
      'fact-nyang',
      r.nyang === 0 ? '해당 없음 — 저장된 항목 0개' : r.nyang + '개 항목 · 그대로 보존'
    );
  }

  function markTone(alert) {
    var el = document.getElementById('sweep-result');
    if (!el) return;
    if (alert) el.setAttribute('data-tone', 'alert');
    else el.removeAttribute('data-tone');
  }

  function reportAgain(r) {
    var out = '';
    if (r.blocked) {
      out = '브라우저가 저장 공간 접근을 막고 있어 지울 수 없어요. 사이트 데이터 저장을 허용한 뒤 다시 시도해 주세요.';
    } else if (r.removed > 0) {
      out = '묘연 데이터 ' + r.removed + '개 항목을 더 지웠어요. 냥도사 데이터는 그대로입니다.';
    } else if (r.failed > 0) {
      out = '묘연 데이터 ' + r.failed + '개는 지우지 못했어요. 브라우저 설정을 확인해 주세요.';
    } else {
      out = '지금 이 기기에 남아 있는 묘연 데이터는 없어요.';
    }
    setText('sweep-result', out);
    markTone(r.blocked || r.failed > 0);
    setText(
      'fact-after',
      r.blocked ? '확인할 수 없음'
        : (r.remaining === 0 ? '0개 — 남은 묘연 데이터가 없어요' : r.remaining + '개 — 다시 확인해 주세요')
    );
  }

  function boot() {
    var first;
    try {
      first = sweepAll();
    } catch (e) {
      first = emptyResult(true);
    }
    paint(first);

    var btn = document.getElementById('sweep');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var r;
      try {
        r = sweepAll();
      } catch (e) {
        r = emptyResult(true);
      }
      reportAgain(r);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
