(function () {
  'use strict';

  /* --------------------------------------------------------------------------
     1. Automatic Georgian Current Date (updates daily to visitor's date)
     -------------------------------------------------------------------------- */
  var georgianMonths = [
    'იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი',
    'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'
  ];

  function populateCurrentDate() {
    var now = new Date();
    var formatted = now.getDate() + ' ' + georgianMonths[now.getMonth()] + ', ' + now.getFullYear();
    document.querySelectorAll('[data-current-date]').forEach(function (el) {
      el.textContent = formatted;
    });
  }

  /* --------------------------------------------------------------------------
     2. Populate utm_source Hidden Field (works for both PHP & static HTML)
     -------------------------------------------------------------------------- */
  function syncUtmSource() {
    var sourceInput = document.querySelector('input[name="source"]');
    if (!sourceInput) return;

    try {
      var params = new URLSearchParams(window.location.search);
      var utm = params.get('utm_source');
      if (utm && utm.trim() !== '') {
        sourceInput.value = utm.trim();
      } else if (!sourceInput.value || sourceInput.value.indexOf('<?php') !== -1) {
        sourceInput.value = 'UTM is empty';
      }
    } catch (e) {
      if (!sourceInput.value || sourceInput.value.indexOf('<?php') !== -1) {
        sourceInput.value = 'UTM is empty';
      }
    }
  }

  /* --------------------------------------------------------------------------
     3. Live 15:00 Countdown Timer
     -------------------------------------------------------------------------- */
  function initCountdown() {
    var minEl = document.getElementById('timer-min');
    var secEl = document.getElementById('timer-sec');
    if (!minEl || !secEl) return;

    var STORAGE_KEY = 'propolis_quota_timer_end';
    var DURATION_MS = 15 * 60 * 1000;
    var endTime = null;

    try {
      var saved = parseInt(sessionStorage.getItem(STORAGE_KEY), 10);
      if (saved && saved > Date.now()) {
        endTime = saved;
      }
    } catch (e) {}

    if (!endTime) {
      endTime = Date.now() + DURATION_MS;
      try {
        sessionStorage.setItem(STORAGE_KEY, String(endTime));
      } catch (e) {}
    }

    function tick() {
      var remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
      if (remaining === 0) {
        endTime = Date.now() + DURATION_MS;
        remaining = 15 * 60;
      }
      var mins = Math.floor(remaining / 60);
      var secs = remaining % 60;
      minEl.textContent = String(mins).padStart(2, '0');
      secEl.textContent = String(secs).padStart(2, '0');
    }

    tick();
    setInterval(tick, 1000);
  }

  /* --------------------------------------------------------------------------
     4. Smooth Scroll for Anchor Links
     -------------------------------------------------------------------------- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var targetId = link.getAttribute('href');
        if (!targetId || targetId === '#') return;
        var target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();
        var header = document.querySelector('.site-header');
        var offset = header ? header.offsetHeight + 16 : 20;
        var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      });
    });
  }

  /* --------------------------------------------------------------------------
     5. Sticky Bottom CTA Bar Visibility
     -------------------------------------------------------------------------- */
  function initStickyBar() {
    var stickyBar = document.getElementById('sticky-cta-bar');
    var orderSection = document.getElementById('order-section');
    if (!stickyBar || !orderSection) return;

    function updateVisibility() {
      var scrollY = window.scrollY || window.pageYOffset;
      var orderRect = orderSection.getBoundingClientRect();
      var orderInView = orderRect.top < window.innerHeight - 80 && orderRect.bottom > 100;

      if (scrollY > 360 && !orderInView) {
        stickyBar.classList.add('is-visible');
      } else {
        stickyBar.classList.remove('is-visible');
      }
    }

    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility);
    updateVisibility();
  }

  /* --------------------------------------------------------------------------
     6. Order Form Validation & Native POST to done.php
     -------------------------------------------------------------------------- */
  function initOrderForm() {
    var form = document.getElementById('final-form');
    if (!form) return;

    var nameInput = form.querySelector('input[name="name"]');
    var phoneInput = form.querySelector('input[name="phone"]');
    var submitBtn = form.querySelector('button[type="submit"]');
    var errorEl = document.getElementById('form-error');

    function showError(msg) {
      if (!errorEl) return;
      errorEl.textContent = msg;
      errorEl.classList.add('is-visible');
    }

    function clearError() {
      if (!errorEl) return;
      errorEl.textContent = '';
      errorEl.classList.remove('is-visible');
    }

    form.addEventListener('submit', function (e) {
      clearError();

      var name = nameInput ? nameInput.value.trim() : '';
      var phone = phoneInput ? phoneInput.value.trim() : '';
      var digits = phone.replace(/\D/g, '');

      if (name.length < 2) {
        e.preventDefault();
        showError('გთხოვთ მიუთითოთ თქვენი სახელი.');
        if (nameInput) nameInput.focus();
        return;
      }

      if (digits.length < 4) {
        e.preventDefault();
        showError('გთხოვთ მიუთითოთ სწორი ტელეფონის ნომერი (მაგ: +995 5XX XX XX XX).');
        if (phoneInput) phoneInput.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'იგზავნება განაცხადი...';
      }
      // Allow native form POST directly to done.php (which sends lead to UVVA API & shows thank-you page)
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    populateCurrentDate();
    syncUtmSource();
    initCountdown();
    initSmoothScroll();
    initStickyBar();
    initOrderForm();
  });
})();
