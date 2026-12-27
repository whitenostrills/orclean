/* ==========================================================================
   오알클린 — 정기방역 맞춤 진단 · 예상 견적 툴 (오리지널)
   diagnosis.html 전용 스크립트. app.js 다음에 로드됩니다.
   ========================================================================== */

/* --------------------------------------------------------------------------
   [요금 설정 · 단일 관리 지점]
   // TODO: Paul an님 최종 확정 단가로 언제든 수정 가능 — 현재 확정 기준 반영 (2026-12-27)
   · 단위: 원(KRW) / 40평 이하 · 월 1회 정기 기준 / 거리별 추가금 없음(수도권 표준가)
   · 해충 방역만: 월 80,000원~  /  소독만: 월 80,000원~  /  방역 + 소독 통합: 월 100,000원~
   · 개체수·발생 강도: 예방·가끔 1~2마리 = 기본 / 주 1~2회 반복 = +20,000~40,000원 /
     거의 매일·유충 의심 = 사진·영상 확인 후 별도 산정
   · 면적: 40평 이하 = 기본 / 40평 초과 = 면적에 따라 소폭 상향 · 맞춤 안내
   · 특수해충(빈대·옴)과 1회성 방제 = 사진·영상 확인 후 별도 산정
   -------------------------------------------------------------------------- */
var DIAGNOSIS_CONFIG = {
  currency: '원',

  /* 1) 서비스 유형별 기본가 (40평 이하 · 월 1회 정기 기준) — price: null 이면 별도 산정 */
  services: {
    both:      { label: '방역 + 소독 통합', badge: '추천', price: 100000, note: '+20,000원이면 해충 방역과 소독을 함께' },
    pest:      { label: '해충 방역만', price: 80000, note: '바퀴·개미·날파리·모기·거미 등 해충 방역' },
    disinfect: { label: '소독만', price: 80000, note: '정기소독·표면 소독 중심' },
    oneoff:    { label: '1회성 방제 (비정기)', price: null, note: '사진·영상 확인 후 별도 산정' }
  },

  /* 2) 면적 — 40평 이하 기본, 40평 초과는 면적에 따라 소폭 상향 (숫자 고정 없음) */
  area: {
    under40: { label: '40평 이하 (기본)', note: '기본 기준 · 추가 없음' },
    over40:  { label: '40평 초과', note: '면적에 따라 소폭 상향 · 맞춤 안내' }
  },

  /* 3) 개체수 · 발생 강도 (평수보다 이 기준이 견적을 가릅니다) */
  intensity: {
    low:  { label: '예방 / 가끔 1~2마리', addMin: 0, addMax: 0, note: '기본' },
    mid:  { label: '주 1~2회 반복', addMin: 20000, addMax: 40000, note: '난이도 상향' },
    high: { label: '거의 매일·유충 의심', addMin: null, addMax: null, note: '사진·영상 확인 후 별도 산정' }
  },

  /* 4) 같은 건물·인근 동선 다수 호실 묶음 — 숫자 차감 없이 '별도 우대 상담' */
  bundle: { label: '같은 건물·인근 동선 다수 호실 묶음', note: '별도 우대 상담' },

  /* 5) 특수해충 — 숫자 범위 없이 별도 산정 (빈대·옴) */
  specialPests: ['bedbug'],
  specialRangeText: '사진·영상 확인 후 별도 산정',
  specialNote: '빈대·옴은 평수가 아니라 번식 범위와 개체 밀도, 사진·영상으로 견적을 정합니다. 흔적이 확인된 범위를 기준으로 별도 안내드립니다.',

  /* 6) 표시 문구 */
  disclaimer: '※ 예상 참고가 · 사진·증상 확인 후 최종 확정',
  regionNote: '거리별 추가금 없이 수도권 표준가로 안내합니다'
};

