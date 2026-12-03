/* 오알클린 — 헤더 메뉴 토글 + 무료 간편 견적 폼 */
(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('menu');
  if (!header || !toggle || !nav) return;

  function setOpen(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }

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
})();

/* 무료 간편 견적 폼 — 실제 사이트는 formsubmit.co 메일 전송, 미리보기는 안내만 */
(function () {
  var form = document.getElementById('quote-form');
  if (!form) return;

  var status = document.getElementById('quote-status');
  var submit = form.querySelector('button[type="submit"]');
  var isPreview = form.getAttribute('data-preview') === '1';
  if (isPreview) form.noValidate = true;

  function setStatus(msg, kind) {
    if (!status) return;
    status.textContent = msg;
    status.className = 'qf-note' + (kind ? ' is-' + kind : '');
  }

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

/* 견적 위젯 — 간편 견적 / 온라인 예약 / 전화·문자 상담 탭 */
(function () {
  var widget = document.querySelector('.quote-widget');
  if (!widget) return;

  var tabs = Array.prototype.slice.call(widget.querySelectorAll('.qw-tab'));
  if (!tabs.length) return;
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });

  function activate(i, focusTab) {
    tabs.forEach(function (t, n) {
      var on = n === i;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
      if (panels[n]) panels[n].hidden = !on;
    });
    if (focusTab && tabs[i]) tabs[i].focus();
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { activate(i); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      activate((i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true);
    });
  });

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
      widget.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
})();
