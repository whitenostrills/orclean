/* ==========================================================================
   오알클린 v4 — 공통 스크립트 (오리지널)
   헤더 · 모바일 메뉴 · 스크롤 리빌 · 영상 · FAQ 아코디언 · 딥링크 탭
   실시간 고민 검색(파인더) · 3단계 자가진단 마법사 · 견적 폼 프리필
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------ 아이콘 세트 */
  var ICONS = {
    shield: '<path d="M12 3l7 2.8v5c0 4.6-3 7.9-7 9.4-4-1.5-7-4.8-7-9.4v-5L12 3z"/><path d="M8.6 11.6l2.3 2.3 4.5-4.6"/>',
    spray: '<path d="M9 8h6v13H9z"/><path d="M10 8V5.5h4V8"/><path d="M12 8V3.5"/><path d="M17.5 5.5h.01M20 8h.01M18 11h.01M20.5 4.5h.01"/>',
    cockroach: '<ellipse cx="12" cy="13.2" rx="3.6" ry="5.8"/><path d="M10.6 7.8c.4-.9 2.4-.9 2.8 0"/><path d="M10.4 6.6c-1-1.4-2.4-2.2-4-2.5M13.6 6.6c1-1.4 2.4-2.2 4-2.5"/><path d="M8.6 10.5L4.5 8.8M8.1 13.2H3.6M8.6 16L4.6 17.9M15.4 10.5l4.1-1.7M15.9 13.2h4.5M15.4 16l4 1.9"/>',
    ant: '<circle cx="12" cy="5.6" r="2.1"/><ellipse cx="12" cy="10.1" rx="1.9" ry="2.2"/><ellipse cx="12" cy="16.6" rx="3.1" ry="3.7"/><path d="M10.4 4.2L8.6 2.2M13.6 4.2l1.8-2M10.2 9.6L6.6 8M10.1 11.2L6 12.4M10.3 13.4l-3 2.6M13.8 9.6l3.6-1.6M13.9 11.2l4.1 1.2M13.7 13.4l3 2.6"/>',
    fly: '<ellipse cx="12" cy="14" rx="2.3" ry="4"/><circle cx="12" cy="8.6" r="1.8"/><path d="M12 6.8V4.6M10.6 8.4H7.4M13.4 8.4h3.2"/><path d="M10.6 11.6C7.2 8.6 3.8 8.6 3.6 11c-.2 2 3.4 2.8 7 1.8M13.4 11.6c3.4-3 6.8-3 7-.6.2 2-3.4 2.8-7 1.8"/><path d="M10.4 15.6L8 18.4M13.6 15.6L16 18.4"/>',
    mosquito: '<circle cx="12" cy="5.8" r="1.6"/><path d="M12 2.6v1.6M12 7.4c.8 2.4.8 5.2 0 8.2"/><path d="M11.2 8.4C7.6 5.4 4.6 6.2 4.9 8.8c.3 2.1 3.6 2.6 6.2 1.4M12.8 8.4c3.6-3 6.6-2.2 6.3.4-.3 2.1-3.6 2.6-6.2 1.4"/><path d="M12 11.6L8.2 14.4 7 18.6M12 11.6l3.8 2.8 1.2 4.2M10.6 19.6l-1.4 1.8M13.4 19.6l1.4 1.8"/>',
    kitchen: '<path d="M4 17h16"/><path d="M5.6 17a6.4 6.4 0 0 1 12.8 0"/><circle cx="12" cy="9.4" r="1.1"/><path d="M8.6 5.4c0-1 .9-1 .9-2M12 4.8c0-1 .9-1 .9-2M15.4 5.4c0-1 .9-1 .9-2"/>',
    office: '<path d="M3.5 20.5h17"/><path d="M5.5 20.5V6.5h8v14"/><path d="M13.5 11.5h5v9"/><path d="M8.5 9.5h2M8.5 12.5h2M8.5 15.5h2M15.8 14.5h1M15.8 17h1"/>',
    building: '<path d="M4 20.5h16"/><path d="M6 20.5V4.5h9v16"/><path d="M15 9.5h3.5v11"/><path d="M9 8h1.5M11.8 8H13M9 11.5h1.5M11.8 11.5H13M9 15h1.5M11.8 15H13"/><path d="M10 20.5v-3h2v3"/>',
    warehouse: '<path d="M3 10l9-5.5L21 10v10.5H3z"/><path d="M7.5 20.5v-7h9v7"/><path d="M7.5 16.5h9M12 13.5v7"/>',
    home: '<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M10 20v-5.5h4V20"/>',
    clinic: '<path d="M4.5 20.5V8.5h15v12"/><path d="M8 8.5V4.5h8v4"/><path d="M12 11v5M9.5 13.5h5"/><path d="M3 20.5h18"/>',
    diag: '<rect x="5" y="4.5" width="14" height="16" rx="2.2"/><rect x="9" y="2.8" width="6" height="3.4" rx="1"/><path d="M9 11h6M9 14.2h3.5"/><path d="M10 17.4l1.6 1.6 3.2-3.2"/>',
    doc: '<path d="M7 3.5h7l3.5 3.5v13.5H7z"/><path d="M14 3.5V7h3.5"/><path d="M9.5 11.5h5M9.5 14.5h5M9.5 17.5h3"/>',
    phone: '<path d="M21.5 16.6v2.9a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3.1 19.2 19.2 0 0 1-5.9-5.9A19.6 19.6 0 0 1 1.8 4 2 2 0 0 1 3.8 2h2.9a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.7a2 2 0 0 1-.5 2.1L7.7 9.7a15.8 15.8 0 0 0 5.9 5.9l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.6 2.7.7a2 2 0 0 1 1.9 2z"/>',
    talk: '<path d="M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-7.5L8 21.5v-4H4A1.5 1.5 0 0 1 2.5 16V7A1.5 1.5 0 0 1 4 5.5z"/><path d="M7.5 10.5h.01M12 10.5h.01M16.5 10.5h.01"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.2"/><path d="M4 10.5h16M8 3.5v4M16 3.5v4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    pin: '<path d="M12 21s6.5-5.4 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 15.6 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/>',
    cellar: '<path d="M4 20V7.5L12 4l8 3.5V20"/><path d="M8 20v-6h8v6"/><path d="M8 17h8"/>',
    spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>'
  };
  function svg(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.arrow) + '</svg>';
  }

  /* ------------------------------------------------------------ 헤더 상태 */
  var header = doc.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------------------------------------------------- 모바일 메뉴 */
  var toggle = doc.querySelector('.menu-toggle');
  var nav = doc.querySelector('.nav');
  function setMenu(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    doc.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (e.target.closest('.nav') || e.target.closest('.menu-toggle')) return;
      setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980 && nav.classList.contains('is-open')) setMenu(false);
    });
  }

  /* ------------------------------------------------------------ 현장 영상 */
  var videos = [].slice.call(doc.querySelectorAll('video[autoplay]'));
  if (videos.length) {
    var safePlay = function (v) {
      if (!v.paused) return;
      var pr = v.play();
      if (pr && pr.catch) pr.catch(function () {});
    };
    var playVisible = function () {
      videos.forEach(function (v) {
        var r = v.getBoundingClientRect();
        if (r.top < window.innerHeight + 80 && r.bottom > -80) safePlay(v);
      });
    };
    playVisible();
    window.addEventListener('pointerdown', playVisible, { once: true, passive: true });
    window.addEventListener('scroll', playVisible, { passive: true });
    if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (en.isIntersecting) safePlay(en.target);
          else if (!en.target.paused) en.target.pause();
        });
      }, { threshold: 0.25 });
      videos.forEach(function (v) { vio.observe(v); });
    }
  }

  /* ---------------------------------------------------------- 스크롤 리빌 */
  var revealEls = [].slice.call(doc.querySelectorAll('[data-reveal]'));
  if (revealEls.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var groups = {};
      revealEls.forEach(function (el) {
        var group = el.closest('[data-stagger]');
        if (group) {
          if (!group.__id) { group.__id = 'g' + Math.random().toString(36).slice(2, 8); groups[group.__id] = 0; }
          el.style.setProperty('--rd', Math.min(groups[group.__id]++ * 0.06, 0.3) + 's');
        }
      });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* ------------------------------------------------------------ FAQ 아코디언 */
  [].slice.call(doc.querySelectorAll('.faq-item')).forEach(function (item) {
    var btn = item.querySelector('.faq-q');
    var panel = item.querySelector('.faq-a');
    if (!btn || !panel) return;
    if (!panel.id) panel.id = 'faq-a-' + Math.random().toString(36).slice(2, 8);
    btn.setAttribute('aria-controls', panel.id);
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.hidden = !open;
    });
  });

  /* ----------------------------------------- 딥링크 탭 (해충 · 업종 · 공간) */
  var tabGroups = [].slice.call(doc.querySelectorAll('[data-tabs]'));
  function activateTab(tab, focus) {
    var group = tab.closest('[data-tabs]');
    if (!group) return;
    var tabs = [].slice.call(group.querySelectorAll('[role="tab"]'));
    tabs.forEach(function (t) {
      var selected = t === tab;
      t.setAttribute('aria-selected', selected ? 'true' : 'false');
      t.tabIndex = selected ? 0 : -1;
      var panel = doc.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !selected;
    });
    if (focus) tab.focus();
    var h = tab.getAttribute('data-hash');
    if (h && window.history && history.replaceState) {
      history.replaceState(null, '', '#' + h);
    }
  }
  tabGroups.forEach(function (group) {
    var tabs = [].slice.call(group.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        activateTab(tab, false);
        var panel = doc.getElementById(tab.getAttribute('aria-controls'));
        if (panel && !reduceMotion) {
          var r = panel.getBoundingClientRect();
          if (r.top < 86) window.scrollTo({ top: window.scrollY + r.top - 96, behavior: 'smooth' });
        }
      });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); activateTab(next, true); }
      });
    });
  });
  function syncHashTab(scrollToGroup) {
    var hash = (window.location.hash || '').replace('#', '');
    if (!hash) return;
    var target = doc.querySelector('[role="tab"][data-hash="' + hash + '"]');
    if (!target) return;
    activateTab(target, false);
    if (scrollToGroup) {
      var group = target.closest('[data-tabs]');
      var host = group && (group.closest('.tab-anchor') || group);
      if (host) {
        window.setTimeout(function () {
          var r = host.getBoundingClientRect();
          if (r.top < 60 || r.top > window.innerHeight * 0.6) {
            window.scrollTo({ top: window.scrollY + r.top - 96, behavior: 'auto' });
          }
        }, 40);
      }
    }
  }
  if (tabGroups.length) {
    syncHashTab(true);
    window.addEventListener('hashchange', function () { syncHashTab(true); });
  }

  /* ================================================================ 파인더 */
  var SEARCH = [
    { cat: '정기소독', title: '정기소독·정기방역', desc: '방문 주기 4종 · 법정 의무소독 기준 · 약제 로테이션과 방문 기록', href: 'regular.html', icon: 'shield', kw: '정기소독 정기방역 법정 의무소독 소독 방역 정기계약 월1회 격주 분기 계약 유지 관리 프로그램' },
    { cat: '해충방제', title: '바퀴벌레 방제', desc: '은신처 처리 · 15일 추적 · 2차 약제 교체', href: 'pest.html#cockroach', icon: 'cockroach', kw: '바퀴 벌레 바퀴벌레 주방 배수구 은신처 추적 방역 격리' },
    { cat: '해충방제', title: '개미 방제', desc: '이동 경로 차단 · 군체 처리', href: 'pest.html#ant', icon: 'ant', kw: '개미 벽 틈 창틀 화분 군체 여왕개미' },
    { cat: '해충방제', title: '날파리·초파리 방제', desc: '발생원 처리 · 배수구 관리', href: 'pest.html#fly', icon: 'fly', kw: '날파리 초파리 파리 배수구 음식물 쓰레기 환풍기' },
    { cat: '해충방제', title: '모기 방제', desc: '유입 차단 · 고인 물·집수정 처리', href: 'pest.html#mosquito', icon: 'mosquito', kw: '모기 고인물 집수정 창문 환풍기 유입 차단 여름' },
    { cat: '해충방제', title: '거미 퇴치', desc: '서식처·먹이 관리 · 유입 틈새 차단', href: 'pest.html#spider', icon: 'spider', kw: '거미 거미줄 창틀 베란다 화장실 모서리 창고 익충 먹이 퇴치' },
    { cat: '특수해충', title: '빈대·옴 (특수해충)', desc: '사진·영상 정밀 확인 · 매트리스·가구 틈새 정밀 관리', href: 'pest.html#bedbug', icon: 'bedbug', kw: '빈대 옴 진드기 특수해충 물림 자국 매트리스 침대 침구 침대벌레 벽지 틈새 사진 영상' },
    { cat: '공간별', title: '음식점·카페 주방 관리', desc: '추천 주기 월 1회 · 주방은 격주 상담', href: 'business.html#cafe', icon: 'kitchen', kw: '식당 주방 카페 음식점 조리장 배수구 트렌치 홀 테이블 영업 전 마감 후' },
    { cat: '공간별', title: '사무실·학원 관리', desc: '공용부·접촉면 중심 · 2,000㎡ 이상 법정 구간', href: 'business.html#office', icon: 'office', kw: '사무실 오피스 학원 교실 회의실 탕비실 공용부 카펫 법정 의무소독' },
    { cat: '공간별', title: '빌딩·상가 관리', desc: '공용부·층별 동선 설계 · 물류·상가', href: 'business.html#building', icon: 'building', kw: '빌딩 상가 쇼핑몰 매장 층별 로비 승강기 공용구역' },
    { cat: '공간별', title: '공장·창고 관리', desc: '해충 취약 구역 중심 · 연면적 맞춤 설계', href: 'business.html#warehouse', icon: 'warehouse', kw: '공장 창고 물류 물류센터 제조 HACCP 집단급식소' },
    { cat: '공간별', title: '원룸·아파트 관리', desc: '입주 전 유입 차단 · 분기 정기 관리', href: 'business.html#home', icon: 'home', kw: '원룸 아파트 가정집 빌라 주거 입주 전 이사 현관문 창틀' },
    { cat: '공간별', title: '병원·약국 관리', desc: '위생 민감 시설 · 약제·환기 안내 포함', href: 'business.html#clinic', icon: 'clinic', kw: '병원 의원 약국 의료기관 대기실 치료실 위생 민감' },
    { cat: '진단·견적', title: '정기방역 맞춤 진단·예상 견적 툴', desc: '공간·해충·발생 강도·면적 3단계로 예상 범위 초안 확인 → 견적 상담', href: 'diagnosis.html', icon: 'diag', kw: '진단 자가진단 간편진단 맞춤 진단 예상 견적 가격 비용 단가 견적계산 사진 예약 상담 30초 온라인' },
    { cat: '현장 사례', title: '실제 현장 사례', desc: '15일 추적 2차 방역 등 현장 기록 4건', href: 'cases.html', icon: 'doc', kw: '사례 현장 후기 블로그 실제 방역 기록' },
    { cat: '상담', title: '맞춤 견적·사진 상담 신청', desc: '전화 0507-1339-4529 · 네이버 톡톡 · 상담 06:00–22:00', href: 'contact.html', icon: 'talk', kw: '상담 견적 예약 신청 전화 톡톡 연락 문의 사진' }
  ];
  var finder = doc.getElementById('finder-form');
  if (finder) {
    var input = doc.getElementById('finder-input');
    var results = doc.getElementById('finder-results');
    var cursor = -1;
    var current = [];
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
    function hl(text, tokens) {
      var out = esc(text);
      tokens.forEach(function (t) {
        if (t.length < 1) return;
        var safe = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out.replace(new RegExp('(' + safe + ')', 'ig'), '<mark>$1</mark>');
      });
      return out;
    }
    function render(q) {
      var query = (q || '').trim();
      var tokens = query ? query.toLowerCase().split(/\s+/).filter(Boolean) : [];
      var list;
      if (!tokens.length) {
        list = SEARCH.slice(0, 6);
      } else {
        list = SEARCH.map(function (item) {
          var hay = (item.title + ' ' + item.desc + ' ' + item.cat + ' ' + item.kw).toLowerCase();
          var ok = tokens.every(function (t) { return hay.indexOf(t) !== -1; });
          var score = ok ? (item.title.toLowerCase().indexOf(tokens[0]) !== -1 ? 2 : 1) : 0;
          return { item: item, score: score };
        }).filter(function (x) { return x.score > 0; })
          .sort(function (a, b) { return b.score - a.score; })
          .map(function (x) { return x.item; });
      }
      current = list;
      cursor = -1;
      var html = '';
      if (list.length) {
        html += '<div class="fr-head"><span>' + (tokens.length ? '<em>검색 결과</em> ' + list.length + '건' : '추천 항목') + '</span><span>Enter로 이동</span></div>';
        list.slice(0, 8).forEach(function (item, i) {
          html += '<button type="button" class="fr-item" role="option" id="fr-opt-' + i + '" data-href="' + item.href + '">' +
            '<span class="fr-ico">' + svg(item.icon) + '</span>' +
            '<span><span class="fr-cat">' + esc(item.cat) + '</span><span class="fr-title">' + hl(item.title, tokens) + '</span><span class="fr-desc">' + hl(item.desc, tokens) + '</span></span>' +
            '<span class="fr-go" aria-hidden="true">→</span></button>';
        });
      } else {
        html += '<div class="fr-empty"><b>“' + esc(query) + '”에 맞는 안내가 없습니다.</b>해충 이름(바퀴·개미·날파리·모기)이나 공간(식당·사무실·원룸)으로 검색해 보시거나, 자가진단에서 3가지만 골라 주세요.</div>' +
          '<div class="fr-quick"><a class="fr-q-naver" href="diagnosis.html">맞춤 진단·예상 견적 →</a><a href="contact.html">맞춤 견적 신청</a><a href="tel:050713394529">전화 상담</a></div>';
      }
      results.innerHTML = html;
      results.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      [].slice.call(results.querySelectorAll('.fr-item')).forEach(function (btn) {
        btn.addEventListener('click', function () { window.location.href = btn.getAttribute('data-href'); });
        btn.addEventListener('mouseenter', function () { setCursor([].indexOf.call(results.querySelectorAll('.fr-item'), btn)); });
      });
      if (tokens.length) {
        var links = [].slice.call(finder.querySelectorAll('.chip-link'));
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-q') === query); });
      }
    }
    function close() { results.hidden = true; input.setAttribute('aria-expanded', 'false'); cursor = -1; }
    function setCursor(i) {
      var items = [].slice.call(results.querySelectorAll('.fr-item'));
      if (!items.length) return;
      cursor = (i + items.length) % items.length;
      items.forEach(function (el, idx) { el.classList.toggle('is-cursor', idx === cursor); });
      input.setAttribute('aria-activedescendant', items[cursor].id);
      items[cursor].scrollIntoView({ block: 'nearest' });
    }
    input.addEventListener('input', function () { render(input.value); });
    input.addEventListener('focus', function () { if (!input.value.trim()) render(''); else if (results.hidden) render(input.value); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (results.hidden) render(input.value); setCursor(cursor + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor(cursor - 1); }
      else if (e.key === 'Escape') { close(); }
    });
    finder.addEventListener('submit', function (e) {
      e.preventDefault();
      if (results.hidden) render(input.value);
      var items = [].slice.call(results.querySelectorAll('.fr-item'));
      if (cursor >= 0 && items[cursor]) { window.location.href = items[cursor].getAttribute('data-href'); return; }
      if (items[0]) { window.location.href = items[0].getAttribute('data-href'); return; }
      window.location.href = 'diagnosis.html';
    });
    doc.addEventListener('click', function (e) {
      if (!finder.contains(e.target) && !results.contains(e.target)) close();
    });
  }

  /* ============================================================ 견적 폼 */
  var form = doc.getElementById('quote-form');
  if (form) {
    var params = new URLSearchParams(window.location.search);
    var typeMapByKey = { regular: '정기소독·정기방역 상담', business: '업종별 맞춤 상담', pest: '해충방제 상담', etc: '기타 문의' };
    var typeVal = params.get('type') || '';
    if (typeMapByKey[typeVal]) typeVal = typeMapByKey[typeVal];
    if (typeVal) {
      var radio = [].slice.call(form.querySelectorAll('input[name="문의 유형"]')).filter(function (r) { return r.value === typeVal; })[0];
      if (radio) radio.checked = true;
    }
    var sectorVal = params.get('sector');
    if (sectorVal) {
      var sel = doc.getElementById('qf-sector');
      if (sel) {
        var opt = [].slice.call(sel.options).filter(function (o) { return o.value === sectorVal; })[0];
        if (opt) sel.value = sectorVal;
      }
    }
    var cycleVal = params.get('cycle');
    if (cycleVal) {
      var cySel = doc.getElementById('qf-cycle');
      if (cySel) {
        var opt2 = [].slice.call(cySel.options).filter(function (o) { return o.value === cycleVal; })[0];
        if (opt2) cySel.value = cycleVal;
      }
    }
    var areaVal = params.get('area');
    if (areaVal) {
      var areaEl = doc.getElementById('qf-area');
      if (areaEl && !areaEl.value) areaEl.value = areaVal;
    }
    var memoVal = params.get('memo');
    var urgencyVal = params.get('urgency');
    var freqVal = params.get('freq');
    if (memoVal || urgencyVal) {
      var memoEl = doc.getElementById('qf-memo');
      if (memoEl && !memoEl.value) {
        memoEl.value = (memoVal || '') + (freqVal ? '\n발견 빈도·개체수: ' + freqVal : '') + (urgencyVal ? '\n방문 시급성: ' + urgencyVal : '');
      }
    }
    if (params.get('diag') === '1') {
      var noteEl = doc.getElementById('prefill-note');
      if (noteEl) {
        noteEl.classList.add('is-on');
        noteEl.textContent = '맞춤 진단 결과가 아래 상담 신청서에 미리 채워졌습니다. 내용을 확인하시고 이름과 연락처만 남겨 주세요. 예상 참고가는 사진·증상 확인 후 최종 확정되며, 접수 후 현장 사진 2장을 문자·톡톡으로 보내주시면 가장 빠르게 확인해 드립니다.';
      }
    }
    if (params.get('sent') === '1') {
      var ok = doc.getElementById('form-success');
      if (ok) {
        ok.classList.add('is-on');
        ok.setAttribute('tabindex', '-1');
        try { ok.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' }); } catch (e) {}
      }
    }
  }

  // 외부에서 svg()가 필요할 때를 위한 노출
  window.__orcleanIcon = svg;
})();
