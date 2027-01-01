(function (root) {
  'use strict';

  var App = (root.DomApp = root.DomApp || {});

  /* ---- Pure Helpers & Formatting ---- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function num(c) {
    var n = parseInt(c, 10);
    return isNaN(n) ? 0 : n;
  }

  function fmt(c) {
    if (c === '' || c == null) return '';
    var w = String(c).match(/^([0-9]+)[+]([0-9]+D)$/);
    if (w) return '$' + w[1] + ' + ' + w[2];
    if (/D$/.test(c)) return String(c);
    if (/P$/.test(c)) return (c === 'P' ? 'P' : '$' + String(c).replace('P', '+P'));
    return '$' + c;
  }

  function canon(n) {
    if (n === 'Harem') return 'Farm';
    return n;
  }

  function alphaSets(list) {
    return list.slice().sort(function (a, b) { return a.localeCompare(b); });
  }

  function costParts(c) {
    var s = String(c.cost || ''), n = parseInt(s, 10);
    if (isNaN(n)) n = 0;
    var pureDebt = /D/.test(s) && s.indexOf('+') < 0 ? 1 : 0;
    return { debt: pureDebt, n: n, pot: /P/.test(s) ? 1 : 0 };
  }

  function cmpCost(a, b) {
    var A = costParts(a), B = costParts(b);
    return A.debt - B.debt || A.n - B.n || A.pot - B.pot || a.name.localeCompare(b.name);
  }

  function whenFull(t) {
    if (t == null || t === '') return '';
    var d = new Date(t);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }

  function when(t, nowMs) {
    if (t == null || t === '') return '';
    var d = new Date(t);
    var ms = d.getTime();
    if (isNaN(ms)) return '';
    var now = typeof nowMs === 'number' ? nowMs : Date.now();
    var diff = now - ms;
    var nowDate = new Date(now);

    if (diff < 0) {
      return d.toLocaleDateString(undefined, d.getFullYear() === nowDate.getFullYear()
        ? { month: 'short', day: 'numeric' }
        : { month: 'short', day: 'numeric', year: 'numeric' });
    }
    if (diff < 60 * 1000) return 'Just now';
    if (diff < 60 * 60 * 1000) return Math.floor(diff / (60 * 1000)) + 'm ago';
    if (diff < 24 * 60 * 60 * 1000) {
      var hrs = Math.floor(diff / (60 * 60 * 1000));
      return hrs + 'h ago';
    }

    var startToday = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime();
    var startThen = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    var calDays = Math.round((startToday - startThen) / (24 * 60 * 60 * 1000));
    if (calDays <= 1) return 'Yesterday';
    if (calDays < 14) return calDays + ' days ago';

    return d.toLocaleDateString(undefined, d.getFullYear() === nowDate.getFullYear()
      ? { month: 'short', day: 'numeric' }
      : { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function whenHtml(t) {
    var rel = when(t);
    if (!rel) return '';
    var full = whenFull(t);
    var d = new Date(t);
    var iso = isNaN(d.getTime()) ? '' : d.toISOString();
    return '<time datetime="' + esc(iso) + '" title="' + esc(full) + '">' + esc(rel) + '</time>';
  }

  /* ---- PRNG & Utilities ---- */
  function mk(s) {
    var a = s >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function shuffleArr(arr, rng) {
    var a = arr.slice();
    var rand = typeof rng === 'function' ? rng : Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function cloneSnap(snap) {
    try { return JSON.parse(JSON.stringify(snap)); } catch (e) { return snap; }
  }

  function newId(prefix) {
    return (prefix || 'h') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function preview(t) {
    var a = String(t || '').split(', ').filter(Boolean);
    if (a.length <= 4) return a.join(', ');
    return a.slice(0, 4).join(', ') + '…';
  }

  function histKey(h) {
    var cs = h.snap && h.snap.K ? h.snap.K.join('\n') : String(h.t || '');
    var ls = h.snap && h.snap.LS ? h.snap.LS.map(function (x) { return x.name + (x.note ? ' ' + x.note : ''); }).join('\n') : '';
    return String(h.s || '') + '\0' + cs + '\0' + ls;
  }

  /* ---- Lookup Maps (O(1) Card & Landscape Access) ---- */
  function buildIndexes(DD) {
    var cardByName = Object.create(null);
    var landByName = Object.create(null);
    if (DD && Array.isArray(DD.cards)) {
      for (var i = 0; i < DD.cards.length; i++) {
        cardByName[DD.cards[i].name] = DD.cards[i];
      }
    }
    if (DD && Array.isArray(DD.lands)) {
      for (var j = 0; j < DD.lands.length; j++) {
        landByName[DD.lands[j].name] = DD.lands[j];
      }
    }
    return { cardByName: cardByName, landByName: landByName };
  }

  /* ---- SVG Icons ---- */
  var SVG = {
    reroll: '<svg class="svg-ico xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>',
    lock: '<svg class="svg-ico sm" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    unlock: '<svg class="svg-ico sm" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.4-2"/></svg>',
    more: '<svg class="svg-ico sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>',
    swap: '<svg class="svg-ico sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 16V4m0 0L3 8m4-4l4 4"/><path d="M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>',
    ban: '<svg class="svg-ico sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/></svg>',
    check: '<svg class="svg-ico xs" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    copy: '<svg class="svg-ico xs" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    sun: '<svg class="svg-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg class="svg-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    auto: '<svg class="svg-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16V4z" fill="currentColor" stroke="none"/></svg>',
    crown: '<svg class="svg-ico sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 18h20l-2-10-4.5 4L12 5l-3.5 7L4 8l-2 10z"/></svg>'
  };

  /* ---- Browser / DOM Helpers ---- */
  function $(id) {
    return typeof document !== 'undefined' ? document.getElementById(id) : null;
  }

  function reducedMotion() {
    return typeof window !== 'undefined' && !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  var DD = root.DOM_DATA || null;
  var idx = buildIndexes(DD);

  function findCard(name) {
    var cn = canon(name);
    return idx.cardByName[cn] || null;
  }

  function findLand(name) {
    return idx.landByName[name] || null;
  }

  function findCardMeta(name) {
    return findCard(name) || findLand(name) || null;
  }

  function isAtk(c) {
    var SPLIT = (DD && DD.SPLIT) || {};
    return !!(c && (c.types.indexOf('K') >= 0 || (SPLIT[c.name] && SPLIT[c.name].atk)));
  }

  function tyStr(t) {
    var TY = (DD && DD.TY) || {};
    return String(t || '').split('').map(function (x) { return TY[x]; }).filter(Boolean).join(' - ');
  }

  function barColor(c, isL) {
    var DIV = (DD && DD.DIV) || {};
    var LC = (DD && DD.LC) || {};
    var DC = (DD && DD.DC) || {};
    return DIV[(isL ? LC[c.kind] : DC[c.name]) || 'white'];
  }

  function gi(s) {
    var ICF = (DD && DD.ICF) || {};
    if (!ICF[s]) return '';
    return '<img class="ic" data-s="' + esc(s) + '" src="Icons/' + encodeURIComponent(ICF[s]) + '" alt="" onerror="icoFail(this)">';
  }

  function ci(c) {
    if (!c) return '';
    var comp = String(c).match(/^([0-9]+)\+([0-9]+)D$/);
    if (comp) {
      return '<img class="co" src="Icons/180px-Coin' + comp[1] + '.png" alt="$' + comp[1] + '" onerror="coFail(this)">' +
        '<img class="co" src="Icons/Debt' + comp[2] + '.png" alt="' + comp[2] + 'D" onerror="coFail(this)">';
    }
    var m = String(c).match(/^([0-9]*)([+*]?)([PD]?)$/);
    if (!m) return '';
    var n = m[1], pl = m[2], t = m[3], f = '';
    if (t === 'D' && n !== '') f = 'Debt' + n + '.png';
    else if (n !== '' && pl === '+') f = '180px-Coin' + n + 'plus.png';
    else if (n !== '' && pl === '*') f = '180px-Coin' + n + 'star.png';
    else if (n !== '') f = '180px-Coin' + n + '.png';
    if (!f && t !== 'P') return '';
    var o = '';
    if (f) o += '<img class="co" src="Icons/' + f + '" alt="" onerror="coFail(this)">';
    if (t === 'P') o += '<img class="co" src="Icons/111px-Potion.png" alt="P" onerror="coFail(this)">';
    return o;
  }

  // Single-pass symbol replacer — avoids re-matching "Debt" inside inserted <img> tags
  function symHtml(s) {
    return esc(s).replace(/\$(\d+)|\b(\d+) Debt\b|\bDebt\b|\bPotion\b|\bSun\b|\bVP\b/g, function (match, coin, debtNum) {
      if (coin !== undefined) {
        return '<img class="sym" src="Icons/180px-Coin' + coin + '.png" alt="$' + coin + '" onerror="this.replaceWith(document.createTextNode(this.alt))">';
      }
      if (debtNum !== undefined) {
        return '<img class="sym" src="Icons/Debt.png" alt="Debt"> ' + debtNum;
      }
      if (match === 'Debt') return '<img class="sym" src="Icons/Debt.png" alt="Debt"> Debt';
      if (match === 'Potion') return '<img class="sym" src="Icons/111px-Potion.png" alt="Potion"> Potion';
      if (match === 'Sun') return '<img class="sym" src="Icons/Sun.png" alt="Sun"> Sun';
      if (match === 'VP') return '<img class="sym" src="Icons/162px-VP.png" alt="VP"> VP';
      return match;
    });
  }

  if (typeof window !== 'undefined') {
    window.icoFail = function (el) {
      var GL = (DD && DD.GL) || {};
      var sp = document.createElement('span');
      sp.textContent = GL[el.getAttribute('data-s')] || '';
      if (el.parentNode) el.parentNode.replaceChild(sp, el);
    };
    window.coFail = function (el) {
      var p = el.parentNode;
      if (!p) return;
      p.className = 'cost';
      p.textContent = p.getAttribute('data-c') || '';
    };
  }

  function landBaseKey(l) {
    if (!l) return '';
    return l.name + (l.kind === 'Trait' && l.note ? '|' + l.note : '');
  }

  function isChangedFromBase(item, isL, baseK, baseLS) {
    if (!item) return false;
    if (isL) {
      if (!Array.isArray(baseLS) || !baseLS.length) return false;
      return baseLS.indexOf(landBaseKey(item)) < 0;
    }
    if (!Array.isArray(baseK) || !baseK.length) return false;
    return baseK.indexOf(canon(item.name)) < 0;
  }

  function hasBaseChanges(K, LS, baseK, baseLS) {
    if (Array.isArray(baseK) && baseK.length) {
      if (K.length !== baseK.length) return true;
      for (var i = 0; i < K.length; i++) {
        if (baseK.indexOf(canon(K[i].name)) < 0) return true;
      }
    }
    if (Array.isArray(baseLS) && baseLS.length) {
      if (LS.length !== baseLS.length) return true;
      for (var j = 0; j < LS.length; j++) {
        if (baseLS.indexOf(landBaseKey(LS[j])) < 0) return true;
      }
    }
    return false;
  }

  /* ---- Shared App State ---- */
  App.state = {
    bootTime: Date.now(),
    K: [],
    LS: [],
    baseK: [],
    baseLS: [],
    changeKinds: {},
    locked: {},
    banned: {},
    bannedVer: 0,
    notes: [],
    cur: '',
    setName: '',
    setChanged: 0,
    setPin: null,
    setupPicks: {},
    picked: '',
    kSort: 'cost',
    themePref: 'auto',
    playerNames: ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6'],
    parties: [],
    activePartyId: '',
    matches: [],
    lastBackupAt: 0,
    gamesSinceBackup: 0,
    storagePersisted: null,
    idbReady: false,
    H: [],
    S: [],
    activeHist: null,
    saveSeq: 1,
    seedPinned: false,
    rnd: null,
    dealNext: false,
    dealSeq: 0,
    flipName: '',
    flipNames: [],
    flipBack: false,
    undoPack: null,
    undoHold: false,
    lastDeletedMatch: null,
    lastDeletedParty: null
  };

  var Core = {
    esc: esc,
    num: num,
    fmt: fmt,
    canon: canon,
    alphaSets: alphaSets,
    costParts: costParts,
    cmpCost: cmpCost,
    when: when,
    whenFull: whenFull,
    whenHtml: whenHtml,
    mk: mk,
    hash: hash,
    shuffleArr: shuffleArr,
    cloneSnap: cloneSnap,
    newId: newId,
    preview: preview,
    histKey: histKey,
    landBaseKey: landBaseKey,
    isChangedFromBase: isChangedFromBase,
    hasBaseChanges: hasBaseChanges,
    buildIndexes: buildIndexes,
    cardByName: idx.cardByName,
    landByName: idx.landByName,
    findCard: findCard,
    findLand: findLand,
    findCardMeta: findCardMeta,
    isAtk: isAtk,
    tyStr: tyStr,
    barColor: barColor,
    gi: gi,
    ci: ci,
    symHtml: symHtml,
    SVG: SVG,
    $: $,
    reducedMotion: reducedMotion
  };

  App.data = DD;
  App.core = Core;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Core;
  }
})(typeof window !== 'undefined' ? window : globalThis);
