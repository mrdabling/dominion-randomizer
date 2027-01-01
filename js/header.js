(function (root) {
  'use strict';

  var App = (root.DomApp = root.DomApp || {});
  var Core = App.core;
  var $ = Core.$;

  function initHeader() {
    var hero = document.querySelector('header.hero');
    var heroTitle = $('herotitle');
    var crest = hero ? hero.querySelector('.crest') : null;
    var eyebrow = hero ? hero.querySelector('.eyebrow') : null;
    var nav = $('navbar');
    var navBg = $('navbg');
    var navInner = nav ? nav.querySelector('.navbar-inner') : null;
    var navTitle = $('navtitle');
    var iconBtns = nav ? [].slice.call(nav.querySelectorAll('.icon-btn')) : [];

    var supportsSda = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'));
    var rmQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var isReduced = !!(rmQuery && rmQuery.matches);
    var forceFallback = /[?&]nosda=1\b/.test(location.search || '');
    var useSda = false;
    var scrollBound = false;

    var travel = 43;
    var targetScale = 0.68;
    var lastDockState = ''; // '' | 'top' | 'docked' | 'mid'
    var lastPillStr = '';

    function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

    function setPillOpacity(valStr) {
      if (valStr === lastPillStr) return;
      lastPillStr = valStr;
      for (var i = 0; i < iconBtns.length; i++) {
        iconBtns[i].style.setProperty('--nav-pill', valStr);
      }
    }

    function clearInlineFallbackStyles() {
      if (navTitle) navTitle.style.transform = '';
      if (navBg) navBg.style.opacity = '';
      if (crest) { crest.style.opacity = ''; crest.style.transform = ''; }
      if (eyebrow) { eyebrow.style.opacity = ''; eyebrow.style.transform = ''; }
      for (var i = 0; i < iconBtns.length; i++) {
        iconBtns[i].style.removeProperty('--nav-pill');
      }
      lastDockState = '';
      lastPillStr = '';
    }

    function clearSdaRanges() {
      if (navTitle) navTitle.style.animationRange = '';
      if (navBg) navBg.style.animationRange = '';
      if (crest) crest.style.animationRange = '';
      if (eyebrow) eyebrow.style.animationRange = '';
    }

    function updateMode() {
      useSda = supportsSda && !isReduced && !forceFallback;
      document.documentElement.classList.toggle('sda', useSda);
      if (useSda) {
        clearInlineFallbackStyles();
        if (scrollBound) {
          window.removeEventListener('scroll', sync);
          scrollBound = false;
        }
      } else {
        clearSdaRanges();
        if (!scrollBound) {
          window.addEventListener('scroll', sync, { passive: true });
          scrollBound = true;
        }
      }
    }

    function measure() {
      if (!heroTitle || !navInner || !navTitle || !nav) return;
      var hr = heroTitle.getBoundingClientRect();
      var nr = navInner.getBoundingClientRect();
      var heroCenterY = hr.top + (window.scrollY || 0) + hr.height / 2;
      var navCenterY = nr.top + nr.height / 2;
      travel = Math.max(1, heroCenterY - navCenterY);

      var largeFs = parseFloat(getComputedStyle(heroTitle).fontSize) || 24;
      var compactFs = Math.min(18.5, Math.max(15.5, largeFs * 0.68));
      var natW = navTitle.scrollWidth || navTitle.offsetWidth || 240;
      var availW = Math.max(140, nr.width - 108);
      targetScale = Math.min(1, compactFs / largeFs, availW / natW);

      nav.style.setProperty('--title-travel', travel.toFixed(2) + 'px');
      nav.style.setProperty('--title-target-scale', targetScale.toFixed(4));
      lastDockState = '';

      if (useSda) {
        var tr = travel.toFixed(1) + 'px';
        navTitle.style.animationRange = '0px ' + tr;
        if (navBg) navBg.style.animationRange = (travel * 0.14).toFixed(1) + 'px ' + tr;
        var metaEnd = (travel * 0.68).toFixed(1) + 'px';
        if (crest) crest.style.animationRange = '0px ' + metaEnd;
        if (eyebrow) eyebrow.style.animationRange = '0px ' + metaEnd;
      }
    }

    function applyState(dy, sc, glassO, pillO, metaO, metaY) {
      navTitle.style.transform = 'translate3d(-50%, calc(-50% + ' + dy.toFixed(2) + 'px), 0) scale(' + sc.toFixed(4) + ')';
      if (navBg) navBg.style.opacity = glassO.toFixed(3);
      setPillOpacity(pillO.toFixed(3));
      if (crest) {
        crest.style.opacity = metaO.toFixed(3);
        crest.style.transform = 'translate3d(0,' + metaY + 'px,0)';
      }
      if (eyebrow) {
        eyebrow.style.opacity = metaO.toFixed(3);
        eyebrow.style.transform = 'translate3d(0,' + metaY + 'px,0)';
      }
    }

    function sync() {
      if (useSda || !navTitle || !nav) return;
      var rawY = window.scrollY || 0;

      // Under Reduced Motion, snap cleanly between hero and compact navbar with no in-between morph
      if (isReduced) {
        var docked = rawY >= travel * 0.5;
        var nextKey = docked ? 'docked' : 'top';
        if (lastDockState === nextKey) return;
        lastDockState = nextKey;
        if (docked) applyState(0, targetScale, 1, 0, 0, '0');
        else applyState(travel, 1, 0, 1, 1, '0');
        return;
      }

      if (rawY >= travel) {
        if (lastDockState === 'docked') return;
        lastDockState = 'docked';
        applyState(0, targetScale, 1, 0, 0, '-6.00');
        return;
      }

      if (rawY === 0 && lastDockState === 'top') return;

      var y = Math.max(0, rawY);
      var p = clamp01(y / travel);
      var dy = rawY < 0 ? (travel - rawY) : (travel * (1 - p));
      var sc = 1 - (1 - targetScale) * p;
      var metaO = 1 - clamp01(p / 0.68);
      var metaY = (-6 * clamp01(p / 0.68)).toFixed(2);
      var glassO = clamp01((p - 0.14) / 0.86);
      var pillO = 1 - clamp01((p - 0.10) / 0.62);

      lastDockState = rawY === 0 ? 'top' : 'mid';
      applyState(dy, sc, glassO, pillO, metaO, metaY);
    }

    function onLayout() {
      updateMode();
      measure();
      sync();
    }

    if (rmQuery) {
      var onRmChange = function (e) {
        isReduced = !!e.matches;
        onLayout();
      };
      if (rmQuery.addEventListener) rmQuery.addEventListener('change', onRmChange);
      else if (rmQuery.addListener) rmQuery.addListener(onRmChange);
    }

    window.addEventListener('resize', onLayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onLayout);
    onLayout();

    App.header = {
      measure: onLayout,
      sync: sync,
      isUsingSda: function () { return useSda; },
      setForceFallback: function (flag) {
        forceFallback = !!flag;
        onLayout();
      }
    };
  }

  App.initHeader = initHeader;
})(typeof window !== 'undefined' ? window : globalThis);
