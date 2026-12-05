/* הכלכלן של הבית · offer landing pages behaviour */
(function () {
  var nf = new Intl.NumberFormat('he-IL', { maximumFractionDigits: 0 });
  var ils = function (n) { return '₪' + nf.format(Math.round(n)); };

  /* scroll reveal + rail stations lighting up */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.o-reveal, .o-stop').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.o-reveal, .o-stop').forEach(function (el) { el.classList.add('in'); });
  }

  /* invest: what the checking account does to the money (illustration only) */
  var erode = document.querySelector('[data-erode]');
  if (erode) {
    var rate = parseFloat(erode.getAttribute('data-rate')) || 0.025;
    var amt = erode.querySelector('[name="amount"]');
    var yrs = erode.querySelector('[name="years"]');
    var amtOut = erode.querySelector('[data-out="amount"]');
    var yrsOut = erode.querySelector('[data-out="years"]');
    var nowFill = erode.querySelector('[data-fill="now"]');
    var laterFill = erode.querySelector('[data-fill="later"]');
    var lost = erode.querySelector('[data-out="lost"]');
    var laterLabel = erode.querySelector('[data-out="later-label"]');
    var paint = function (input) {
      var p = (input.value - input.min) / (input.max - input.min) * 100;
      input.style.setProperty('--p', p + '%');
    };
    var update = function () {
      var a = +amt.value, y = +yrs.value;
      var real = a / Math.pow(1 + rate, y);
      amtOut.textContent = ils(a);
      yrsOut.textContent = y === 1 ? 'שנה אחת' : y + ' שנים';
      laterLabel.textContent = 'בעוד ' + (y === 1 ? 'שנה' : y + ' שנים');
      nowFill.textContent = ils(a);
      laterFill.textContent = ils(real);
      laterFill.style.setProperty('--w', Math.max(18, real / a * 100) + '%');
      lost.textContent = '−' + ils(a - real);
      paint(amt); paint(yrs);
    };
    amt.addEventListener('input', update);
    yrs.addEventListener('input', update);
    update();
  }

  /* family: a month without a plan vs with a budget (illustration only) */
  var month = document.querySelector('[data-month]');
  if (month) {
    var grid = month.querySelector('.o-month');
    var cap = month.querySelector('[data-cap]');
    var buttons = month.querySelectorAll('.o-toggle button');
    var days = [];
    for (var d = 1; d <= 30; d++) {
      var el = document.createElement('span');
      el.className = 'o-day';
      el.style.setProperty('--i', d);
      el.textContent = d;
      el.setAttribute('aria-hidden', 'true');
      grid.appendChild(el);
      days.push(el);
    }
    var caps = {
      off: '<p>המשכורת נכנסת, ותוך כמה שבועות היא כבר לא שם. <b class="bad">סוף החודש מגיע לפני סוף החודש.</b></p>',
      on: '<p>אותה משכורת, עם תקציב שאתם בניתם. <b>החודש נגמר, ועוד נשאר.</b></p>'
    };
    var render = function (mode) {
      days.forEach(function (el, i) {
        var t = i / 29;
        var lvl, empty;
        if (mode === 'off') {
          // fast drain: gone around day 22
          lvl = Math.max(0, 1 - t * 1.38);
          empty = i >= 21;
        } else {
          // steady, planned spending, something left at the end
          lvl = 1 - t * 0.72;
          empty = false;
        }
        el.style.setProperty('--lvl', lvl.toFixed(2));
        el.classList.toggle('empty', empty);
      });
      cap.innerHTML = caps[mode];
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === mode ? 'true' : 'false'); });
    };
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { render(b.getAttribute('data-mode')); });
    });
    render('off');
  }

  /* lead form: Formspree + Google Sheet, same pipeline as program.html */
  var form = document.getElementById('lead-form');
  if (form) {
    var SHEET_WEBHOOK = 'https://script.google.com/macros/s/AKfycbyI7RJqGq8sPR9UKbrYS7FybcR4iOgydC1qxgIo6blNflcNwxT8qwft2VjDIMRn_w8lng/exec';
    form.addEventListener('submit', function () {
      var name = (form.querySelector('[name="name"]').value || '').trim();
      var phone = (form.querySelector('[name="phone"]').value || '').trim();
      var consentEl = form.querySelector('[name="marketing_consent"]');
      var next = document.getElementById('lead-next');
      if (next) next.value = 'https://or-ni.com/thank-you.html?name=' + encodeURIComponent(name);
      try {
        fetch(SHEET_WEBHOOK, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            name: name,
            phone: phone,
            marketing_consent: consentEl && consentEl.checked ? 'yes' : 'no',
            source: form.getAttribute('data-source') || 'or-ni.com'
          }),
          keepalive: true
        });
      } catch (err) { /* Formspree still gets the lead */ }
    });
  }

  /* mobile sticky CTA: shows after the hero, hides near the form */
  var sticky = document.querySelector('.o-sticky');
  var hero = document.querySelector('.o-hero');
  var apply = document.getElementById('apply');
  if (sticky && hero && apply) {
    var onScroll = function () {
      var pastHero = hero.getBoundingClientRect().bottom < 0;
      var nearForm = apply.getBoundingClientRect().top < window.innerHeight;
      sticky.classList.toggle('show', pastHero && !nearForm);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* system tour tabs (RTL: left arrow moves forward) */
  document.querySelectorAll('[data-tabs]').forEach(function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });
})();
