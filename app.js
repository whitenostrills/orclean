/* 오알클린 v2 — 헤더 / 스크롤 리빌 / 견적 폼 / 탭 / 아코디언 */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------- 헤더 */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('menu');

  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (header && toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    };

    toggle.addEventListener('click', function () {
      setOpen(!nav.classList.contains('is-open'));
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (!header.contains(e.target)) setOpen(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024) setOpen(false);
    });
  }

  /* ------------------------------------------------------- 스크롤 리빌 */
  (function () {
    var groups = document.querySelectorAll('[data-stagger]');
    Array.prototype.forEach.call(groups, function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.setProperty('--i', i);
      });
    });

    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window) || reduceMotion) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  })();

  /* ------------------------------------------------- 무료 간편 견적 폼 */
  (function () {
    var form = document.getElementById('quote-form');
    if (!form) return;

    var status = document.getElementById('quote-status');
    var submit = form.querySelector('button[type="submit"]');
    var isPreview = form.getAttribute('data-preview') === '1';
    if (isPreview) form.noValidate = true;

    var setStatus = function (msg, kind) {
      if (!status) return;
      status.textContent = msg;
      status.className = 'qf-note' + (kind ? ' is-' + kind : '');
    };

    form.addEventListener('submit', function (e) {
      if (isPreview) {
        e.preventDefault();
        if (typeof window.__orcleanToast === 'function') {
          window.__orcleanToast('미리보기입니다. 실제 사이트에서는 boobbob@naver.com으로 바로 전송됩니다.');
        }
        return;
      }

      if (!form.checkValidity()) return;
      e.preventDefault();

      var data = new FormData(form);
      var body = new URLSearchParams();
      data.forEach(function (value, key) { body.append(key, value); });

      if (submit) {
        submit.disabled = true;
        submit.textContent = '보내는 중…';
      }
      setStatus('신청 내용을 보내고 있습니다. 잠시만 기다려 주세요.', 'sending');

      fetch('https://formsubmit.co/ajax/boobbob@naver.com', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: body.toString()
      })
        .then(function (res) { return res.json(); })
        .then(function (out) {
          if (out && (out.success === true || out.success === 'true')) {
            form.reset();
            setStatus('신청이 접수되었습니다. 06:00–22:00 사이에 담당 파트너가 직접 연락드리겠습니다.', 'ok');
          } else if (out && /activat/i.test(String(out.message || ''))) {
            setStatus('온라인 접수가 잠시 준비 중입니다. 전화 0507-1339-4529 또는 문자로 보내주시면 바로 확인하겠습니다.', 'err');
          } else {
            throw new Error('send failed');
          }
        })
        .catch(function () {
          setStatus('전송이 잠시 막혔습니다. 전화 0507-1339-4529 또는 문자로 보내주시면 바로 확인하겠습니다.', 'err');
        })
        .then(function () {
          if (submit) {
            submit.disabled = false;
            submit.textContent = '무료 간편 견적 신청하기';
          }
        });
    });
  })();

  /* --------------------------------------------- 견적 위젯 탭 전환 */
  (function () {
    var widget = document.querySelector('.quote-widget');
    if (!widget) return;

    var tabs = Array.prototype.slice.call(widget.querySelectorAll('.qw-tab'));
    if (!tabs.length) return;

    var tablist = widget.querySelector('.qw-tabs');
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });

    var activate = function (i, focusTab) {
      tabs.forEach(function (t, n) {
        var on = n === i;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('tabindex', on ? '0' : '-1');
        if (panels[n]) {
          panels[n].hidden = !on;
          panels[n].classList.toggle('is-active', on);
        }
      });
      if (tablist) tablist.style.setProperty('--tab', i);
      if (focusTab && tabs[i]) tabs[i].focus();
    };

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { activate(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        activate((i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true);
      });
    });

    activate(0);

    var next = document.getElementById('qw-next');
    if (next) {
      next.addEventListener('click', function () {
        var picked = widget.querySelector('input[name="예약 서비스"]:checked');
        var note = document.getElementById('qw-book-note');
        if (!picked) {
          if (note) {
            note.textContent = '서비스를 먼저 선택해 주세요.';
            note.classList.add('is-err');
          }
          return;
        }
        if (note) note.classList.remove('is-err');

        var radios = widget.querySelectorAll('#quote-form input[name="관리 방식"]');
        Array.prototype.forEach.call(radios, function (r) {
          if (r.value === picked.value) r.checked = true;
        });

        activate(0);
        var phone = document.getElementById('qf-phone');
        if (phone) phone.focus({ preventScroll: true });
        widget.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      });
    }
  })();

  /* ------------------------------------------------------- FAQ 아코디언 */
  (function () {
    var list = document.getElementById('faq-list');
    if (!list) return;

    var items = Array.prototype.slice.call(list.querySelectorAll('.faq-item'));

    var close = function (item) {
      item.classList.remove('is-open');
      var q = item.querySelector('.faq-q');
      var a = item.querySelector('.faq-a');
      if (q) q.setAttribute('aria-expanded', 'false');
      if (a) a.setAttribute('aria-hidden', 'true');
    };

    items.forEach(function (item) {
      var q = item.querySelector('.faq-q');
      var a = item.querySelector('.faq-a');
      if (!q) return;
      if (a) a.setAttribute('aria-hidden', 'true');

      q.addEventListener('click', function () {
        var isOpen = item.classList.contains('is-open');
        items.forEach(close);
        if (!isOpen) {
          item.classList.add('is-open');
          q.setAttribute('aria-expanded', 'true');
          if (a) a.setAttribute('aria-hidden', 'false');
        }
      });
    });
  })();
})();
