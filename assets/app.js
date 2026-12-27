/* ==========================================================================
   오알클린 v3 — 공통 스크립트
   헤더 스크롤 상태 · 모바일 메뉴 · 스크롤 리빌 · FAQ 아코디언
   업종 탭 · 견적 폼(유형 프리셋 / 접수 완료 안내)
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    toggle.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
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
      var staggerGroups = {};
      revealEls.forEach(function (el) {
        var group = el.closest('[data-stagger]');
        if (group) {
          if (!staggerGroups[group.__id]) {
            group.__id = 'g' + Math.random().toString(36).slice(2, 8);
            staggerGroups[group.__id] = 0;
          }
          var idx = staggerGroups[group.__id]++;
          el.style.setProperty('--rd', Math.min(idx * 0.07, 0.35) + 's');
        }
      });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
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
    });
  });

  /* ---------------------------------------------------------------- 업종 탭 */
  var tablists = [].slice.call(doc.querySelectorAll('[role="tablist"]'));
  tablists.forEach(function (tablist) {
    var tabs = [].slice.call(tablist.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;

    function getPanel(tab) {
      var id = tab.getAttribute('aria-controls');
      return id ? doc.getElementById(id) : null;
    }

    function activate(tab, focus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute('aria-selected', selected ? 'true' : 'false');
        t.tabIndex = selected ? 0 : -1;
        var p = getPanel(t);
        if (!p) return;
        p.hidden = !selected;
        p.classList.toggle('is-in', selected);
      });
      if (focus) tab.focus();
      // 탭이 바뀌면 패널 상단이 화면 밖이면 부드럽게 끌어올림
      var panel = getPanel(tab);
      if (panel && typeof panel.scrollIntoView === 'function' && !reduceMotion) {
        var r = panel.getBoundingClientRect();
        if (r.top < 80) {
          window.scrollTo({ top: window.scrollY + r.top - 96, behavior: 'smooth' });
        }
      }
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { activate(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          activate(next, true);
        }
      });
    });
  });

  /* ------------------------------------------------------- 견적 폼 프리셋 */
  var form = doc.getElementById('quote-form');
  if (form) {
    var params = new URLSearchParams(window.location.search);

    // ?type=regular|business|pest|etc → 문의 유형 기본 선택
    var typeMap = {
      regular: '정기소독·정기방역 상담',
      business: '업종별 맞춤 상담',
      pest: '해충방제 상담',
      etc: '기타 문의'
    };
    var typeKey = params.get('type');
    if (typeKey && typeMap[typeKey]) {
      var target = form.querySelector('input[name="문의 유형"][value="' + typeMap[typeKey] + '"]');
      if (target) target.checked = true;
    }

    // ?sent=1 → 접수 완료 안내
    if (params.get('sent') === '1') {
      var ok = doc.getElementById('form-success');
      if (ok) {
        ok.classList.add('is-on');
        ok.setAttribute('tabindex', '-1');
        try { ok.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' }); } catch (e) {}
      }
    }
  }
})();