(function () {
  'use strict';
  var C = DIAGNOSIS_CONFIG;
  var doc = document;
  var diag = doc.getElementById('diag');
  if (!diag) return;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function svg(name) { return window.__orcleanIcon ? window.__orcleanIcon(name) : ''; }
  function num(n) { return Number(n).toLocaleString('ko-KR'); }
  function won(n) { return num(n) + '원'; }

  var state = { space: '', problems: [], service: '', areaBand: '', intensity: '', bundle: false, urgency: '', area: '' };
  var step = 1;
  var totalSteps = 3;
  var stepItems = [].slice.call(diag.querySelectorAll('.diag-steps li'));
  var barFill = diag.querySelector('.diag-bar-fill');
  var formWrap = doc.getElementById('diag-form-wrap');
  var resultEl = doc.getElementById('diag-result');
  var panes = [].slice.call(diag.querySelectorAll('.step-pane'));
  var nextBtns = [].slice.call(diag.querySelectorAll('.diag-next'));
  var backBtns = [].slice.call(diag.querySelectorAll('.diag-back'));

  var SPACE = {
    cafe: { label: '음식점·카페', sector: '음식점·카페', cycle: '월 1회', why: '음식물과 물이 있는 주방은 해충이 가장 먼저 보이는 공간입니다. 배수구·트렌치와 조리대 틈새, 홀 테이블 하부까지 함께 봅니다.' },
    office: { label: '사무실·학원', sector: '사무실·오피스', cycle: '월 1회', why: '여러 사람이 함께 쓰는 공용부·회의실·탕비실과 손이 닿는 면을 중심으로 관리합니다.' },
    building: { label: '빌딩·상가', sector: '빌딩·물류·공장', cycle: '월 1회', why: '층별 동선과 공용부, 입점 매장의 특성을 함께 보고 방문 시간을 조율합니다.' },
    warehouse: { label: '공장·창고', sector: '빌딩·물류·공장', cycle: '월 1회', why: '입출고가 잦은 구역과 적재 구역의 틈새, 외부 유입구를 중심으로 관리합니다.' },
    home: { label: '원룸·아파트', sector: '원룸·공동주택', cycle: '2~3개월 · 분기', why: '현관문 하단·창틀 틈새·배수구 트랩 등 외부에서 들어오는 길목을 먼저 점검합니다.' },
    clinic: { label: '병원·약국', sector: '학원·병원', cycle: '월 1회 ~ 격주', why: '환자와 방문객이 머무는 대기실·치료실·접촉면을 약제와 환기 시간을 신중히 정해 관리합니다.' },
    other: { label: '기타 공간', sector: '기타', cycle: '상담 후 결정', why: '공간의 용도와 운영 시간을 확인한 뒤 맞는 주기와 방법을 함께 정합니다.' }
  };
  var PROBLEMS = {
    regular: { label: '정기소독·정기방역', pest: false },
    cockroach: { label: '바퀴벌레', pest: true },
    ant: { label: '개미', pest: true },
    fly: { label: '날파리·초파리', pest: true },
    mosquito: { label: '모기', pest: true },
    spider: { label: '거미', pest: true },
    bedbug: { label: '빈대·옴 (특수해충)', pest: true, special: true },
    odor: { label: '악취·위생 관리', pest: true },
    unknown: { label: '해충 종류를 모름', pest: true },
    other: { label: '기타 상담', pest: false }
  };
  var URGENCY = {
    asap: { label: '가능한 빨리', note: '접수 후 바로 연락드립니다' },
    week: { label: '1주일 이내', note: '이번 주 안에 방문 일정을 잡습니다' },
    twoweek: { label: '2주일 이내', note: '원하시는 날짜에 맞춰 방문합니다' },
    flex: { label: '일정 여유', note: '편한 날짜를 함께 정합니다' }
  };
  var SECTOR_VALUES = ['음식점·카페', '사무실·오피스', '학원·병원', '유치원·어린이집', '원룸·공동주택', '빌딩·물류·공장', '기타'];
  var CYCLE_VALUES = ['상담 후 결정', '월 1회', '월 1회 ~ 격주', '월 2회 · 격주', '2~3개월 · 분기', '초기 집중·1회', '기타'];

  /* ---------------------------------------------- 설정값을 화면 문구에 반영 */
  function servicePriceText(key) {
    var s = C.services[key];
    if (!s) return '';
    return s.price ? '월 ' + won(s.price) + '~' : (s.note || C.specialRangeText);
  }
  function paintConfigText() {
    [].slice.call(doc.querySelectorAll('[data-service-note]')).forEach(function (el) {
      el.textContent = servicePriceText(el.getAttribute('data-service-note'));
    });
    [].slice.call(doc.querySelectorAll('[data-intensity-note]')).forEach(function (el) {
      var k = el.getAttribute('data-intensity-note');
      var it = C.intensity[k];
      if (it) el.textContent = it.addMin ? '+ ' + num(it.addMin) + '~' + num(it.addMax) + '원 참고' : it.note;
    });
    [].slice.call(doc.querySelectorAll('[data-area-note]')).forEach(function (el) {
      var k = el.getAttribute('data-area-note');
      var a = C.area[k];
      if (a) el.textContent = a.note;
    });
    [].slice.call(doc.querySelectorAll('[data-bundle-note]')).forEach(function (el) { el.textContent = C.bundle.note; });
    [].slice.call(doc.querySelectorAll('[data-disclaimer]')).forEach(function (el) { el.textContent = C.disclaimer; });
  }
  paintConfigText();

  /* ------------------------------------------------------------- 상태 수집 */
  function collect() {
    var sp = diag.querySelector('input[name="diag-space"]:checked');
    state.space = sp ? sp.value : '';
    state.problems = [].slice.call(diag.querySelectorAll('input[name="diag-problem"]:checked')).map(function (c) { return c.value; });
    var sv = diag.querySelector('input[name="diag-service"]:checked');
    state.service = sv ? sv.value : '';
    var ar = diag.querySelector('input[name="diag-areaband"]:checked');
    state.areaBand = ar ? ar.value : '';
    var it = diag.querySelector('input[name="diag-intensity"]:checked');
    state.intensity = it ? it.value : '';
    var bd = doc.getElementById('diag-bundle');
    state.bundle = !!(bd && bd.checked);
    var ur = diag.querySelector('input[name="diag-urgency"]:checked');
    state.urgency = ur ? ur.value : '';
    var ai = doc.getElementById('diag-area');
    state.area = ai ? ai.value.trim() : '';
  }
  function valid(n) {
    collect();
    if (n === 1) return !!state.space;
    if (n === 2) return state.problems.length > 0;
    if (n === 3) return !!state.service && !!state.areaBand && !!state.intensity && !!state.urgency;
    return true;
  }
  function refresh() {
    nextBtns.forEach(function (b) { b.disabled = !valid(parseInt(b.getAttribute('data-step'), 10)); });
  }
  function show(n) {
    step = n;
    panes.forEach(function (p) { p.classList.toggle('is-active', parseInt(p.getAttribute('data-step'), 10) === n); });
    stepItems.forEach(function (li, i) {
      var idx = i + 1;
      li.classList.toggle('is-active', idx === n);
      li.classList.toggle('is-done', idx < n);
    });
    if (barFill) barFill.style.width = Math.round((n / totalSteps) * 100) + '%';
    refresh();
    var active = panes[n - 1];
    if (active) {
      var focusable = active.querySelector('input, select, button, textarea');
      if (focusable && !reduceMotion) { try { focusable.focus({ preventScroll: true }); } catch (e) {} }
    }
    var top = diag.getBoundingClientRect().top + window.scrollY - 96;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  nextBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var n = parseInt(b.getAttribute('data-step'), 10);
      if (!valid(n)) return;
      if (n < totalSteps) show(n + 1);
      else showResult();
    });
  });
  backBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var n = parseInt(b.getAttribute('data-step'), 10);
      if (n > 1) show(n - 1);
      else if (n === 1 && resultEl && resultEl.classList.contains('is-on')) {
        resultEl.classList.remove('is-on');
        formWrap.hidden = false;
        show(1);
      }
    });
  });
  diag.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.name === 'diag-problem') {
      if (t.value === 'unknown' && t.checked) {
        [].slice.call(diag.querySelectorAll('input[name="diag-problem"]')).forEach(function (c) { if (c !== t) c.checked = false; });
      } else if (t.value !== 'unknown' && t.checked) {
        var u = diag.querySelector('input[name="diag-problem"][value="unknown"]');
        if (u) u.checked = false;
      }
    }
    refresh();
  });
  var areaInput = doc.getElementById('diag-area');
  if (areaInput) areaInput.addEventListener('input', function () { state.area = areaInput.value.trim(); });

  /* ------------------------------------------------------------- 견적 계산 */
  function isSpecialPest() {
    return state.problems.some(function (k) { return (C.specialPests || []).indexOf(k) !== -1; });
  }
  /* 견적: 예방(기본) 또는 반복(상향)만 숫자로 표시. 그 외는 별도 산정. */
  function calcQuote() {
    var s = C.services[state.service];
    var a = C.area[state.areaBand];
    var it = C.intensity[state.intensity];
    if (!s || !a || !it) return null;
    var special = isSpecialPest();
    var separate = special || state.service === 'oneoff' || it.addMin === null;
    if (separate) return { separate: true, s: s, a: a, it: it, special: special };
    var min = s.price + it.addMin;
    var max = s.price + it.addMax;
    return { separate: false, min: min, max: max, s: s, a: a, it: it, special: special };
  }
  function breakdownHtml(q) {
    var rows = '';
    rows += '<div class="quote-row"><span>서비스 · 기본가 <small>40평 이하 · 월 1회 정기</small></span><b>' + q.s.label + (q.s.price ? ' · 월 ' + won(q.s.price) + '~' : '') + '</b></div>';
    rows += '<div class="quote-row"><span>면적 <small>' + q.a.label + '</small></span><b>' + q.a.note + '</b></div>';
    rows += '<div class="quote-row"><span>개체수 · 발생 강도 <small>' + q.it.label + '</small></span><b>' + (q.it.addMin ? '+ ' + num(q.it.addMin) + '~' + num(q.it.addMax) + '원 참고' : q.it.note) + '</b></div>';
    if (q.special) rows += '<div class="quote-row quote-row--special"><span>빈대·옴 (특수해충)</span><b>' + C.specialRangeText + '</b></div>';
    if (state.bundle) rows += '<div class="quote-row quote-row--minus"><span>' + C.bundle.label + '</span><b>' + C.bundle.note + '</b></div>';
    rows += '<div class="quote-row"><span>거리별 추가금</span><b>없음 · 수도권 표준가</b></div>';
    return rows;
  }

  function buildResult() {
    collect();
    var sp = SPACE[state.space] || SPACE.other;
    var probs = state.problems.map(function (k) { return PROBLEMS[k] ? PROBLEMS[k].label : k; });
    var hasPest = state.problems.some(function (k) { return PROBLEMS[k] && PROBLEMS[k].pest; });
    var q = calcQuote();

    // 상담 유형 · 주기 매핑
    var typeKey = state.service === 'pest' || state.service === 'oneoff' ? '해충방제 상담' : '정기소독·정기방역 상담';
    var recCycle;
    if (state.service === 'oneoff') recCycle = '초기 집중·1회';
    else if (state.intensity === 'high' && state.service !== 'disinfect') recCycle = '월 2회 · 격주';
    else recCycle = (sp.cycle === '2~3개월 · 분기' && state.service === 'disinfect') ? '2~3개월 · 분기' : '월 1회';
    var cycleValue = CYCLE_VALUES.indexOf(recCycle) !== -1 ? recCycle : '월 1회';

    var recommendTitle = q.separate
      ? (q.special ? '빈대·옴 특수해충 정밀 관리' : state.service === 'oneoff' ? '1회성 집중 방제' : '집중 방제 (사진·영상 확인 후 설계)')
      : state.service === 'both' ? '방역 + 소독 통합 정기관리'
      : state.service === 'pest' ? '해충 방역 정기관리'
      : '정기소독 정기관리';

    var serviceDesc;
    if (q.special) {
      serviceDesc = '빈대·옴은 번식 범위와 개체 밀도가 핵심이라 사진·영상으로 흔적을 먼저 확인합니다. 침대 매트리스 이음새·침대 프레임·협탁·벽지 틈새를 중심으로 고온 스팀과 잔류 약제를 구분해 처리하고, 1~2주 간격으로 재확인합니다.';
    } else if (state.service === 'both') {
      serviceDesc = '정기 방문에서 해충 취약 구역 방제와 공간 전체 소독·점검을 함께 진행합니다. 매 회차 다른 계열의 약제로 교체하고, 방문 기록과 다음 확인 사항을 문자로 정리해 드립니다.';
    } else if (state.service === 'pest') {
      serviceDesc = '발생 장소와 흔적을 먼저 확인하고, 서식지 처리 후 15일 추적·2차 약제 교체까지 이어 가는 해충 방역입니다. 정기소독(통합)으로 바꾸면 +20,000원으로 함께 관리할 수 있습니다.';
    } else if (state.service === 'disinfect') {
      serviceDesc = '업종과 면적에 맞춘 주기로 같은 담당자가 직접 방문해 소독·점검·약제 로테이션·방문 기록을 관리합니다. 해충이 걱정되면 통합(방역+소독)으로 바꾸면 +20,000원으로 함께 관리할 수 있습니다.';
    } else {
      serviceDesc = '한 번의 집중 방제가 필요한 경우 사진·영상으로 발생 범위를 확인한 뒤 범위와 비용을 안내드립니다. 정기방역이 목적이라면 통합 정기관리(월 1회)를 우선 추천합니다.';
    }

    var urgency = URGENCY[state.urgency] || URGENCY.flex;

    // 예상 견적 카드
    var quoteCard;
    if (q.separate) {
      quoteCard = '<div class="result-card result-card--naver result-card--special">' +
        '<h4>예상 참고가</h4>' +
        '<strong class="price-special">' + C.specialRangeText + '</strong>' +
        '<p>' + (q.special ? C.specialNote : (state.service === 'oneoff' ? '1회성 방제는 정기 기준 기본가와 별도로 사진·영상으로 발생 범위를 확인해 안내합니다.' : '거의 매일 다수 발견·유충 의심 상태는 사진·영상으로 발생 범위를 확인한 뒤 별도로 산정합니다.')) + '</p>' +
        '<p class="price-ref">예방·가끔 1~2마리 기준 참고가 — 방역+소독 통합 월 ' + won(C.services.both.price) + '~ · 해충 방역만/소독만 월 ' + won(C.services.pest.price) + '~</p>' +
        '<p class="price-disclaimer">' + C.disclaimer + '</p>' +
        '</div>';
    } else {
      var priceText = (q.min === q.max) ? '월 ' + won(q.min) + '~' : '월 ' + won(q.min) + ' ~ ' + won(q.max);
      quoteCard = '<div class="result-card result-card--naver">' +
        '<h4>예상 참고가 <small style="font-weight:500;letter-spacing:0">40평 이하 · 월 1회 정기 기준</small></h4>' +
        '<strong class="price-main">' + priceText + '</strong>' +
        '<p>' + q.s.label + ' · ' + q.it.label + (state.areaBand === 'over40' ? ' · ' + C.area.over40.note : '') + '</p>' +
        (state.service === 'both'
          ? '<p class="price-saving">해충 방역만·소독만(월 ' + won(C.services.pest.price) + '~) 대비 <b>+20,000원</b>으로 해충 방역과 소독을 함께 관리합니다.</p>'
          : '<p class="price-saving">방역+소독 통합은 <b>월 ' + won(C.services.both.price) + '~</b> · 방역만·소독만은 <b>월 ' + won(C.services.pest.price) + '~</b></p>') +
        '<p class="price-disclaimer">' + C.disclaimer + '</p>' +
        '</div>';
    }

    var chips = '<li><small>공간</small>' + sp.label + '</li>' +
      state.problems.map(function (k) { return '<li><small>문제</small>' + (PROBLEMS[k] ? PROBLEMS[k].label : k) + '</li>'; }).join('') +
      '<li><small>서비스</small>' + q.s.label + '</li>' +
      '<li><small>면적</small>' + q.a.label + '</li>' +
      '<li><small>발생 강도</small>' + q.it.label + '</li>' +
      (state.bundle ? '<li><small>우대</small>다수 호실 묶음 상담</li>' : '') +
      '<li><small>시급성</small>' + urgency.label + '</li>';

    var resHtml = '' +
      '<div class="result-banner"><span class="result-badge">' + svg('check') + '</span><span><small>정기방역 맞춤 진단 결과</small><strong>' + sp.label + ' · ' + recommendTitle + '</strong></span></div>' +
      '<ul class="result-summary">' + chips + '</ul>' +
      '<div class="result-grid">' +
        quoteCard +
        '<div class="result-card"><h4>추천 관리 · 주기</h4><strong class="rec-cycle">' + recCycle + '</strong><p>' + sp.why + '</p><p style="margin-top:8px;font-size:12.5px;color:var(--muted)">' + C.regionNote + '</p></div>' +
      '</div>' +
      '<div class="result-card" style="margin-bottom:12px"><h4>예상 참고가 산정 내역</h4><div class="quote-breakdown">' + breakdownHtml(q) + '</div></div>' +
      '<div class="result-card" style="margin-bottom:12px"><h4>제안 드리는 관리</h4><p><b>' + recommendTitle + '</b> — ' + serviceDesc + '</p></div>' +
      '<div class="result-card" style="margin-bottom:18px"><h4>견적 기준</h4><p>견적은 <b>평수만으로 정하지 않습니다</b>. <b>개체수·발생 강도, 발생 위치, 보내주신 사진·영상</b>을 먼저 보고 산정합니다(빈대·옴은 번식 범위와 개체 밀도 기준). 40평 이하 월 1회 정기 기준의 참고가이며, 40평 초과는 면적에 따라 소폭 상향해 맞춤 안내합니다. 거리별 추가금은 없습니다. ' + C.bundle.label + ' 시 ' + C.bundle.note + '합니다.</p></div>' +
      '<ol class="result-steps">' +
        '<li><b>1</b><span><b>사진·견적 상담 신청</b> — 아래 버튼을 누르면 오늘 고른 조건과 예상 참고가가 상담 신청서에 그대로 채워집니다. 연락처만 넣어 주세요.</span></li>' +
        '<li><b>2</b><span><b>방문 전 연락</b> — ' + urgency.note + '. 06:00–22:00 사이 담당 파트너가 직접 연락드립니다.</span></li>' +
        '<li><b>3</b><span><b>사진·증상 확인 후 최종 확정</b> — 보내주신 사진과 개체수·발생 강도, 발생 위치로 먼저 확인하고, 일정과 최종 비용을 안내한 뒤 방문합니다.</span></li>' +
      '</ol>' +
      '<div class="result-actions">' +
        '<a class="btn btn-naver btn-lg" id="diag-to-contact" href="contact.html">이 조건으로 사진·견적 상담하기 <span class="arr" aria-hidden="true">→</span></a>' +
        '<a class="diag-btn-ghost" href="tel:050713394529">전화 0507-1339-4529</a>' +
        '<button type="button" class="diag-btn-ghost" id="diag-restart">다시 진단하기</button>' +
      '</div>' +
      '<p class="result-note">접수만으로 비용이 발생하지 않습니다. 위 금액은 예상 참고가이며, 정확한 주기와 비용은 사진·증상 확인 후 확정됩니다.</p>';

    resultEl.innerHTML = resHtml;

    // 상담 신청서로 넘길 값
    var quoteMemo = q.separate
      ? '예상 참고가: ' + C.specialRangeText + (q.special ? ' (빈대·옴 특수해충)' : state.service === 'oneoff' ? ' (1회성 방제)' : ' (개체수 다수·유충 의심)')
      : '예상 참고가: ' + (q.min === q.max ? '월 ' + won(q.min) + '~' : '월 ' + won(q.min) + '~' + won(q.max)) + ' (' + C.disclaimer + ')';
    var sectorValue = SECTOR_VALUES.indexOf(sp.sector) !== -1 ? sp.sector : '기타';
    var memo = '정기방역 맞춤 진단 결과 — 공간: ' + sp.label +
      ' / 문제: ' + probs.join(', ') +
      ' / 서비스: ' + q.s.label +
      ' / 면적: ' + q.a.label + (state.area ? ' (' + state.area + ')' : '') +
      ' / 개체수·발생 강도: ' + q.it.label +
      ' / 다수 호실 묶음 가능: ' + (state.bundle ? '예 (별도 우대 상담)' : '아니오') +
      ' / 시급성: ' + urgency.label +
      ' / ' + quoteMemo + '.';

    var contactUrl = 'contact.html?diag=1' +
      '&type=' + encodeURIComponent(typeKey) +
      '&sector=' + encodeURIComponent(sectorValue) +
      '&cycle=' + encodeURIComponent(cycleValue) +
      '&area=' + encodeURIComponent(state.area) +
      '&urgency=' + encodeURIComponent(urgency.label) +
      '&memo=' + encodeURIComponent(memo);
    var cta = doc.getElementById('diag-to-contact');
    if (cta) cta.href = contactUrl;
    try {
      sessionStorage.setItem('orcleanDiag', JSON.stringify({
        type: typeKey, sector: sectorValue, cycle: cycleValue, area: state.area, memo: memo, urgency: urgency.label,
        estimate: q.separate ? C.specialRangeText : (q.min === q.max ? '월 ' + won(q.min) + '~' : '월 ' + won(q.min) + '~' + won(q.max))
      }));
    } catch (e) {}
    var restart = doc.getElementById('diag-restart');
    if (restart) restart.addEventListener('click', function () {
      resultEl.classList.remove('is-on');
      formWrap.hidden = false;
      show(1);
    });
  }

  function showResult() {
    collect();
    buildResult();
    formWrap.hidden = true;
    resultEl.classList.add('is-on');
    stepItems.forEach(function (li) { li.classList.remove('is-active'); li.classList.add('is-done'); });
    if (barFill) barFill.style.width = '100%';
    if (!reduceMotion) resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* --------------------------------------------------- URL 파라미터 사전 선택 */
  var qp = new URLSearchParams(window.location.search);
  var preSpace = qp.get('space');
  if (preSpace) {
    var spInput = diag.querySelector('input[name="diag-space"][value="' + preSpace + '"]');
    if (spInput && SPACE[preSpace]) spInput.checked = true;
  }
  qp.getAll('problem').forEach(function (p) {
    p.split(',').forEach(function (k) {
      var pr = diag.querySelector('input[name="diag-problem"][value="' + k.trim() + '"]');
      if (pr) pr.checked = true;
    });
  });
  var preService = qp.get('service');
  if (preService) {
    var svInput = diag.querySelector('input[name="diag-service"][value="' + preService + '"]');
    if (svInput) svInput.checked = true;
  }
  if (preSpace) {
    var both = qp.getAll('problem').length > 0;
    show(both ? (preService ? 3 : 2) : 1);
  } else {
    show(1);
  }
})();
