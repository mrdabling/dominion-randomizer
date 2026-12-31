(function () {
  var bootTime = Date.now();
  var DD = window.DOM_DATA;
  if (!DD) return;

  var D = DD.D, GL = DD.GL, ICF = DD.ICF, E2 = DD.E2, DIV = DD.DIV, DC = DD.DC, LC = DD.LC, L = DD.L;
  var TY = DD.TY, TN = DD.TN, TD = DD.TD, GD = DD.GD, OMEN = DD.OMEN, LIAISON = DD.LIAISON;
  var EXTRA = DD.EXTRA, HARSH = DD.HARSH, COMPLEX = DD.COMPLEX, SIMPLE = DD.SIMPLE;
  var TPLAY = DD.TPLAY, DELAY = DD.DELAY, QUICKLAND = DD.QUICKLAND, STDSETS = DD.STDSETS;
  var ALS = DD.ALS, SPLIT = DD.SPLIT, HL = DD.HL, RULE_GROUPS = DD.RULE_GROUPS;
  var RULE_RELATED = DD.RULE_RELATED, FATE_CARDS = DD.FATE_CARDS, DOOM_CARDS = DD.DOOM_CARDS;
  var BOONS = DD.BOONS, HEXES = DD.HEXES, LOOT = DD.LOOT, cards = DD.cards, lands = DD.lands;

  function $(id) { return document.getElementById(id); }

  window.onerror = function (m, src, line, col, err) {
    var msg = String(m || '');
    if (/^(Uncaught )?Script error\.?$/.test(msg) && !src && !line && !err) return;
    $('err').textContent = 'Error: ' + msg;
  };

  /* ---- SVG Icons ---- */
  var SVG = {
    reroll: '<svg class="svg-ico xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>',
    lock: '<svg class="svg-ico sm" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    unlock: '<svg class="svg-ico sm" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.4-2"/></svg>',
    more: '<svg class="svg-ico sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>',
    swap: '<svg class="svg-ico sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 16V4m0 0L3 8m4-4l4 4"/><path d="M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>',
    book: '<svg class="svg-ico sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    ban: '<svg class="svg-ico sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/></svg>',
    check: '<svg class="svg-ico xs" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    copy: '<svg class="svg-ico xs" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    table: '<svg class="svg-ico xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>',
    sun: '<svg class="svg-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg class="svg-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    auto: '<svg class="svg-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16V4z" fill="currentColor" stroke="none"/></svg>',
    crown: '<svg class="svg-ico sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 18h20l-2-10-4.5 4L12 5l-3.5 7L4 8l-2 10z"/></svg>'
  };

  /* ---- Helpers & Formatting ---- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }
  function gi(s) {
    if (!ICF[s]) return '';
    return '<img class="ic" data-s="' + esc(s) + '" src="Icons/' + encodeURIComponent(ICF[s]) + '" alt="" onerror="icoFail(this)">';
  }
  window.icoFail = function (el) {
    var sp = document.createElement('span');
    sp.textContent = GL[el.getAttribute('data-s')] || '';
    el.parentNode.replaceChild(sp, el);
  };
  window.coFail = function (el) {
    var p = el.parentNode;
    if (!p) return;
    p.className = 'cost';
    p.textContent = p.getAttribute('data-c') || '';
  };

  function ci(c) {
    if (!c) return '';
    // Support compound costs like Wedding (4+3D)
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

  function barColor(c, isL) {
    return DIV[(isL ? LC[c.kind] : DC[c.name]) || 'white'];
  }
  function num(c) {
    var n = parseInt(c, 10);
    return isNaN(n) ? 0 : n;
  }
  function fmt(c) {
    if (c === '') return '';
    var w = String(c).match(/^([0-9]+)[+]([0-9]+D)$/);
    if (w) return '$' + w[1] + ' + ' + w[2];
    if (/D$/.test(c)) return c;
    if (/P$/.test(c)) return (c === 'P' ? 'P' : '$' + c.replace('P', '+P'));
    return '$' + c;
  }
  function canon(n) {
    if (n === 'Harem') return 'Farm';
    if (n === 'Sauna' || n === 'Avanto') return 'Sauna/Avanto';
    return n;
  }
  function isAtk(c) {
    return c.types.indexOf('K') >= 0 || !!(SPLIT[c.name] && SPLIT[c.name].atk);
  }
  function tyStr(t) {
    return t.split('').map(function (x) { return TY[x]; }).filter(Boolean).join(' - ');
  }
  function cnt(k, t) { return k.filter(function (c) { return c.tags.indexOf(t) >= 0; }).length; }
  function mn(a, b) { return Math.min(a, b); }
  function att(k) { return k.filter(isAtk).length; }
  function alphaSets(list) { return list.slice().sort(function (a, b) { return a.localeCompare(b); }); }
  function reducedMotion() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* ---- Genre Scoring ---- */
  var picked = '';
  function activeGenre() {
    return $('genre').value === 'Surprise Me' ? (picked || 'Any (pure random)') : $('genre').value;
  }
  function showG() {
    var e = $('gdesc');
    if (!e) return;
    var g = $('genre').value;
    e.textContent = (GD[g] || '') + (g === 'Surprise Me' && picked ? ' Picked: ' + picked + '.' : '');
  }

  function extraSetup(c) { return /[PD]/.test(c.cost) || /[LFOSJWZ]/.test(c.types) || !!SPLIT[c.name] || EXTRA.indexOf(c.name) >= 0; }
  function harshAtk(c) { return HARSH.indexOf(c.name) >= 0 || (c.tags.indexOf('c') >= 0 && isAtk(c)); }
  function complexCard(c) { return COMPLEX.indexOf(c.name) >= 0 || (extraSetup(c) && SIMPLE.indexOf(c.name) < 0); }
  function simpleCard(c) { return SIMPLE.indexOf(c.name) >= 0 && !harshAtk(c); }
  function isTreasure(c) { return c.types.indexOf('T') >= 0; }
  function treasurePlay(c) { return TPLAY.indexOf(c.name) >= 0 && !isTreasure(c); }
  function cheapCard(c) { var v = num(c.cost); return v > 0 && v <= 4 && !/[PD]/.test(c.cost); }
  function openBuy(c) { var v = num(c.cost); return v >= 2 && v <= 4 && String(c.cost).indexOf('P') < 0; }
  function longCard(c) { return c.types.indexOf('D') >= 0 || DELAY.indexOf(c.name) >= 0; }

  var G = {
    'Any (pure random)': function () { return 0; },
    'Engine': function (k) {
      var v = cnt(k, 'v'), d = cnt(k, 'd'), a = att(k), want = hash((cur || '') + '|engine-atk') % 3 === 0;
      return mn(v, 3) * 3 + mn(d, 3) * 3 + mn(cnt(k, 'b'), 2) * 2.5 + mn(cnt(k, 't'), 2) * 2 + (want ? (a === 1 ? 3 : a === 0 ? -2 : -(a - 1) * 4) : (a ? -a * 2 : 1));
    },
    'Big Money+': function (k) {
      return mn(cnt(k, 'p') + att(k), 3) * 3 + mn(cnt(k, '$'), 4) * 1.5 - cnt(k, 'v') * 2 - (cnt(k, 'm') ? 3 : 0);
    },
    'Attack-heavy': function (k) {
      var a = att(k), s = a >= 4 && a <= 5 ? 18 : a === 3 || a === 6 ? 11 : a > 6 ? 11 - (a - 6) * 5 : a * 3;
      return s + mn(cnt(k, 'c'), 2) * 2 + (cnt(k, 't') || cnt(k, 'r') ? 6 : -10);
    },
    'Peaceful': function (k) {
      return -att(k) * 10 - cnt(k, 'c') * 6 + mn(cnt(k, 'v'), 2) + mn(cnt(k, 'd'), 2) + mn(cnt(k, 'g'), 2);
    },
    'Trash & Build': function (k) {
      return mn(cnt(k, 't'), 4) * 3 + mn(cnt(k, 'g'), 3) * 2 + (cnt(k, 'd') ? 2 : 0) - mn(cnt(k, 'c'), 2);
    },
    'Curse Fest': function (k) {
      return mn(cnt(k, 'c'), 3) * 5 + mn(cnt(k, 'j'), 2) * 2 + mn(cnt(k, 't'), 3) * 2 + mn(cnt(k, 'r'), 2) * 2;
    },
    'Alt-VP / Gardens-style': function (k) {
      return mn(cnt(k, 'x'), 3) * 4 + mn(cnt(k, 'b'), 2) * 3 + mn(cnt(k, 'g'), 3) * 2 + mn(cnt(k, 'd'), 2);
    },
    'Villages & Multipliers': function (k) {
      var m = cnt(k, 'm'), v = cnt(k, 'v');
      return mn(m, 2) * 4 + mn(v, 3) * 2 + mn(cnt(k, 'd'), 3) * 2 + (m && v ? 4 : -4);
    },
    'Sloggy / Draw-light': function (k) {
      return -mn(cnt(k, 'd'), 3) * 3 - mn(cnt(k, 'v'), 3) * 2 + mn(cnt(k, 'c'), 3) * 3 + mn(att(k), 4) * 2 + mn(cnt(k, 'j'), 2) * 2;
    },
    'Quick Setup': function (k) {
      return k.filter(function (c) { return !extraSetup(c); }).length * 3 - k.filter(extraSetup).length * 9 + mn(cnt(k, 'd'), 2);
    },
    'Beginner Friendly': function (k) {
      return k.filter(simpleCard).length * 4 - k.filter(function (c) { return !simpleCard(c); }).length * 4 - k.filter(harshAtk).length * 10 - k.filter(complexCard).length * 6 + mn(cnt(k, 'd'), 2) * 2 + mn(cnt(k, '$'), 2) * 2 + mn(cnt(k, 'v'), 2);
    },
    'Treasure Hunt': function (k) {
      return mn(k.filter(isTreasure).length, 4) * 4 + mn(k.filter(treasurePlay).length, 3) * 3 + mn(cnt(k, 'b'), 2) * 2;
    },
    'Pile Race': function (k) {
      return mn(k.filter(cheapCard).length, 6) * 2 + mn(cnt(k, 'b'), 3) * 4 + mn(cnt(k, 'g'), 3) * 4 + mn(cnt(k, 'v'), 2);
    },
    'Long Game': function (k) {
      return mn(k.filter(longCard).length, 5) * 3 + mn(cnt(k, '$'), 3) * 2 + mn(cnt(k, 'd'), 3) * 2 + mn(cnt(k, 't'), 2);
    }
  };

  function canSupport(g) {
    var p = pool(), n = $('size').value * 1;
    if (p.length < n) return false;
    if (g === 'Engine') return p.some(function (c) { return c.tags.indexOf('v') >= 0; }) && p.some(function (c) { return c.tags.indexOf('d') >= 0; });
    if (g === 'Attack-heavy') return p.filter(isAtk).length >= 3;
    if (g === 'Peaceful') return p.filter(function (c) { return !isAtk(c) && c.tags.indexOf('c') < 0; }).length >= n;
    if (g === 'Trash & Build') return p.some(function (c) { return c.tags.indexOf('t') >= 0; });
    if (g === 'Curse Fest') return p.some(function (c) { return c.tags.indexOf('c') >= 0; });
    if (g === 'Alt-VP / Gardens-style') return p.some(function (c) { return c.tags.indexOf('x') >= 0; });
    if (g === 'Villages & Multipliers') return p.some(function (c) { return c.tags.indexOf('m') >= 0; }) && p.some(function (c) { return c.tags.indexOf('v') >= 0; });
    if (g === 'Quick Setup') return p.filter(function (c) { return !extraSetup(c); }).length >= n;
    if (g === 'Beginner Friendly') return p.filter(simpleCard).length >= n && (p.some(function (c) { return c.tags.indexOf('d') >= 0; }) || p.some(function (c) { return c.tags.indexOf('$') >= 0; }));
    if (g === 'Treasure Hunt') return p.filter(isTreasure).length >= 3 && p.filter(treasurePlay).length >= 2;
    if (g === 'Pile Race') return p.filter(function (c) { return c.tags.indexOf('b') >= 0; }).length >= 2 && p.filter(function (c) { return c.tags.indexOf('g') >= 0; }).length >= 2 && p.filter(cheapCard).length >= 4;
    if (g === 'Long Game') return p.filter(longCard).length >= 3 && p.some(function (c) { return c.tags.indexOf('$') >= 0; }) && p.some(function (c) { return c.tags.indexOf('d') >= 0; });
    return true;
  }

  /* ---- PRNG ---- */
  var rnd;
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
  function sample(p, n) {
    var a = p.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a.slice(0, n);
  }

  /* ---- Core App State ---- */
  var K = [], LS = [], locked = {}, banned = {}, notes = [];
  var cur = '', setName = '', setChanged = 0, setPin = null, setupPicks = {};
  var kSort = 'cost';
  var themePref = 'auto';
  var myCollection = null; // null = all 17 expansions, or saved preset subset
  var minSetsReq = 1; // internal minimum-expansions requirement (used by Just Play)
  var playerNames = ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6'];
  var parties = [], activePartyId = '', matches = [];
  var lastBackupAt = 0, gamesSinceBackup = 0, storagePersisted = null, idbReady = false;
  var H = [], S = [], activeHist = null, saveSeq = 1;
  var seedPinned = false;
  var lastBan = null;

  function recentNames() {
    var map = {};
    H.slice(0, 3).forEach(function (h) {
      if (h && h.snap && h.snap.K) {
        h.snap.K.forEach(function (n) { map[canon(n)] = 1; });
        (h.snap.LS || []).forEach(function (l) { if (l && l.name) map[l.name] = 1; });
      } else if (h && h.t) {
        String(h.t).split(', ').forEach(function (n) { if (n) map[canon(n)] = 1; });
      }
    });
    return map;
  }

  /* ---- Build Initial Controls ---- */
  var allSetNames = alphaSets(Object.keys(D));
  $('sets').innerHTML = allSetNames.map(function (s) {
    var ed = E2.indexOf(s) >= 0 ? '<span class="ed-pill">2e</span>' : '';
    return '<label class="set-tile on"><input type="checkbox" class="sc" value="' + esc(s) + '" checked>' +
      gi(s) +
      '<span class="set-name">' + esc(s) + ed + '</span>' +
      '<span class="set-chk" aria-hidden="true">' + SVG.check + '</span></label>';
  }).join('');

  $('genre').innerHTML = Object.keys(G).concat(['Surprise Me']).map(function (g) {
    return '<option>' + esc(g) + '</option>';
  }).join('');

  $('legend').innerHTML = Object.keys(TN).map(function (k) {
    return '<span class="chip"><b>' + esc(TN[k]) + '</b> ' + esc(TD[k]) + '</span>';
  }).join('');

  function syncCountSelects() {
    var max = Object.keys(D).length;
    ['jpcount', 'rcount'].forEach(function (id) {
      var el = $(id);
      var prev = parseInt(el.value, 10) || 3;
      var html = '';
      for (var i = 1; i <= max; i++) {
        html += '<option value="' + i + '"' + (i === Math.min(prev, max) ? ' selected' : '') + '>' + i + '</option>';
      }
      el.innerHTML = html;
    });
  }
  syncCountSelects();

  function syncSetTiles() {
    [].forEach.call(document.querySelectorAll('#sets .set-tile'), function (lab) {
      var inp = lab.querySelector('.sc');
      lab.classList.toggle('on', !!(inp && inp.checked));
    });
  }

  function syncCollectionUI() {
    var hasCustom = !!(myCollection && myCollection.length && myCollection.length < Object.keys(D).length);
    $('usecol').hidden = !hasCustom;
    $('resetcol').hidden = !hasCustom;
    $('colstatus').textContent = hasCustom
      ? (myCollection.length + ' of ' + Object.keys(D).length + ' expansions saved')
      : ('All ' + Object.keys(D).length + ' expansions');
  }

  function sel() {
    return [].slice.call(document.querySelectorAll('.sc:checked')).map(function (c) { return c.value; });
  }
  function pool() {
    var s = sel();
    return cards.filter(function (c) {
      return s.indexOf(c.set) >= 0 && !banned[c.name] && !($('noattack').checked && isAtk(c));
    });
  }
  function score(k, recMap) {
    var f = (G[activeGenre()] || G['Any (pure random)'])(k), n = $('size').value * 1;
    var sets = {};
    k.forEach(function (c) { sets[c.set] = 1; });
    var ns = Object.keys(sets).length;
    var pen = ns < minSetsReq ? -50 : 0;
    if ($('evenmix').checked) pen -= Math.abs(ns - mn(sel().length, n)) * 2;
    if ($('cheap').checked) {
      var ch = k.filter(function (c) { var v = num(c.cost); return v >= 2 && v <= 3 && !/[PD]/.test(c.cost); }).length;
      if (ch < 2) pen -= 30;
    }
    if ($('norecent').checked) {
      var rec = recMap || recentNames();
      k.forEach(function (c) { if (!locked[c.name] && rec[c.name]) pen -= 14; });
    }
    if (activeGenre() !== 'Any (pure random)') {
      var ob = k.filter(openBuy).length;
      if (ob < 2) pen -= 24;
      else pen += mn(ob, 3);
    }
    return f + pen;
  }
  function poolHas(t) { return pool().some(function (c) { return c.tags.indexOf(t) >= 0; }); }
  function poolAtk() { return pool().filter(isAtk).length; }

  function issues(k) {
    var g = activeGenre(), out = [], sets = {};
    k.forEach(function (c) { sets[c.set] = 1; });
    if ($('genre').value === 'Surprise Me' && !picked) {
      out.push('Surprise Me could not find a genre this pool fully supports, so the kingdom is as close as the cards allow.');
    }
    var ns = Object.keys(sets).length;
    if (minSetsReq > 1 && ns < minSetsReq) out.push('This kingdom uses ' + ns + ' expansion' + (ns == 1 ? '' : 's') + ' out of ' + minSetsReq + ' selected.');
    if ($('cheap').checked) {
      var ch = k.filter(function (c) { var v = num(c.cost); return v >= 2 && v <= 3 && !/[PD]/.test(c.cost); }).length;
      if (ch < 2) out.push('Need 2+ cheap cards is on, but this kingdom has only ' + ch + '.');
    }
    if ($('noattack').checked && att(k)) out.push('No Attacks is on, but this kingdom still has an Attack.');
    if (g === 'Engine' && (!cnt(k, 'v') || !cnt(k, 'd'))) out.push('Engine wants at least one Village and one Draw card.');
    if (g === 'Big Money+' && cnt(k, 'v') > 2) out.push('Big Money+ prefers few Villages.');
    if (g === 'Big Money+' && cnt(k, 'm')) out.push('Big Money+ prefers no multipliers.');
    if (g === 'Attack-heavy' && att(k) < 3) out.push('Attack-heavy wants at least 3 Attacks. This pool can supply ' + poolAtk() + '.');
    if (g === 'Attack-heavy' && att(k) > 5) out.push('Attack-heavy prefers about 4 or 5 Attacks. This kingdom has ' + att(k) + '.');
    if (g === 'Attack-heavy' && !cnt(k, 't') && !cnt(k, 'r')) out.push('Attack-heavy wants a trasher or a defense card. This pool has ' + (pool().some(function (c) { return c.tags.indexOf('t') >= 0 || c.tags.indexOf('r') >= 0; }) ? 'some' : 'none') + '.');
    if (g !== 'Any (pure random)') {
      var ob = k.filter(openBuy).length;
      if (ob < 2) out.push('This genre prefers at least 2 cheap opening cards that do not need a Potion. This kingdom has ' + ob + '. This pool can supply ' + pool().filter(openBuy).length + '.');
    }
    if (g === 'Peaceful' && (att(k) || cnt(k, 'c'))) out.push('Peaceful wants no Attacks and no Curse-givers.');
    if (g === 'Trash & Build' && !cnt(k, 't')) out.push('Trash & Build wants at least one Trasher.');
    if (g === 'Curse Fest' && !cnt(k, 'c')) out.push('Curse Fest wants at least one Curser. This pool has ' + (poolHas('c') ? 'some' : 'none') + '.');
    if (g === 'Alt-VP / Gardens-style' && !cnt(k, 'x')) out.push('Alt-VP wants at least one Alt-VP card. This pool has ' + (poolHas('x') ? 'some' : 'none') + '.');
    if (g === 'Villages & Multipliers' && (!cnt(k, 'm') || !cnt(k, 'v'))) out.push('Villages & Multipliers wants a Village and a Multiplier. This pool has ' + (poolHas('m') ? 'a multiplier' : 'no multiplier') + '.');
    if (g === 'Sloggy / Draw-light' && cnt(k, 'd') > 3) out.push('Sloggy prefers little draw.');
    if (g === 'Quick Setup') {
      var xs = k.filter(extraSetup);
      if (xs.length) out.push('Quick Setup wants no extra piles, tokens, or mats. These cards need extra setup: ' + xs.map(function (c) { return c.name; }).join(', ') + '.');
    }
    if (g === 'Beginner Friendly') {
      var hs = k.filter(harshAtk), sm = k.filter(simpleCard).length;
      if (hs.length) out.push('Beginner Friendly avoids harsh Attacks. This kingdom still has ' + hs.map(function (c) { return c.name; }).join(', ') + '.');
      if (sm < k.length) out.push('Beginner Friendly wants only simple cards. This kingdom has ' + sm + ' simple cards out of ' + k.length + '.');
      if (!cnt(k, 'd') && !cnt(k, '$')) out.push('Beginner Friendly wants a clear way to build, such as draw or money.');
    }
    if (g === 'Treasure Hunt') {
      var tr = k.filter(isTreasure).length, tp = k.filter(treasurePlay).length;
      if (tr < 3) out.push('Treasure Hunt wants at least 3 special Treasures. This pool can supply ' + pool().filter(isTreasure).length + '.');
      if (tp < 2) out.push('Treasure Hunt wants at least 2 cards that interact with Treasures. This pool can supply ' + pool().filter(treasurePlay).length + '.');
    }
    if (g === 'Pile Race') {
      if (cnt(k, 'b') < 2) out.push('Pile Race wants at least 2 cards with +Buy. This pool can supply ' + pool().filter(function (c) { return c.tags.indexOf('b') >= 0; }).length + '.');
      if (cnt(k, 'g') < 2) out.push('Pile Race wants at least 2 gainers. This pool can supply ' + pool().filter(function (c) { return c.tags.indexOf('g') >= 0; }).length + '.');
      if (k.filter(cheapCard).length < 4) out.push('Pile Race wants at least 4 cheap cards.');
    }
    if (g === 'Long Game') {
      if (k.filter(longCard).length < 3) out.push('Long Game wants at least 3 Duration or later-payoff cards. This pool can supply ' + pool().filter(longCard).length + '.');
      if (!cnt(k, '$')) out.push('Long Game wants at least one money card.');
      if (!cnt(k, 'd')) out.push('Long Game wants at least one draw card.');
      if ($('lcount').value * 1 > 0 && sel().indexOf('Renaissance') >= 0 && !LS.some(function (l) { return l.kind === 'Project'; })) {
        out.push('Long Game wants a Project when Renaissance and Landscapes are available.');
      }
    }
    return out;
  }

  function showWarn(msg) {
    $('warn').textContent = msg || '';
    var d = $('dockwarn');
    d.textContent = msg || '';
    d.hidden = !msg;
    d.classList.toggle('on', !!msg);
  }
  function fail(msg) {
    if (!sel().length) msg = 'Select at least one expansion.';
    showWarn(msg + (K.length ? ' The previous kingdom is still shown.' : ''));
    return false;
  }

  /* ---- Generation & Landscapes ---- */
  function gen(seedStr) {
    var typed = $('seed').value.trim();
    var s = seedStr || (seedPinned && typed ? typed : Math.random().toString(36).slice(2, 8));
    cur = s;
    rnd = mk(hash(s));
    picked = '';
    setName = '';
    setChanged = 0;
    setPin = null;
    setupPicks = {};

    if ($('genre').value === 'Surprise Me') {
      var opts = Object.keys(G).filter(function (g) { return g !== 'Any (pure random)' && canSupport(g); });
      picked = opts.length ? opts[Math.floor(rnd() * opts.length)] : '';
      showG();
      showOpts();
    }

    var p = pool(), n = $('size').value * 1;
    if (p.length < n) {
      return fail('Select more expansions or lower Kingdom size (need at least ' + n + ' cards, this pool has ' + p.length + ').');
    }

    var dropped = [];
    Object.keys(locked).forEach(function (name) {
      if (!p.some(function (c) { return c.name == name; })) {
        delete locked[name];
        dropped.push(name);
      }
    });

    var keep = K.filter(function (c) { return locked[c.name] && p.some(function (x) { return x.name == c.name; }); });
    if (keep.length > n) keep = keep.slice(0, n);
    var rest = p.filter(function (c) { return keep.indexOf(c) < 0; });
    var best = null, bs = -1e9, m = n - keep.length;
    if (m > rest.length) return fail('Not enough unlocked cards left to fill the kingdom.');

    var recMap = $('norecent').checked ? recentNames() : null;
    for (var r = 0; r < 8; r++) {
      var k = keep.concat(sample(rest, m)), sc = score(k, recMap);
      for (var it = 0; it < 400 && m > 0; it++) {
        var i = keep.length + Math.floor(rnd() * m);
        var c = rest[Math.floor(rnd() * rest.length)];
        if (k.indexOf(c) >= 0) continue;
        var k2 = k.slice();
        k2[i] = c;
        var s2 = score(k2, recMap);
        if (s2 >= sc) { k = k2; sc = s2; }
      }
      if (sc > bs) { bs = sc; best = k; }
    }

    K = best;
    pickLand();
    setup();
    dealNext = true;
    render();
    hist();

    var warn = issues(K);
    if (dropped.length) {
      warn.unshift('Unlocked ' + dropped.join(', ') + ' because ' + (dropped.length == 1 ? 'it is' : 'they are') + ' not in the current card pool.');
    }
    showWarn(warn.join(' '));
    $('seed').value = '';
    seedPinned = false;
    showOpts();
    save();
    showH();
    scrollKingdom();
    return true;
  }

  function pickLand() {
    var s = sel(), n = $('lcount').value * 1;
    var lp = lands.filter(function (l) { return s.indexOf(l.set) >= 0 && !banned[l.name]; });
    var kinds = lp.filter(function (l) { return l.kind != 'Prophecy' && l.kind != 'Trait' && l.kind != 'Ally'; });
    var g = activeGenre();
    var avoid = $('norecent').checked ? Object.keys(recentNames()) : [];

    if (g === 'Quick Setup') kinds = kinds.filter(function (l) { return l.kind === 'Way'; });
    if (g === 'Long Game') {
      var proj = kinds.filter(function (l) { return l.kind === 'Project'; });
      if (n > 0 && proj.length) {
        LS = takeLand(proj, 1, avoid).concat(takeLand(kinds.filter(function (l) { return l.kind !== 'Project'; }), n - 1, avoid));
        kinds = null;
      }
    }
    if (kinds) LS = takeLand(kinds, Math.min(n, kinds.length), avoid);
    if (g === 'Quick Setup' && LS.length < n) {
      var rest = lp.filter(function (l) { return l.kind != 'Prophecy' && l.kind != 'Trait' && l.kind != 'Ally' && LS.indexOf(l) < 0; });
      LS = LS.concat(takeLand(rest, n - LS.length, avoid));
    }

    var hasOmen = K.some(function (c) { return OMEN.indexOf(c.name) >= 0; });
    if (hasOmen && s.indexOf('Rising Sun') >= 0 && !LS.some(function (l) { return l.kind == 'Prophecy'; })) {
      LS.unshift(takeLand(lp.filter(function (l) { return l.kind == 'Prophecy'; }), 1, avoid)[0]);
    }
    if (K.some(function (c) { return LIAISON.indexOf(c.name) >= 0; })) {
      var al = lp.filter(function (l) { return l.kind == 'Ally'; });
      if (al.length) LS.unshift(takeLand(al, 1, avoid)[0]);
    }
    if (s.indexOf('Plunder') >= 0 && n > 0 && rnd() < 0.4) {
      var tr = lp.filter(function (l) { return l.kind == 'Trait'; });
      var t = takeLand(tr, 1, avoid)[0];
      var tgt = sample(K.filter(function (c) { return c.types.indexOf('A') >= 0; }), 1)[0];
      if (t && tgt) {
        t = Object.assign({}, t);
        t.note = 'on ' + tgt.name;
        LS.push(t);
      }
    }
    LS = LS.filter(Boolean);
  }

  function landPool() {
    var s = sel();
    return lands.filter(function (l) { return s.indexOf(l.set) >= 0 && !banned[l.name]; });
  }
  function traitTarget(except) {
    var acts = K.filter(function (c) { return c.types.indexOf('A') >= 0 && c.name !== except; });
    return acts.length ? sample(acts, 1)[0] : null;
  }
  function syncLand() {
    var s = sel(), lp = landPool(), used = LS.map(function (l) { return l.name; });
    var hasOmen = K.some(function (c) { return OMEN.indexOf(c.name) >= 0; });
    if (hasOmen && s.indexOf('Rising Sun') >= 0) {
      if (!LS.some(function (l) { return l.kind == 'Prophecy'; })) {
        var pr = sample(lp.filter(function (l) { return l.kind == 'Prophecy' && used.indexOf(l.name) < 0; }), 1)[0];
        if (pr) { LS.unshift(pr); used.push(pr.name); }
      }
    } else {
      LS = LS.filter(function (l) { return l.kind != 'Prophecy'; });
    }
    var hasLiaison = K.some(function (c) { return LIAISON.indexOf(c.name) >= 0; });
    if (hasLiaison) {
      if (!LS.some(function (l) { return l.kind == 'Ally'; })) {
        var al = sample(lp.filter(function (l) { return l.kind == 'Ally' && used.indexOf(l.name) < 0; }), 1)[0];
        if (al) LS.unshift(al);
      }
    } else {
      LS = LS.filter(function (l) { return l.kind != 'Ally'; });
    }
    LS = LS.map(function (l) {
      if (l.kind != 'Trait') return l;
      var target = (l.note || '').replace(/^on /, '');
      if (target && K.some(function (c) { return c.name == target && c.types.indexOf('A') >= 0; })) return l;
      var tgt = traitTarget();
      if (!tgt) return null;
      var copy = Object.assign({}, l);
      copy.note = 'on ' + tgt.name;
      return copy;
    }).filter(Boolean);
  }
  function optionalLand() {
    return LS.filter(function (l) { return l.kind != 'Prophecy' && l.kind != 'Trait' && l.kind != 'Ally'; });
  }
  function takeLand(list, n, avoid) {
    if (n <= 0 || !list.length) return [];
    var fresh = list.filter(function (l) { return avoid.indexOf(l.name) < 0; });
    var pickedL = sample(fresh, Math.min(n, fresh.length));
    if (pickedL.length < n) {
      var rest = list.filter(function (l) {
        return pickedL.every(function (x) { return x.name != l.name; }) && fresh.every(function (x) { return x.name != l.name; });
      });
      pickedL = pickedL.concat(sample(rest, n - pickedL.length));
    }
    return pickedL;
  }
  function canRerollAllLand() {
    if (!K.length || !LS.length) return false;
    var used = LS.map(function (l) { return l.name; });
    return landPool().some(function (l) { return used.indexOf(l.name) < 0; });
  }
  function showLandBtn() {
    var on = LS.length > 0;
    $('lhead').hidden = !on;
    if (!on) return;
    var btn = $('rerolland');
    btn.disabled = !canRerollAllLand();
    btn.title = btn.disabled ? 'No other landscape in the selected expansions can replace these.' : '';
  }
  function buildLand(n, avoid, keepTrait) {
    var s = sel(), lp = landPool(), g = activeGenre();
    var recAvoid = $('norecent').checked ? avoid.concat(Object.keys(recentNames())) : avoid;
    var kinds = lp.filter(function (l) { return l.kind != 'Prophecy' && l.kind != 'Trait' && l.kind != 'Ally'; });
    var next = [];
    if (g === 'Quick Setup') {
      next = takeLand(kinds.filter(function (l) { return l.kind === 'Way'; }), n, recAvoid);
      if (next.length < n) {
        var rest = kinds.filter(function (l) { return next.every(function (x) { return x.name != l.name; }); });
        next = next.concat(takeLand(rest, n - next.length, recAvoid));
      }
    } else if (g === 'Long Game') {
      var proj = kinds.filter(function (l) { return l.kind === 'Project'; });
      if (n > 0 && proj.length) {
        next = takeLand(proj, 1, recAvoid).concat(takeLand(kinds.filter(function (l) { return l.kind !== 'Project'; }), n - 1, recAvoid));
      } else {
        next = takeLand(kinds, n, recAvoid);
      }
    } else {
      next = takeLand(kinds, n, recAvoid);
    }
    var used = next.map(function (l) { return l.name; });
    if (K.some(function (c) { return OMEN.indexOf(c.name) >= 0; }) && s.indexOf('Rising Sun') >= 0) {
      var pr = takeLand(lp.filter(function (l) { return l.kind == 'Prophecy' && used.indexOf(l.name) < 0; }), 1, recAvoid)[0];
      if (pr) { next.unshift(pr); used.push(pr.name); }
    }
    if (K.some(function (c) { return LIAISON.indexOf(c.name) >= 0; })) {
      var al = takeLand(lp.filter(function (l) { return l.kind == 'Ally' && used.indexOf(l.name) < 0; }), 1, recAvoid)[0];
      if (al) next.unshift(al);
    }
    if (keepTrait && s.indexOf('Plunder') >= 0) {
      var t = takeLand(lp.filter(function (l) { return l.kind == 'Trait'; }), 1, recAvoid)[0];
      var tgt = traitTarget();
      if (t && tgt) {
        t = Object.assign({}, t);
        t.note = 'on ' + tgt.name;
        next.push(t);
      }
    }
    return next.filter(Boolean);
  }
  function bestReplacement(i) {
    var p = pool().filter(function (c) { return K.indexOf(c) < 0; });
    if (!p.length) return null;
    var recMap = $('norecent').checked ? recentNames() : null;
    var best = -1e9, ties = [];
    p.forEach(function (c) {
      var k = K.slice();
      k[i] = c;
      var sc = score(k, recMap);
      if (sc > best + 1e-9) { best = sc; ties = [c]; }
      else if (Math.abs(sc - best) <= 1e-9) ties.push(c);
    });
    return sample(ties, 1)[0];
  }

  /* ---- Setup Checklist & Special Auto-Picks ---- */
  var setupMemo = { key: '' };
  function setupKey() {
    return cur + '|' + K.map(function (c) { return c.name; }).join(',') + '|' +
      LS.map(function (l) { return l.name + (l.note || ''); }).join(',') + '|' +
      $('plat').value + '|' + $('shel').value + '|' + sel().join(',');
  }
  function pickLink(name) {
    return '<button type="button" class="pick-link" data-pick-rule="' + esc(name) + '">' + esc(name) + '</button>';
  }
  function rerollCtl(kind) {
    return '<span class="setup-ctl"><button type="button" class="s pick-reroll" data-reroll-pick="' + kind + '" aria-label="Reroll ' + kind + '">' + SVG.reroll + ' Reroll</button></span>';
  }
  function unusedForSetup(filterFn, excludeList) {
    var s = sel(), ex = excludeList || [];
    var used = {};
    K.forEach(function (c) { used[c.name] = 1; });
    ex.forEach(function (n) { if (n) used[n] = 1; });
    function ok(x) {
      return !used[x.name] && !banned[x.name] && x.name.indexOf('(split)') < 0 && x.name.indexOf('/') < 0 && filterFn(x);
    }
    var fromSel = cards.filter(function (x) { return s.indexOf(x.set) >= 0 && ok(x); });
    return fromSel.length ? fromSel : cards.filter(ok);
  }
  function otherPickedNames(skipKey) {
    var out = [];
    ['bane', 'ferry', 'boat', 'mouse', 'army'].forEach(function (k) {
      if (k !== skipKey && setupPicks[k]) out.push(setupPicks[k]);
    });
    return out;
  }
  function rollSpecialPick(kind, avoidCurrent) {
    var prev = setupPicks[kind];
    var avoid = avoidCurrent && prev ? [prev] : [];
    var ex = otherPickedNames(kind).concat(avoid);
    function pickFrom(list) {
      if (!list.length && avoid.length) list = unusedForSetup(function () { return true; }, otherPickedNames(kind));
      return list.length ? sample(list, 1)[0].name : '';
    }
    if (kind === 'bane') {
      var listB = unusedForSetup(function (x) { var v = num(x.cost); return v >= 2 && v <= 3 && !/[PD+]/.test(x.cost); }, ex);
      if (!listB.length && avoid.length) listB = unusedForSetup(function (x) { var v = num(x.cost); return v >= 2 && v <= 3 && !/[PD+]/.test(x.cost); }, otherPickedNames(kind));
      return listB.length ? sample(listB, 1)[0].name : '';
    }
    if (kind === 'ferry') {
      var listF = unusedForSetup(function (x) { var v = num(x.cost); return v >= 3 && v <= 4 && !/[PD]/.test(x.cost); }, ex);
      if (!listF.length && avoid.length) listF = unusedForSetup(function (x) { var v = num(x.cost); return v >= 3 && v <= 4 && !/[PD]/.test(x.cost); }, otherPickedNames(kind));
      return listF.length ? sample(listF, 1)[0].name : '';
    }
    if (kind === 'boat') {
      var listBt = unusedForSetup(function (x) { return num(x.cost) === 5 && !/[PD]/.test(x.cost) && x.types.indexOf('A') >= 0 && x.types.indexOf('D') < 0; }, ex);
      if (!listBt.length && avoid.length) listBt = unusedForSetup(function (x) { return num(x.cost) === 5 && !/[PD]/.test(x.cost) && x.types.indexOf('A') >= 0 && x.types.indexOf('D') < 0; }, otherPickedNames(kind));
      return listBt.length ? sample(listBt, 1)[0].name : '';
    }
    if (kind === 'mouse') {
      var listM = unusedForSetup(function (x) { var v = num(x.cost); return v >= 2 && v <= 3 && !/[PD]/.test(x.cost) && x.types.indexOf('A') >= 0; }, ex);
      if (!listM.length && avoid.length) listM = unusedForSetup(function (x) { var v = num(x.cost); return v >= 2 && v <= 3 && !/[PD]/.test(x.cost) && x.types.indexOf('A') >= 0; }, otherPickedNames(kind));
      return listM.length ? sample(listM, 1)[0].name : '';
    }
    if (kind === 'boons') {
      return sample(BOONS, 3);
    }
    if (kind === 'obelisk') {
      var acts = K.filter(function (x) { return x.types.indexOf('A') >= 0 && (!avoidCurrent || x.name !== prev); });
      if (!acts.length) acts = K.filter(function (x) { return x.types.indexOf('A') >= 0; });
      return acts.length ? sample(acts, 1)[0].name : '';
    }
    if (kind === 'army') {
      var listA = unusedForSetup(function (x) { return isAtk(x); }, ex);
      if (!listA.length && avoid.length) listA = unusedForSetup(function (x) { return isAtk(x); }, otherPickedNames(kind));
      return listA.length ? sample(listA, 1)[0].name : '';
    }
    if (kind === 'bmDeck') {
      var cand = unusedForSetup(function () { return true; }, otherPickedNames('bmDeck'));
      if (cand.length < 15) {
        var allUnused = cards.filter(function (x) {
          return !K.some(function (k) { return k.name === x.name; }) && x.name.indexOf('(split)') < 0 && x.name.indexOf('/') < 0 && !banned[x.name];
        });
        cand = allUnused;
      }
      return sample(cand, Math.min(20, cand.length)).map(function (c) { return c.name; });
    }
    return pickFrom([]);
  }

  function rerollSetupPick(kind) {
    rnd = mk(hash((cur || 'pick') + Math.random()));
    var next = rollSpecialPick(kind, true);
    if (!next || (Array.isArray(next) && !next.length)) return;
    setupPicks[kind] = next;
    if (kind === 'bmDeck') {
      setupPicks.bmHand = [];
      setupPicks.bmBought = [];
    }
    var prevKey = currentKey();
    setup();
    renderChecklist();
    touchHist(prevKey);
    save();
    showToast('Rerolled setup pick.');
  }

  function setup() {
    if (typeof rnd != 'function') rnd = mk(hash(cur || 'setup'));
    notes = [];
    var n = K.length, s = sel(), pl = $('players').value * 1 || 4;
    var c = function (x) { return K.filter(function (y) { return y.set == x; }).length; };
    var memoKey = setupKey(), reuse = setupMemo.key === memoKey;
    function add(k, t) { notes.push({ c: k, t: t }); }
    function inK(x) { return K.some(function (k) { return k.name == x; }); }
    function inL(x) { return LS.some(function (l) { return l.name == x; }); }
    function aK(a) { return a.filter(inK); }
    function aL(a) { return a.filter(inL); }
    function jn(a) { return a.join(', '); }
    function nm(a) { return a.map(function (x) { return x.name; }); }

    var cg = nm(K.filter(function (x) { return x.tags.indexOf('c') >= 0; }));
    aL(['Circle of Witches']).forEach(function (x) { cg.push(x + ' (Ally)'); });
    if (inL('Cursed')) cg.push('Cursed (Trait)');
    add('p', '<b>Curses:</b> ' + 10 * (pl - 1) + ' in the Supply (10 per player beyond the first).' + (cg.length ? ' Curse-givers in this game: ' + jn(cg) + '.' : ''));

    var vp = pl == 2 ? 8 : 12, kv = nm(K.filter(function (x) { return x.types.indexOf('V') >= 0; }));
    add('p', '<b>Victory piles:</b> ' + vp + ' Estate, ' + vp + ' Duchy, ' + vp + ' Province' + (kv.length ? ', and ' + vp + ' of each Kingdom Victory card: ' + jn(kv) : '') + '.');
    add('s', pl >= 5 ? '<b>Game end:</b> the game ends when the Province pile is empty or any 4 Supply piles are empty.' : '<b>Game end:</b> the game ends when the Province pile is empty or any 3 Supply piles are empty.');

    var pc = nm(K.filter(function (x) { return /P/.test(x.cost); }));
    if (pc.length) add('p', '<b>Potions:</b> add the Potion pile (16) to the Supply. Cards that cost Potions: ' + jn(pc) + '.');

    var pm = $('plat').value, useP = false;
    if (s.indexOf('Prosperity') >= 0) {
      if (pm == 'on') useP = true;
      else if (pm == 'auto' && c('Prosperity')) useP = reuse ? setupMemo.useP : rnd() < c('Prosperity') / n;
    }
    if (useP) add('p', '<b>Platinum &amp; Colony:</b> add Platinum (12) and Colony (' + (pl == 2 ? 8 : 12) + ') to the Supply' + (pm == 'on' ? ' (always-on setting).' : ' (rolled from your Prosperity share).'));

    var sm = $('shel').value, useS = false;
    if (s.indexOf('Dark Ages') >= 0) {
      if (sm == 'on') useS = true;
      else if (sm == 'auto' && c('Dark Ages')) useS = reuse ? setupMemo.useS : rnd() < c('Dark Ages') / n;
    }
    if (useS) add('s', '<b>Shelters:</b> each player starts with Hovel, Necropolis and Overgrown Estate instead of 3 Estates' + (sm == 'on' ? ' (always-on setting).' : ' (rolled from your Dark Ages share).'));

    var lo = nm(K.filter(function (x) { return x.types.indexOf('L') >= 0; }));
    if (lo.length) add('p', '<b>Ruins:</b> ' + 10 * (pl - 1) + ' cards (10 per player beyond the first) drawn from Abandoned Mine, Ruined Library, Ruined Market, Ruined Village and Survivors, shuffled with the top card face up. Needed by ' + jn(lo) + '.');

    var sp = aK(['Bandit Camp', 'Marauder', 'Pillage']);
    if (sp.length) add('p', '<b>Spoils:</b> 15 Spoils cards (not in the Supply). Needed by ' + jn(sp) + '.');
    if (inK('Hermit')) add('p', '<b>Madman:</b> 10 Madmen (not in the Supply), for Hermit.');
    if (inK('Urchin')) add('p', '<b>Mercenary:</b> 10 Mercenaries (not in the Supply), for Urchin.');
    if (inK('Knights')) add('p', '<b>Knights:</b> 10 different Knights, shuffled face down with the top card face up.');
    if (inK('Rats')) add('p', '<b>Rats:</b> the pile has 20 cards, not 10.');
    if (inK('Castles')) add('p', '<b>Castles:</b> ' + (pl == 2 ? 8 : 12) + ' cards, sorted by cost with the cheapest on top.');

    var es = nm(K.filter(function (x) { return x.set == 'Empires' && x.name.indexOf('/') >= 0; }));
    if (es.length) add('p', '<b>Empires split piles:</b> ' + jn(es) + '. Five of each card, the cheaper card on top.');
    K.filter(function (x) { return x.name.indexOf(' (split)') >= 0; }).forEach(function (x) {
      var b = x.name.replace(' (split)', '');
      add('p', '<b>' + b + ' pile (Allies):</b> 16 cards, 4 each of ' + ALS[b] + ', in that order with the cheapest on top.');
    });
    if (inK('Sauna/Avanto')) add('p', '<b>Sauna/Avanto:</b> one split pile, 5 Saunas on top and 5 Avantos underneath.');

    if (inK('Ferryman')) {
      if (!setupPicks.ferry || K.some(function (k) { return k.name === setupPicks.ferry; })) {
        setupPicks.ferry = (setPin && setPin.ferry) || rollSpecialPick('ferry', false);
      }
      add('s', '<b>Ferryman:</b> set aside ' + (setupPicks.ferry ? pickLink(setupPicks.ferry) + ' pile' : 'an unused $3–$4 pile') + '. Gain one when you gain a Ferryman.' + (setupPicks.ferry ? rerollCtl('ferry') : ''));
    } else delete setupPicks.ferry;

    if (inK('Riverboat')) {
      if (!setupPicks.boat || K.some(function (k) { return k.name === setupPicks.boat; })) {
        setupPicks.boat = (setPin && setPin.boat) || rollSpecialPick('boat', false);
      }
      add('s', '<b>Riverboat:</b> set aside ' + (setupPicks.boat ? pickLink(setupPicks.boat) : 'an unused $5 non-Duration Action') + '.' + (setupPicks.boat ? rerollCtl('boat') : ''));
    } else delete setupPicks.boat;

    if (inK('Joust')) add('p', '<b>Rewards:</b> Joust needs the Rewards pile: Coronet, Courser, Demesne, Housecarl, Huge Turnip and Renown, 1 of each (not in the Supply).');
    if (inK('Page')) add('p', '<b>Page line:</b> 5 Pages in the Supply, plus 5 each of Treasure Hunter, Warrior, Hero and Champion next to the Supply.');
    if (inK('Peasant')) add('p', '<b>Peasant line:</b> 5 Peasants in the Supply, plus 5 each of Soldier, Fugitive, Disciple and Teacher next to the Supply.');

    var hg = aK(['Cavalry', 'Groom', 'Hostelry', 'Livery', 'Paddock', 'Scrap', 'Sleigh', 'Supplies']).concat(aL(['Ride', 'Stampede', 'Bargain', 'Demand', 'Way of the Horse']));
    if (hg.length) add('p', '<b>Horses:</b> add the Horse pile (not in the Supply). Used by ' + jn(hg) + '.');

    var plu = K.some(function (x) { return x.set == 'Plunder'; }) || LS.some(function (l) { return l.set == 'Plunder'; });
    if (plu) add('p', '<b>Loot:</b> shuffle the 30 Loot cards (15 types, 2 each) face down outside the Supply. Needed if any card, Event or Trait in this game gains Loot (most Plunder cards do).');

    var fate = nm(K.filter(function (x) { return x.types.indexOf('F') >= 0; }));
    var doom = nm(K.filter(function (x) { return x.types.indexOf('O') >= 0; }));
    if (fate.length) add('p', '<b>Boons:</b> shuffle the 12 Boons into a face-down deck. Fate cards: ' + jn(fate) + '.');
    if (doom.length) add('p', '<b>Hexes:</b> shuffle the 12 Hexes into a face-down deck. Doom cards: ' + jn(doom) + '.');
    if (doom.length || inK('Fool')) add('p', '<b>States:</b> ' + (doom.length ? 'put Deluded, Envious and Miserable (Twice Miserable on the back) near the Supply, for the Hexes. ' : '') + (inK('Fool') ? 'Fool also needs Lost in the Woods.' : ''));

    var imp = aK(["Devil's Workshop", 'Tormentor', 'Exorcist']), ghost = aK(['Exorcist', 'Cemetery']), sp2 = [];
    if (imp.length) sp2.push('Imp (' + jn(imp) + ')');
    if (ghost.length) sp2.push('Ghost (' + jn(ghost) + ')');
    if (inK('Exorcist')) sp2.push("Will-o'-Wisp (Exorcist)");
    if (sp2.length) add('p', '<b>Spirit piles (not in the Supply):</b> ' + jn(sp2) + '.');
    if (inK('Leprechaun')) add('p', '<b>Wish:</b> add the Wish pile, for Leprechaun.');
    if (inK('Vampire')) add('p', '<b>Bat:</b> add the Bat pile, for Vampire.');
    if (inK('Necromancer')) add('s', '<b>Zombies:</b> put Zombie Apprentice, Zombie Mason and Zombie Spy in the trash before the game, for Necromancer.');

    if (inK('Druid')) {
      if (!setupPicks.boons || !setupPicks.boons.length) {
        setupPicks.boons = (setPin && setPin.boons) ? setPin.boons.slice() : rollSpecialPick('boons', false);
      }
      add('s', '<b>Druid:</b> set aside 3 Boons face up: ' + setupPicks.boons.map(pickLink).join(' ') + rerollCtl('boons'));
    } else delete setupPicks.boons;

    var hl = aK(Object.keys(HL));
    if (hl.length) add('s', '<b>Heirlooms:</b> each of the ' + pl + ' players swaps one starting Copper for: ' + hl.map(function (x) { return HL[x] + ' (' + x + ')'; }).join(', ') + '.');

    if (inK('Black Market')) {
      if (!setupPicks.bmDeck || !setupPicks.bmDeck.length) {
        setupPicks.bmDeck = rollSpecialPick('bmDeck', false);
        setupPicks.bmHand = [];
        setupPicks.bmBought = [];
      }
      var bmTotal = setupPicks.bmDeck.length + (setupPicks.bmHand ? setupPicks.bmHand.length : 0);
      add('s', '<b>Black Market:</b> ' + bmTotal + '-card deck ready to draw from in-app. <span class="setup-ctl"><button type="button" class="s bm-open-btn" data-open-bm="1">Open Black Market deck</button></span>');
    } else {
      delete setupPicks.bmDeck;
      delete setupPicks.bmHand;
      delete setupPicks.bmBought;
    }

    if (inK('Young Witch')) {
      if (!setupPicks.bane || K.some(function (k) { return k.name === setupPicks.bane; })) {
        setupPicks.bane = (setPin && setPin.bane) || (reuse && setupMemo.bane ? setupMemo.bane : rollSpecialPick('bane', false));
      }
      if (setupPicks.bane) {
        add('s', '<b>Young Witch Bane:</b> ' + pickLink(setupPicks.bane) + ' (extra $2–$3 Kingdom pile).' + rerollCtl('bane'));
      }
      setupMemo.bane = setupPicks.bane;
    } else delete setupPicks.bane;

    setupMemo.key = memoKey;
    setupMemo.useP = useP;
    setupMemo.useS = useS;

    if (K.some(function (x) { return x.types.indexOf('N') >= 0; })) add('s', '<b>Night cards:</b> after your Buy phase you get a Night phase to play Night cards.');
    var cf = aK(['Candlestick Maker', 'Baker', 'Butcher', 'Footpad', 'Merchant Guild', 'Plaza', 'Ducat', 'Patron', 'Silk Merchant', 'Spices', 'Swashbuckler', 'Villain']).concat(aL(['Exploration', 'Pageant', 'Guildhall']));
    var vg = aK(['Lackeys', 'Acting Troupe', 'Patron', 'Silk Merchant', 'Recruiter', 'Sculptor']).concat(aL(['Exploration', 'Academy']));
    if (cf.length) add('t', '<b>Coffers:</b> each player needs a Coffers mat and coin tokens. Used by ' + jn(cf) + '.' + (inK('Baker') ? ' Baker: each player starts with 1 Coffers token.' : ''));
    if (vg.length) add('t', '<b>Villagers:</b> each player needs a Villagers mat and coin tokens (the same mat can hold both). Used by ' + jn(vg) + '.');
    if (inL('Sinister Plot')) add('t', '<b>Sinister Plot:</b> keep coin tokens handy to put on it.');

    var dd = nm(K.concat(LS).filter(function (x) { return /D/.test(x.cost); })).concat(aK(['Change', 'Craftsman', 'Gold Mine', 'Imperial Envoy', 'Litter', 'Root Cellar', 'Capital']), aL(['Credit', 'Tax', 'Harsh Winter']));
    if (inK('Gladiator/Fortune')) dd.push('Fortune (Gladiator/Fortune)');
    dd = dd.filter(function (x, i) { return dd.indexOf(x) == i; });
    if (dd.length) add('t', '<b>Debt tokens:</b> keep a pool of Debt tokens. Used by ' + jn(dd) + '.');

    var vc = aK(['Bishop', 'Monument', 'Collection', 'Temple', 'Wild Hunt', "Farmers' Market", 'Groundskeeper', 'Chariot Race', 'Sacrifice', 'Patrician/Emporium', 'Encampment/Plunder', 'Castles']).concat(aL(['Salt the Earth', 'Wedding', 'Conquest', 'Triumph', 'Dominate', 'Aqueduct', 'Arena', 'Basilica', 'Baths', 'Battlefield', 'Colonnade', 'Defiled Shrine', 'Labyrinth', 'Mountain Pass', 'Tomb']));
    if (vc.length) add('t', '<b>VP tokens:</b> keep a pool of VP tokens. Used by ' + jn(vc) + '.');

    var T1 = [['+1 Card token', ['Pathfinding']], ['+1 Action token', ['Lost Arts']], ['+1 Buy token', ['Seaway']], ['+$1 token', ['Training']], ['-$2 cost token', ['Ferry']], ['Trashing token', ['Plan']], ['-1 Card token', ['Relic', 'Borrow', 'Raid']], ['-$1 token', ['Bridge Troll', 'Ball']], ['Journey token (starts face up, shared)', ['Ranger', 'Giant', 'Pilgrimage']], ['Estate token', ['Inheritance']]], at = [];
    T1.forEach(function (r) { var m = r[1].filter(function (x) { return inK(x) || inL(x); }); if (m.length) at.push(r[0] + ' (' + jn(m) + ')'); });
    if (inK('Peasant')) at.push('+1 Card, +1 Action, +1 Buy and +$1 tokens (Teacher)');
    if (at.length) add('t', '<b>Adventures tokens:</b> each player takes a set of their own color. Needed: ' + at.join('; ') + '.');

    var tv = nm(K.filter(function (x) { return x.types.indexOf('S') >= 0; }));
    if (inK('Miser')) tv.push('Miser');
    if (inK('Peasant')) tv.push('Teacher');
    if (tv.length) add('t', '<b>Tavern mats:</b> each player needs a Tavern mat. Used by ' + jn(tv) + '.');
    if (inK('Island')) add('t', '<b>Island mat:</b> each player needs an Island mat, for Island.');
    if (inK('Native Village')) add('t', '<b>Native Village mat:</b> each player needs a Native Village mat.');
    var ex = aK(['Bounty Hunter', 'Camel Train', 'Cardinal', 'Coven', 'Displace', 'Gatekeeper', 'Sanctuary', 'Stockpile']).concat(aL(['Banish', 'Invest']));
    if (ex.length) add('t', '<b>Exile mats:</b> each player needs an Exile mat. Used by ' + jn(ex) + '.');

    var af = [];
    [['Border Guard', 'Horn and Lantern'], ['Flag Bearer', 'Flag'], ['Swashbuckler', 'Treasure Chest'], ['Treasurer', 'Key']].forEach(function (r) {
      if (inK(r[0])) af.push(r[1] + ' (' + r[0] + ')');
    });
    if (af.length) add('t', '<b>Artifacts:</b> put these beside the Supply: ' + jn(af) + '.');
    if (LS.some(function (l) { return l.kind == 'Project'; })) add('t', '<b>Project cubes:</b> each player needs 2 cubes in their color to mark the Projects they buy.');
    var al = LS.filter(function (l) { return l.kind == 'Ally'; });
    if (al.length) add('t', '<b>Favors:</b> Ally in play is ' + al[0].name + '. Each player starts with 1 Favor token' + (inK('Importer') ? ' (Importer: 5 Favors instead)' : '') + '. Liaison cards: ' + jn(nm(K.filter(function (x) { return LIAISON.indexOf(x.name) >= 0; }))) + '.');

    LS.filter(function (l) { return l.kind == 'Prophecy'; }).forEach(function (l) {
      var extra = '';
      if (l.name == 'Approaching Army') {
        if (K.length > 10 && setName) {
          extra = ' The extra Attack pile is already included in this kingdom.';
          delete setupPicks.army;
        } else {
          if (!setupPicks.army || K.some(function (k) { return k.name === setupPicks.army; })) {
            setupPicks.army = rollSpecialPick('army', false);
          }
          extra = setupPicks.army
            ? (' Extra Attack pile: ' + pickLink(setupPicks.army) + '.' + rerollCtl('army'))
            : ' Also add an extra Attack card pile to the Supply.';
        }
      }
      add('s', '<b>' + l.name + ' (Prophecy):</b> put ' + [5, 8, 10, 12, 13][pl - 2] + ' Sun tokens on it. Omens in this game: ' + jn(aK(OMEN)) + '.' + extra);
    });
    if (!inL('Approaching Army')) delete setupPicks.army;

    LS.filter(function (l) { return l.kind == 'Trait'; }).forEach(function (l) {
      add('s', '<b>' + l.name + ' (Trait):</b> place it on the ' + (l.note ? l.note.replace('on ', '') : 'chosen') + ' pile.');
    });

    var six = aL(['Arena', 'Basilica', 'Baths', 'Battlefield', 'Colonnade', 'Labyrinth']);
    if (six.length) add('s', '<b>Landmark VP:</b> put ' + 6 * pl + ' VP tokens (6 per player) on each of: ' + jn(six) + '.');
    if (inL('Aqueduct')) add('s', '<b>Aqueduct:</b> put 8 VP tokens on the Silver pile and 8 on the Gold pile.');
    if (inL('Defiled Shrine')) {
      var gt = nm(K.filter(function (x) { return x.types.indexOf('G') >= 0; }));
      add('s', '<b>Defiled Shrine:</b> put 2 VP tokens on each non-Gathering Action Supply pile' + (gt.length ? ' (Gathering piles to skip: ' + jn(gt) + ')' : '') + '.');
    }
    if (inL('Tax')) add('s', '<b>Tax:</b> put 1 Debt token on each Supply pile.');

    if (inL('Obelisk')) {
      if (!setupPicks.obelisk || !K.some(function (k) { return k.name === setupPicks.obelisk && k.types.indexOf('A') >= 0; })) {
        setupPicks.obelisk = rollSpecialPick('obelisk', false);
      }
      add('s', '<b>Obelisk:</b> Obelisk pile is ' + (setupPicks.obelisk ? pickLink(setupPicks.obelisk) + '.' + rerollCtl('obelisk') : 'none (no Action piles in Supply).'));
    } else delete setupPicks.obelisk;

    if (inL('Way of the Mouse')) {
      if (!setupPicks.mouse || K.some(function (k) { return k.name === setupPicks.mouse; })) {
        setupPicks.mouse = (setPin && setPin.mouse) || rollSpecialPick('mouse', false);
      }
      add('s', '<b>Way of the Mouse:</b> set aside ' + (setupPicks.mouse ? pickLink(setupPicks.mouse) : 'an unused $2–$3 Action card') + ' face up next to it.' + (setupPicks.mouse ? rerollCtl('mouse') : ''));
    } else delete setupPicks.mouse;
  }

  /* ---- Card Rendering ---- */
  function cardHtml(c, i, isL) {
    var tg = [c.note || '', c.tags.split('').map(function (t) { return TN[t]; }).filter(Boolean).join(' · ')].filter(Boolean).join(' · ');
    var ty = isL ? c.kind : tyStr(c.types);
    if (!isL && LIAISON.indexOf(c.name) >= 0) ty += (ty ? ' - ' : '') + 'Liaison';
    if (!isL && isAtk(c) && c.types.indexOf('K') < 0) ty += (ty ? ' - ' : '') + 'Attack pile';
    var title = esc(c.name).replace(/\//g, '/<wbr>') + (c.name === 'Farm' ? ' <span class="old">formerly Harem</span>' : '');
    var pile = SPLIT[c.name] ? '<div class="pile">' + esc(SPLIT[c.name].txt) + '</div>' : '';
    var bar = barColor(c, isL), plain = c.name.replace(/ \(split\)$/, '');
    var costHtml = c.cost !== '' ? (function () {
      var k = ci(c.cost);
      return '<span class="cost' + (k ? ' ci' : '') + '" data-c="' + esc(fmt(c.cost)) + '">' + (k || esc(fmt(c.cost))) + '</span>';
    })() : '';
    var isLocked = !isL && !!locked[c.name];
    var lockBtn = isL ? '' : '<button type="button" class="s btn-ico' + (isLocked ? ' locked-on' : '') + '" data-a="lock" data-i="' + i + '" aria-pressed="' + (isLocked ? 'true' : 'false') + '" aria-label="' + (isLocked ? 'Unlock ' : 'Lock ') + esc(plain) + '" title="' + (isLocked ? 'Unlock' : 'Lock') + '">' + (isLocked ? SVG.lock : SVG.unlock) + '</button>';
    var popBtns = '<button type="button" class="s" data-a="swap" data-i="' + i + '" data-l="' + (isL ? 1 : 0) + '">' + SVG.swap + ' Swap ' + (isL ? 'landscape' : 'card') + '…</button>' +
      '<button type="button" class="s" data-a="rules" data-n="' + esc(c.name) + '">' + SVG.book + ' Rules</button>' +
      '<button type="button" class="s danger" data-a="ban" data-i="' + i + '" data-l="' + (isL ? 1 : 0) + '">' + SVG.ban + ' Ban</button>';
    var more = '<div class="menu"><button type="button" class="s btn-ico" data-a="more" data-i="' + i + '" data-l="' + (isL ? 1 : 0) + '" aria-expanded="false" aria-label="More actions for ' + esc(plain) + '" title="More">' + SVG.more + '</button><div class="pop">' + popBtns + '</div></div>';

    return '<div class="card' + (isL ? ' land' : '') + (c.name.indexOf('/') >= 0 ? ' split' : '') + (isLocked ? ' lock' : '') + (bar === '#f3efe6' ? ' bar-white' : '') + '" data-name="' + esc(c.name) + '" role="button" tabindex="0" aria-label="' + esc(plain) + ', open rules" style="border-top-color:' + bar + (dealNext ? ';--n:' + (dealSeq++) : '') + '">' +
      '<div class="hd"><b>' + title + '</b>' + costHtml + '</div>' +
      '<div class="set">' + gi(c.set) + '<span>' + esc(c.set) + '</span></div>' +
      '<div class="ty">' + esc(ty) + '</div>' +
      pile +
      (tg ? '<div class="tags">' + esc(tg) + '</div>' : '') +
      (isLocked ? '<div class="locklab">' + SVG.lock + ' Locked</div>' : '') +
      '<div class="acts">' +
      '<button type="button" class="s btn-reroll" data-a="re" data-i="' + i + '" data-l="' + (isL ? 1 : 0) + '" aria-label="Reroll ' + esc(plain) + '">' + SVG.reroll + ' Reroll</button>' +
      lockBtn + more +
      '</div></div>';
  }

  /* ---- Kingdom DNA Summary Card & Cost Curve ---- */
  function renderDna() {
    if (!K.length) { $('info').innerHTML = ''; return; }
    var label = setName
      ? ('Standard set: ' + setName + (setChanged ? ' (changed)' : ''))
      : (activeGenre() === 'Any (pure random)' ? 'Pure random' : activeGenre());
    var setsCount = Object.keys(K.reduce(function (o, c) { o[c.set] = 1; return o; }, {})).length;
    var stats = [
      ['Villages', cnt(K, 'v')],
      ['Draw', cnt(K, 'd')],
      ['Trash', cnt(K, 't')],
      ['Attacks', att(K)],
      ['+Buy', cnt(K, 'b')],
      ['Sets', setsCount]
    ];

    // Cost curve buckets: $2, $3, $4, $5, $6+, Special (P/D)
    var buckets = [
      { key: '$2', n: 0 },
      { key: '$3', n: 0 },
      { key: '$4', n: 0 },
      { key: '$5', n: 0 },
      { key: '$6+', n: 0 }
    ];
    var spec = 0;
    K.forEach(function (c) {
      if (/[PD]/.test(c.cost)) { spec++; return; }
      var v = num(c.cost);
      if (v <= 2) buckets[0].n++;
      else if (v === 3) buckets[1].n++;
      else if (v === 4) buckets[2].n++;
      else if (v === 5) buckets[3].n++;
      else buckets[4].n++;
    });
    if (spec > 0) buckets.push({ key: 'P/D', n: spec });
    var maxB = Math.max.apply(null, buckets.map(function (b) { return b.n; }).concat([1]));

    var curveHtml = '<div class="cost-curve" aria-label="Kingdom cost distribution"><span class="cc-label">Cost</span><div class="cc-bars">' +
      buckets.map(function (b) {
        var h = b.n ? Math.max(5, Math.round((b.n / maxB) * 20)) : 3;
        return '<div class="cc-col"><span class="cc-cnt' + (b.n ? '' : ' empty') + '">' + b.n + '</span><div class="cc-track"><div class="cc-bar' + (b.n ? '' : ' empty') + '" style="height:' + h + 'px"></div></div><span class="cc-cost">' + b.key + '</span></div>';
      }).join('') +
      '</div></div>';

    var seedBtn = !setName && cur
      ? '<button type="button" class="seed-pill" id="copyseed" title="Tap to copy seed">' + SVG.copy + ' Seed ' + esc(cur) + '</button>'
      : '';

    $('info').innerHTML = '<div class="dna-card">' +
      '<div class="dna-top">' +
      '<div class="dna-meta"><span class="dna-badge">' + esc(label) + '</span>' + seedBtn + '</div>' +
      '</div>' +
      '<div class="dna-stats">' +
      stats.map(function (st) {
        return '<span class="stat-pill' + (st[1] === 0 ? ' zero' : '') + '">' + st[0] + ' <strong>' + st[1] + '</strong></span>';
      }).join('') +
      '</div>' +
      curveHtml +
      '</div>';
  }

  /* ---- Setup Checklist Render ---- */
  function renderChecklist() {
    if (!K.length) {
      $('notes').innerHTML = '<div class="hint">The setup checklist appears after a kingdom is generated.</div>';
      return;
    }
    var GN = { p: 'Piles to add', t: 'Tokens, mats and player items', s: 'Special setup and rules' };
    var html = '<div class="hint">Scaled for ' + ($('players').value || 4) + ' players. Anything not listed here uses the standard Dominion setup.</div>';
    ['p', 't', 's'].forEach(function (cat) {
      var rows = notes.filter(function (x) { return x.c === cat; });
      if (!rows.length) return;
      html += '<h3>' + GN[cat] + '</h3><ul>' + rows.map(function (x) {
        return '<li>' + x.t + '</li>';
      }).join('') + '</ul>';
    });
    $('notes').innerHTML = html;
  }

  /* ---- Sort & Main Render ---- */
  var dealNext = false, dealSeq = 0, flipName = '', flipNames = [], flipBack = false;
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
  function cmpShown(a, b) {
    return kSort === 'set' ? (a.set.localeCompare(b.set) || cmpCost(a, b)) : cmpCost(a, b);
  }
  function shownKingdom() {
    return K.map(function (_, i) { return i; }).sort(function (i, j) { return cmpShown(K[i], K[j]); });
  }
  function syncSort() {
    [].forEach.call(document.querySelectorAll('#ksort button'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-sort') === kSort ? 'true' : 'false');
    });
  }

  function renderGrid() {
    var order = shownKingdom();
    if (kSort !== 'set') {
      return order.map(function (i) { return cardHtml(K[i], i, 0); }).join('');
    }
    var groups = [], bySet = {};
    order.forEach(function (i) {
      var s = K[i].set;
      if (!bySet[s]) { bySet[s] = []; groups.push(s); }
      bySet[s].push(i);
    });
    return groups.map(function (s) {
      var idxs = bySet[s];
      var dots = idxs.map(function (i) {
        return '<span class="sg-dot" style="background:' + barColor(K[i], 0) + '" aria-hidden="true"></span>';
      }).join('');
      var head = '<div class="set-group-head">' +
        '<span class="sg-left">' + gi(s) + '<b>' + esc(s) + '</b></span>' +
        '<span class="sg-right"><span class="sg-dots">' + dots + '</span><span class="sg-cnt">' + idxs.length + (idxs.length === 1 ? ' pile' : ' piles') + '</span></span>' +
        '</div>';
      return head + idxs.map(function (i) { return cardHtml(K[i], i, 0); }).join('');
    }).join('');
  }

  function render() {
    K.sort(cmpCost);
    dealSeq = 0;
    $('grid').innerHTML = renderGrid();
    $('land').innerHTML = LS.map(function (c, i) { return cardHtml(c, i, 1); }).join('');
    showLandBtn();
    $('emptyk').hidden = K.length > 0;
    $('kingacts').hidden = !K.length;
    $('bansec').hidden = !K.length;
    $('setupsec').hidden = !K.length;
    $('ksort').hidden = !K.length;
    syncSort();

    if (dealNext && !reducedMotion()) {
      [].forEach.call(document.querySelectorAll('#grid .card, #land .card'), function (el) { el.classList.add('deal'); });
    }
    if (!reducedMotion()) {
      var flipCls = flipBack ? 'flipback' : 'flipin';
      (flipNames.length ? flipNames : (flipName ? [flipName] : [])).forEach(function (nm) {
        var flipped = document.querySelector('.card[data-name="' + String(nm).replace(/"/g, '') + '"]');
        if (flipped) flipped.classList.add(flipCls);
      });
    }
    dealNext = false;
    flipName = '';
    flipNames = [];
    flipBack = false;

    renderDna();
    renderChecklist();
    showBans();
    save();
  }

  /* ---- Standard Sets ---- */
  function stdExpansions() {
    var seen = [];
    for (var i = 0; i < STDSETS.length; i++) {
      STDSETS[i].e.forEach(function (s) { if (seen.indexOf(s) < 0) seen.push(s); });
    }
    return alphaSets(seen);
  }
  function showStd() {
    var pick = $('stdset').value || 'Adventures';
    var list = STDSETS.filter(function (s) { return !pick || s.e.indexOf(pick) >= 0; }).slice().sort(function (a, b) { return a.n.localeCompare(b.n); });
    $('stdsum').textContent = STDSETS.length + ' rulebook kingdoms';
    $('stdlist').innerHTML = list.map(function (s) {
      var i = STDSETS.indexOf(s);
      return '<button type="button" class="s" data-std="' + i + '"><div class="htop">' + esc(s.n) + '</div><div class="hseed">' + esc(alphaSets(s.e).join(', ')) + '</div><div class="hcards">' + esc(s.k.slice(0, 4).join(', ')) + (s.k.length > 4 ? '…' : '') + '</div></button>';
    }).join('') || '<div class="hint">No standard sets for that expansion.</div>';
  }
  function loadStd(i) {
    var s = STDSETS[i];
    if (!s) return;
    clearJp();
    setChecks(s.e);
    $('size').value = String(s.k.length);
    $('plat').value = s.p ? 'on' : 'auto';
    $('shel').value = s.h ? 'on' : 'auto';
    K = s.k.map(function (n) { return cards.filter(function (c) { return c.name === n; })[0]; }).filter(Boolean);
    LS = (s.l || []).map(function (n) {
      var l = lands.filter(function (c) { return c.name === n; })[0];
      if (!l) return null;
      l = Object.assign({}, l);
      var tr = (s.t || []).filter(function (x) { return x.trait === n; })[0];
      if (tr) l.note = 'on ' + tr.on;
      return l;
    }).filter(Boolean);
    locked = {};
    setName = s.n;
    setChanged = 0;
    setPin = s.u || null;
    setupPicks = {};
    cur = 'rulebook';
    picked = '';
    $('seed').value = '';
    seedPinned = false;
    if (typeof rnd !== 'function') rnd = mk(hash(cur));
    setup();
    dealNext = true;
    render();
    showWarn('');
    hist();
    showOpts();
    showH();
    showS();
    save();
    scrollKingdom();
  }

  /* ---- Sets & Options Summaries ---- */
  function showSets() {
    var s = sel();
    syncSetTiles();
    $('setsum').textContent = s.length ? (s.length + ' of ' + Object.keys(D).length + ' selected') : 'No expansions selected';
  }
  function setChecks(list) {
    [].forEach.call(document.querySelectorAll('.sc'), function (c) { c.checked = list.indexOf(c.value) >= 0; });
    showSets();
  }
  function poolSize(list) {
    return cards.filter(function (c) {
      return list.indexOf(c.set) >= 0 && !banned[c.name] && !($('noattack').checked && isAtk(c));
    }).length;
  }
  function freshSample(list, n) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a.slice(0, n);
  }
  function chooseSets(n) {
    var srcPool = Object.keys(D), need = $('size').value * 1, best = null, bestSize = -1;
    var tries = Math.max(24, srcPool.length * 4);
    if (n > srcPool.length) n = srcPool.length;
    if (n <= 0) return null;
    for (var t = 0; t < tries; t++) {
      var pick = freshSample(srcPool, n), sz = poolSize(pick);
      if (sz > bestSize) { best = pick; bestSize = sz; }
      if (sz >= need) return pick;
    }
    return best;
  }
  function applyRandomSets(n, noteId) {
    var pick = chooseSets(n);
    if (!pick) { $(noteId).textContent = 'Could not pick expansions.'; return null; }
    setChecks(pick);
    return pick;
  }
  function clearJp() { $('jpnote').textContent = ''; }

  function showOpts() {
    var g = $('genre').value;
    var bits = [($('players').value || 4) + ' players', g === 'Surprise Me' && picked ? 'Surprise Me: ' + picked : g, $('size').value + ' cards', $('lcount').value + ($('lcount').value === '1' ? ' landscape' : ' landscapes')];
    var extra = [];
    if ($('plat').value !== 'auto') extra.push('Plat/Colony ' + $('plat').value);
    if ($('shel').value !== 'auto') extra.push('Shelters ' + $('shel').value);
    if ($('evenmix').checked) extra.push('mixed sets');
    if ($('noattack').checked) extra.push('no Attacks');
    if ($('cheap').checked) extra.push('2+ cheap');
    if ($('norecent').checked) extra.push('avoid recent');
    if ($('seed').value.trim()) extra.push('seed ' + $('seed').value.trim());
    $('optsum').textContent = bits.join(' · ') + (extra.length ? ' · ' + extra.join(', ') : '');
  }
  function showBans() {
    var names = Object.keys(banned);
    $('bans').innerHTML = names.length
      ? names.map(function (n) { return '<button type="button" class="s" data-unban="' + esc(n) + '">' + esc(n) + ' ×</button>'; }).join('')
      : 'No banned cards.';
  }

  /* ---- Snapshots & Restore ---- */
  function snapshot() {
    var snap = {
      s: cur,
      K: K.map(function (c) { return c.name; }),
      LS: LS.map(function (l) { return { name: l.name, note: l.note || '' }; }),
      locked: Object.keys(locked),
      warn: $('warn').textContent,
      notes: notes,
      picks: cloneSnap(setupPicks),
      settings: settings()
    };
    if (setName) {
      snap.setName = setName;
      snap.setChanged = setChanged ? 1 : 0;
      if (setPin) snap.setPin = setPin;
    }
    return snap;
  }
  function settings() {
    return {
      sets: sel(),
      genre: $('genre').value,
      picked: picked,
      size: $('size').value,
      lcount: $('lcount').value,
      plat: $('plat').value,
      shel: $('shel').value,
      players: $('players').value,
      evenmix: $('evenmix').checked,
      noattack: $('noattack').checked,
      cheap: $('cheap').checked,
      norecent: $('norecent').checked
    };
  }
  function applySettings(st) {
    if (!st) return;
    if (st.sets) [].forEach.call(document.querySelectorAll('.sc'), function (c) { c.checked = st.sets.indexOf(c.value) >= 0; });
    if (st.genre) $('genre').value = (st.genre === 'Surprise Me' || G[st.genre]) ? st.genre : 'Any (pure random)';
    picked = ($('genre').value === 'Surprise Me' && st.picked && G[st.picked]) ? st.picked : '';
    if (st.size) $('size').value = st.size;
    if (st.lcount) $('lcount').value = st.lcount;
    if (st.plat) $('plat').value = st.plat;
    if (st.shel) $('shel').value = st.shel;
    if (st.players) { $('players').value = st.players; $('jpplayers').value = st.players; }
    if (st.evenmix != null) $('evenmix').checked = !!st.evenmix;
    if (st.noattack != null) $('noattack').checked = !!st.noattack;
    if (st.cheap != null) $('cheap').checked = !!st.cheap;
    if (st.norecent != null) $('norecent').checked = !!st.norecent;
    showG();
    showSets();
    showOpts();
  }
  function restore(snap) {
    if (!snap || !snap.K || !snap.K.map) return false;
    applySettings(snap.settings);
    cur = snap.s || cur;
    $('seed').value = '';
    seedPinned = false;
    if (typeof rnd != 'function') rnd = mk(hash(cur || 'restore'));
    K = snap.K.map(function (n) { n = canon(n); return cards.filter(function (c) { return c.name == n; })[0]; }).filter(Boolean);
    LS = (snap.LS || []).map(function (x) {
      var l = lands.filter(function (c) { return c.name == x.name; })[0];
      if (!l) return null;
      l = Object.assign({}, l);
      if (x.note) l.note = x.note;
      return l;
    }).filter(Boolean);
    locked = {};
    (snap.locked || []).forEach(function (n) { locked[canon(n)] = 1; });
    setName = snap.setName || '';
    setChanged = !!snap.setChanged;
    setPin = snap.setPin || null;
    setupPicks = snap.picks ? cloneSnap(snap.picks) : {};
    if (snap.picks || !(snap.notes && snap.notes.map)) setup();
    else notes = snap.notes;
    render();
    showWarn(snap.warn || '');
    showOpts();
    showH();
    showS();
    return K.length > 0;
  }
  function shareHash() {
    try { return 'k=' + encodeURIComponent(JSON.stringify(snapshot())); } catch (e) { return cur; }
  }

  /* ---- Animations & Rerolls ---- */
  function showSwap(name) {
    flipName = name || '';
    setup();
    render();
    showWarn(issues(K).join(' '));
  }
  var pendingSwapTimer = 0, pendingSwapFlush = null;
  function flushPendingSwap() {
    if (!pendingSwapTimer) return;
    clearTimeout(pendingSwapTimer);
    pendingSwapTimer = 0;
    var fn = pendingSwapFlush;
    pendingSwapFlush = null;
    if (fn) fn();
  }

  function animateSwap(name, apply, outgoing, reverse) {
    flushPendingSwap();
    if (reducedMotion()) { apply(); return; }

    function runFlipAndGlide() {
      pendingSwapTimer = 0;
      pendingSwapFlush = null;
      var before = {};
      [].forEach.call(document.querySelectorAll('#grid .card, #land .card'), function (el) {
        before[el.getAttribute('data-name')] = el.getBoundingClientRect();
      });
      apply();
      [].forEach.call(document.querySelectorAll('#grid .card, #land .card'), function (el) {
        var prev = before[el.getAttribute('data-name')], now = el.getBoundingClientRect();
        if (!prev || !el.animate) return;
        var dx = prev.left - now.left, dy = prev.top - now.top;
        if (dx || dy) {
          el.animate(
            [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }],
            { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
        }
      });
    }

    var outList = !outgoing ? [] : (Array.isArray(outgoing) ? outgoing : [outgoing]);
    var outEls = outList.map(function (nm) {
      return document.querySelector('.card[data-name="' + String(nm).replace(/"/g, '') + '"]');
    }).filter(Boolean);

    if (!outEls.length) {
      runFlipAndGlide();
      return;
    }

    var outCls = reverse ? 'flipout-back' : 'flipout-fwd';
    outEls.forEach(function (el) {
      el.classList.remove('flipin', 'flipback', 'flipout-fwd', 'flipout-back', 'deal');
      void el.offsetWidth;
      el.classList.add(outCls);
    });
    pendingSwapFlush = runFlipAndGlide;
    pendingSwapTimer = setTimeout(runFlipAndGlide, 155);
  }

  function reroll(i, isL, undoMsg) {
    flushPendingSwap();
    armUndo();
    rnd = mk(hash(cur + Math.random()));
    if (isL) {
      if (!LS[i]) return false;
      var oldLandName = LS[i].name;
      var used = LS.map(function (l) { return l.name; });
      var lp = landPool().filter(function (l) { return used.indexOf(l.name) < 0 && l.kind == LS[i].kind; });
      if (activeGenre() === 'Quick Setup' && LS[i].kind != 'Way' && LS[i].kind != 'Ally' && LS[i].kind != 'Prophecy' && LS[i].kind != 'Trait') {
        var ways = landPool().filter(function (l) { return l.kind == 'Way' && used.indexOf(l.name) < 0; });
        if (ways.length) lp = ways;
      }
      if (activeGenre() === 'Long Game' && $('lcount').value * 1 > 0 && sel().indexOf('Renaissance') >= 0 && LS[i].kind != 'Project' && !LS.some(function (l, n) { return n != i && l.kind == 'Project'; })) {
        var proj = landPool().filter(function (l) { return l.kind == 'Project' && used.indexOf(l.name) < 0; });
        if (proj.length) lp = proj;
      }
      if (lp.length) {
        var prevL = currentKey(), next = sample(lp, 1)[0];
        if (next.kind == 'Trait') {
          next = Object.assign({}, next);
          var tgt = traitTarget();
          if (tgt) next.note = 'on ' + tgt.name;
        }
        LS[i] = next;
        if (setName) setChanged = 1;
        animateSwap(next.name, function () { showSwap(next.name); touchHist(prevL); showUndo(undoMsg || 'Landscape rerolled.'); }, [oldLandName], false);
        return true;
      }
      return false;
    }
    var b = bestReplacement(i);
    if (b) {
      var prevK = currentKey();
      var oldCardName = K[i].name;
      delete locked[oldCardName];
      K[i] = b;
      syncLand();
      if (setName) setChanged = 1;
      animateSwap(b.name, function () { showSwap(b.name); touchHist(prevK); showUndo(undoMsg || 'Card rerolled.'); }, [oldCardName], false);
      return true;
    } else {
      undoPack = null;
      showWarn('No other card in the current pool can replace this one.');
      return false;
    }
  }

  function swapSlot(i, isL, replacement) {
    flushPendingSwap();
    armUndo();
    var prev = currentKey();
    if (isL) {
      if (!LS[i] || !replacement) return;
      var oldL = LS[i].name;
      var next = Object.assign({}, replacement);
      if (next.kind === 'Trait') {
        var tgt = traitTarget();
        if (tgt) next.note = 'on ' + tgt.name;
      }
      LS[i] = next;
      if (setName) setChanged = 1;
      animateSwap(next.name, function () { showSwap(next.name); touchHist(prev); showUndo('Swapped in ' + next.name + '.'); }, [oldL], false);
      return;
    }
    if (!K[i] || !replacement) return;
    var oldC = K[i].name;
    delete locked[oldC];
    K[i] = replacement;
    syncLand();
    if (setName) setChanged = 1;
    animateSwap(replacement.name, function () { showSwap(replacement.name); touchHist(prev); showUndo('Swapped in ' + replacement.name + '.'); }, [oldC], false);
  }

  function rerollAllLand() {
    flushPendingSwap();
    if (!canRerollAllLand()) {
      showWarn(LS.length ? 'No other landscape in the selected expansions can replace these.' : '');
      return;
    }
    armUndo();
    rnd = mk(hash(cur + Math.random()));
    var avoid = LS.map(function (l) { return l.name; });
    var next = buildLand(optionalLand().length, avoid, LS.some(function (l) { return l.kind == 'Trait'; }));
    var before = avoid.slice().sort().join('|'), after = next.map(function (l) { return l.name; }).sort().join('|');
    if (!next.length || before === after) {
      showWarn('No other landscape in the selected expansions can replace these.');
      return;
    }
    var prev = currentKey();
    LS = next;
    if (setName) setChanged = 1;
    var nextNames = next.map(function (l) { return l.name; });
    animateSwap(nextNames, function () { flipNames = nextNames.slice(); showSwap(''); touchHist(prev); showUndo('Landscapes rerolled.'); }, avoid, false);
  }

  /* ---- Rules Sheet + Back Stack + Fixed symHtml ---- */
  var ruleStack = [];
  function ruleEntry(name) { return (window.RULES && window.RULES[name]) || null; }

  // Single-pass symbol replacer — avoids re-matching "Debt" inside inserted <img> tags!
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

  function wikiHref(name) {
    var e = ruleEntry(name);
    var page = (e && e.wiki) || name;
    return 'https://wiki.dominionstrategy.com/index.php/' + encodeURIComponent(page.replace(/ /g, '_'));
  }
  function bookHref(e) {
    var url = (e && e.bookUrl) || '';
    if (!url || !e.bookPage || url.indexOf('.pdf') < 0) return url;
    return url + '#page=' + e.bookPage;
  }
  function sourceHtml(name, e) {
    var h = '<p class="src">Sources: <a target="_blank" rel="noopener" href="' + wikiHref(name) + '">' + esc(name) + ' on the Dominion Strategy Wiki</a>';
    if (e && e.bookUrl) {
      var label = e.bookName || 'official rulebook';
      if (e.bookPage) label += ', page ' + e.bookPage;
      h += ' and the <a target="_blank" rel="noopener" href="' + esc(bookHref(e)) + '">' + esc(label) + '</a>';
    }
    return h + '.</p>';
  }
  function findCardMeta(name) {
    return cards.filter(function (c) { return c.name === name; })[0] ||
      lands.filter(function (l) { return l.name === name; })[0] || null;
  }
  function ruleBlock(name) {
    var e = ruleEntry(name);
    var meta = findCardMeta(name);
    var metaHtml = '';
    if (meta) {
      var costB = meta.cost ? (ci(meta.cost) || esc(fmt(meta.cost))) : '';
      var tStr = meta.kind ? meta.kind : tyStr(meta.types);
      metaHtml = '<div class="rule-meta">' + (costB ? '<span class="cost ci">' + costB + '</span>' : '') +
        gi(meta.set) + '<span>' + esc(meta.set) + (tStr ? ' · ' + esc(tStr) : '') + '</span></div>';
    }
    if (!e) {
      return '<section class="now"><h4>' + esc(name) + '</h4>' + metaHtml + '<p>Current official rules for this card are not bundled yet.</p><p class="src">Check the <a target="_blank" rel="noopener" href="' + wikiHref(name) + '">Dominion Strategy Wiki</a> for the published text.</p></section>';
    }
    var h = '<section class="now"><h4>' + esc(name) + '</h4>' + metaHtml + '<p>' + symHtml(e.now) + '</p>';
    if (e.faq && e.faq.length) {
      h += '<h3>Official clarifications</h3><ul>' + e.faq.map(function (x) { return '<li>' + symHtml(x) + '</li>'; }).join('') + '</ul>';
    }
    if (e.errata && e.errata.length) {
      h += '<h3>What changed</h3>' + e.errata.map(function (x) { return '<div class="changed">' + symHtml(x) + '</div>'; }).join('');
    }
    if (e.gap) h += '<p class="src">' + esc(e.gap) + '</p>';
    h += sourceHtml(name, e) + '</section>';
    return h;
  }
  function relatedFor(name) {
    var out = (RULE_RELATED[name] || []).slice();
    if (FATE_CARDS.indexOf(name) >= 0) out = out.concat(BOONS);
    if (DOOM_CARDS.indexOf(name) >= 0) out = out.concat(HEXES, ['Deluded', 'Envious', 'Miserable', 'Twice Miserable']);
    var entry = ruleEntry(name);
    if (entry && /Loot/.test(entry.now || '')) out = out.concat(LOOT);
    return out.filter(function (x, i) { return out.indexOf(x) == i && x != name; });
  }

  function pileCards(name) {
    if (RULE_GROUPS[name]) return RULE_GROUPS[name];
    if (name && name.indexOf('/') >= 0) return name.split('/');
    return null;
  }
  function showRuleTab(i) {
    var tabs = $('rbody').querySelectorAll('[data-ruletab]');
    var panes = $('rbody').querySelectorAll('[data-rulepane]');
    [].forEach.call(tabs, function (b, n) { b.setAttribute('aria-selected', n === i ? 'true' : 'false'); });
    [].forEach.call(panes, function (p, n) { p.hidden = n !== i; });
    $('rbody').scrollTop = 0;
  }

  function renderRulesContent(name) {
    var group = pileCards(name);
    var names = group || [name.replace(/ \(split\)$/, '')];
    $('rtitle').textContent = group ? name.replace(/ \(split\)$/, '') : names[0];
    $('rback').hidden = ruleStack.length <= 1;

    var html = '<p class="src" style="margin-top:0">Current official rules are shown first. Earlier printings are noted only when the official rules changed.</p>';
    if (group) {
      var pile = ruleEntry(name);
      if (pile && pile.now) html += '<p>' + symHtml(pile.now) + '</p>';
      html += '<div class="ruletabs" role="tablist" aria-label="Cards in this pile">' +
        names.map(function (n, idx) {
          return '<button class="s" type="button" role="tab" data-ruletab="' + idx + '" aria-selected="' + (idx ? 'false' : 'true') + '">' + esc(n) + '</button>';
        }).join('') + '</div>';
      names.forEach(function (n, idx) {
        html += '<div class="rulepane" data-rulepane="' + idx + '" role="tabpanel"' + (idx ? ' hidden' : '') + '>' + ruleBlock(n) + '</div>';
      });
    } else {
      html += ruleBlock(names[0]);
    }
    var rel = [];
    names.forEach(function (n) {
      relatedFor(n).forEach(function (r) { if (rel.indexOf(r) < 0) rel.push(r); });
    });
    if (group) {
      relatedFor(name).forEach(function (r) { if (rel.indexOf(r) < 0) rel.push(r); });
    }
    if (rel.length) {
      html += '<h3>Related cards</h3><div class="rel">' + rel.map(function (r) {
        return '<button class="s" type="button" data-rule="' + esc(r) + '">' + esc(r) + '</button>';
      }).join('') + '</div>';
    }
    $('rbody').innerHTML = html;
    $('rbody').scrollTop = 0;
  }

  function openRules(name, push) {
    if (!window.RULES) { showWarn('Rules are still loading.'); return; }
    if (push) ruleStack.push(name);
    else ruleStack = [name];
    renderRulesContent(name);
    openSheet('rmodal');
    $('rclose').focus();
  }
  function closeRules() {
    ruleStack = [];
    closeSheet('rmodal');
  }

  /* ---- Unified Animated iOS Bottom Sheet Engine ---- */
  var sheetReturns = {};
  function anyModalOpen() {
    return !!document.querySelector('.modal.open');
  }
  function openSheet(id) {
    var modal = $(id);
    if (!modal) return;
    if (!modal.classList.contains('open')) sheetReturns[id] = document.activeElement;
    modal.setAttribute('aria-hidden', 'false');
    // Force layout frame so CSS transition runs smoothly
    void modal.offsetWidth;
    modal.classList.add('open');
    document.body.classList.add('rulock');
  }
  function closeSheet(id, focusEl) {
    var modal = $(id);
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (!anyModalOpen()) document.body.classList.remove('rulock');
    var ret = focusEl || sheetReturns[id];
    delete sheetReturns[id];
    if (ret && ret.focus) {
      try { ret.focus(); } catch (e) {}
    }
  }
  function trapSheet(e, id) {
    var modal = $(id);
    if (e.key !== 'Tab' || !modal.classList.contains('open')) return;
    var nodes = [].slice.call(modal.querySelectorAll('button,select,a,input')).filter(function (el) {
      return !el.disabled && !el.hidden && el.offsetParent !== null;
    });
    if (!nodes.length) return;
    var first = nodes[0], last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function bindSheet(id, onClose, scrollSel) {
    var modal = $(id), sheet = modal.querySelector('.sheet');
    if (!sheet) return;
    var startY = 0, startT = 0, dy = 0, dragging = false;

    modal.addEventListener('keydown', function (e) { trapSheet(e, id); });
    modal.addEventListener('click', function (e) { if (e.target === modal) onClose(); });

    sheet.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('button,input,select,a')) return;
      var scroller = scrollSel ? sheet.querySelector(scrollSel) : null;
      var inHeader = e.target.classList.contains('grab') || (e.target.closest && e.target.closest('.top'));
      var atScrollTop = scroller && scroller.contains(e.target) && scroller.scrollTop <= 0;
      if (!inHeader && !atScrollTop) return;
      startY = e.clientY;
      startT = Date.now();
      dy = 0;
      dragging = true;
    });
    sheet.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var delta = e.clientY - startY;
      if (delta <= 0) {
        if (!modal.classList.contains('dragging')) return;
        dy = 0;
      } else {
        if (!modal.classList.contains('dragging')) {
          if (delta < 8) return;
          modal.classList.add('dragging');
          if (sheet.setPointerCapture) { try { sheet.setPointerCapture(e.pointerId); } catch (err) {} }
        }
        dy = delta;
      }
      sheet.style.transform = 'translateY(' + dy + 'px)';
      var fade = Math.max(0.2, 1 - dy / 340);
      modal.style.opacity = String(fade);
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      var wasDragging = modal.classList.contains('dragging');
      modal.classList.remove('dragging');
      sheet.style.transform = '';
      modal.style.opacity = '';
      if (wasDragging) {
        var vel = dy / Math.max(1, Date.now() - startT);
        if (dy > 85 || (dy > 35 && vel > 0.5)) onClose();
      }
      dy = 0;
    }
    sheet.addEventListener('pointerup', endDrag);
    sheet.addEventListener('pointercancel', endDrag);
  }

  /* ---- Card Search & Swap Picker Sheet ---- */
  var searchMode = null; // null = global rules search, or { i, isL } for slot swap
  function buildSearchItems() {
    if (searchMode) {
      if (searchMode.isL) {
        var curL = LS[searchMode.i];
        var usedL = LS.map(function (l) { return l.name; });
        var candL = landPool().filter(function (l) { return usedL.indexOf(l.name) < 0; });
        // Prefer same kind first, then all others
        candL.sort(function (a, b) {
          var sa = curL && a.kind === curL.kind ? 0 : 1;
          var sb = curL && b.kind === curL.kind ? 0 : 1;
          return sa - sb || a.name.localeCompare(b.name);
        });
        return candL.map(function (l) { return { name: l.name, set: l.set, cost: l.cost, sub: l.kind, item: l }; });
      }
      var candK = pool().filter(function (c) { return K.indexOf(c) < 0; }).slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
      return candK.map(function (c) { return { name: c.name, set: c.set, cost: c.cost, sub: tyStr(c.types), item: c }; });
    }
    // Global search: kingdom cards + landscapes + any extra RULES entries (Boons, Hexes, Loot, Prizes, etc.)
    var seen = {};
    var out = [];
    cards.forEach(function (c) {
      seen[c.name] = 1;
      out.push({ name: c.name, set: c.set, cost: c.cost, sub: tyStr(c.types) });
    });
    lands.forEach(function (l) {
      seen[l.name] = 1;
      out.push({ name: l.name, set: l.set, cost: l.cost, sub: l.kind });
    });
    if (window.RULES) {
      Object.keys(window.RULES).forEach(function (k) {
        if (seen[k]) return;
        var e = window.RULES[k];
        out.push({ name: k, set: (e && e.set) || 'Related', cost: '', sub: 'Related card' });
      });
    }
    out.sort(function (a, b) { return a.name.localeCompare(b.name); });
    return out;
  }

  var cachedSearchItems = [];
  function renderSearchList() {
    var q = ($('sinput').value || '').trim().toLowerCase();
    var filtered = q ? cachedSearchItems.filter(function (x) {
      return x.name.toLowerCase().indexOf(q) >= 0 ||
        (x.set && x.set.toLowerCase().indexOf(q) >= 0) ||
        (x.sub && x.sub.toLowerCase().indexOf(q) >= 0);
    }) : cachedSearchItems;

    $('smeta').textContent = searchMode
      ? ('Tap a ' + (searchMode.isL ? 'landscape' : 'card') + ' to swap into this slot (' + filtered.length + ' available).')
      : (filtered.length === 1 ? '1 match. Tap to read official rules.' : (filtered.length + ' cards & landscapes. Tap any to read official rules.'));

    var slice = filtered.slice(0, 60);
    $('slist').innerHTML = slice.map(function (x, idx) {
      var costB = x.cost ? (ci(x.cost) || esc(fmt(x.cost))) : '';
      return '<button type="button" class="s-item" data-sidx="' + idx + '">' +
        '<div class="s-item-main">' +
        '<div class="s-item-name">' + esc(x.name) + '</div>' +
        '<div class="s-item-sub">' + gi(x.set) + '<span>' + esc(x.set) + (x.sub ? ' · ' + esc(x.sub) : '') + '</span></div>' +
        '</div>' +
        (costB ? '<span class="cost ci">' + costB + '</span>' : '') +
        '</button>';
    }).join('') || '<div class="hint" style="text-align:center;padding:18px 0">No matching cards found.</div>';

    $('slist')._shown = slice;
  }

  function openSearch(mode) {
    searchMode = mode || null;
    $('stitle').textContent = searchMode
      ? ('Swap ' + (searchMode.isL ? LS[searchMode.i].name : K[searchMode.i].name))
      : 'Search card rules';
    $('sinput').value = '';
    cachedSearchItems = buildSearchItems();
    renderSearchList();
    openSheet('smodal');
    setTimeout(function () { $('sinput').focus(); }, 180);
  }
  function closeSearch() { closeSheet('smodal'); }

  /* ---- First Player Picker Sheet ---- */
  var fpSpinning = false;
  function renderFirstPlayerList(litIdx, winIdx) {
    var count = parseInt($('players').value, 10) || 4;
    var html = '';
    for (var i = 0; i < count; i++) {
      var nm = playerNames[i] || ('Player ' + (i + 1));
      var cls = 'fp-slot' + (winIdx === i ? ' win' : (litIdx === i ? ' lit' : ''));
      html += '<div class="' + cls + '" data-fp="' + i + '"><input type="text" maxlength="20" value="' + esc(nm) + '" data-fpname="' + i + '" aria-label="Player ' + (i + 1) + ' name"></div>';
    }
    $('fplist').innerHTML = html;
  }
  function openFirstPlayer() {
    $('fpresult').textContent = '';
    renderFirstPlayerList(-1, -1);
    openSheet('fmodal');
    $('fpgo').focus();
  }
  function closeFirstPlayer() { closeSheet('fmodal'); }

  function rollFirstPlayer() {
    if (fpSpinning) return;
    var count = parseInt($('players').value, 10) || 4;
    var winner = Math.floor(Math.random() * count);
    var winnerName = (playerNames[winner] || ('Player ' + (winner + 1))).trim() || ('Player ' + (winner + 1));
    if (reducedMotion()) {
      renderFirstPlayerList(-1, winner);
      $('fpresult').textContent = winnerName + ' goes first!';
      return;
    }
    fpSpinning = true;
    $('fpgo').disabled = true;
    $('fpresult').textContent = 'Picking…';
    var steps = count * 3 + winner;
    var step = 0;
    function tick() {
      var idx = step % count;
      var slots = $('fplist').querySelectorAll('.fp-slot');
      [].forEach.call(slots, function (el, k) {
        el.classList.toggle('lit', k === idx);
        el.classList.remove('win');
      });
      if (step >= steps) {
        [].forEach.call(slots, function (el, k) {
          el.classList.remove('lit');
          el.classList.toggle('win', k === winner);
        });
        $('fpresult').textContent = winnerName + ' goes first!';
        fpSpinning = false;
        $('fpgo').disabled = false;
        burstConfetti();
        return;
      }
      step++;
      var progress = step / steps;
      var delay = 55 + Math.round(progress * progress * 220);
      setTimeout(tick, delay);
    }
    tick();
  }

  /* ---- Black Market Deck Sheet ---- */
  function ensureBmDeck() {
    if (!setupPicks.bmDeck || (!setupPicks.bmDeck.length && !(setupPicks.bmHand && setupPicks.bmHand.length))) {
      rnd = mk(hash((cur || 'bm') + Math.random()));
      setupPicks.bmDeck = rollSpecialPick('bmDeck', false);
      setupPicks.bmHand = [];
      setupPicks.bmBought = [];
    }
    if (!Array.isArray(setupPicks.bmHand)) setupPicks.bmHand = [];
    if (!Array.isArray(setupPicks.bmBought)) setupPicks.bmBought = [];
  }
  function renderBlackMarket() {
    ensureBmDeck();
    var deck = setupPicks.bmDeck;
    var hand = setupPicks.bmHand;
    var bought = setupPicks.bmBought;

    $('bmcount').textContent = deck.length + ' left in deck' + (bought.length ? (' · ' + bought.length + ' bought') : '');
    $('bmdraw').hidden = hand.length > 0;
    $('bmdraw').disabled = deck.length === 0;
    $('bmdraw').textContent = deck.length ? ('Draw ' + Math.min(3, deck.length) + ' card' + (Math.min(3, deck.length) === 1 ? '' : 's')) : 'Deck empty';
    $('bmreturn').hidden = hand.length === 0;

    if (hand.length) {
      $('bmhand').innerHTML = hand.map(function (name, idx) {
        var c = findCardMeta(name) || { name: name, cost: '', set: '', types: '' };
        var bar = barColor(c, 0);
        var costHtml = c.cost !== '' ? '<span class="cost ci">' + (ci(c.cost) || esc(fmt(c.cost))) + '</span>' : '';
        return '<div class="bm-card" data-bmrule="' + esc(name) + '" style="border-left-color:' + bar + '">' +
          '<div class="bm-card-info">' +
          '<div class="bm-card-top"><b>' + esc(name) + '</b>' + costHtml + '</div>' +
          '<div class="bm-card-sub">' + gi(c.set) + '<span>' + esc(c.set) + (c.types ? ' · ' + esc(tyStr(c.types)) : '') + '</span></div>' +
          '</div>' +
          '<button type="button" class="bm-buy" data-bmbuy="' + idx + '">Buy</button>' +
          '</div>';
      }).join('');
    } else {
      $('bmhand').innerHTML = '<div class="hint" style="text-align:center;padding:12px 0">Tap <b>Draw 3 cards</b> when someone plays Black Market. Tap any revealed card to read its rules.</div>';
    }

    $('bmbought').innerHTML = bought.length
      ? '<b>Bought so far:</b> ' + bought.map(function (n) { return esc(n); }).join(', ')
      : '';
  }
  function openBlackMarket() {
    ensureBmDeck();
    renderBlackMarket();
    openSheet('bmmodal');
    $('bmclose').focus();
  }
  function closeBlackMarket() { closeSheet('bmmodal'); }
  function bmDraw3() {
    ensureBmDeck();
    if (setupPicks.bmHand.length || !setupPicks.bmDeck.length) return;
    setupPicks.bmHand = setupPicks.bmDeck.splice(0, 3);
    renderBlackMarket();
    save();
  }
  function bmBuyCard(idx) {
    ensureBmDeck();
    var boughtName = setupPicks.bmHand[idx];
    if (!boughtName) return;
    setupPicks.bmBought.push(boughtName);
    setupPicks.bmHand.forEach(function (n, k) {
      if (k !== idx) setupPicks.bmDeck.push(n);
    });
    setupPicks.bmHand = [];
    setup();
    renderChecklist();
    renderBlackMarket();
    save();
    showToast('Bought ' + boughtName + '.');
  }
  function bmReturnAll() {
    ensureBmDeck();
    setupPicks.bmHand.forEach(function (n) { setupPicks.bmDeck.push(n); });
    setupPicks.bmHand = [];
    renderBlackMarket();
    save();
  }
  function bmNewDeck() {
    rnd = mk(hash((cur || 'bm') + Math.random()));
    setupPicks.bmDeck = rollSpecialPick('bmDeck', false);
    setupPicks.bmHand = [];
    setupPicks.bmBought = [];
    setup();
    renderChecklist();
    renderBlackMarket();
    save();
    showToast('Shuffled a new Black Market deck.');
  }

  /* ---- Party-Based Scoreboard ---- */
  var scEditing = false, scLogging = false, scDeleteArmed = false, scManualWinner = false;
  var lastDeletedMatch = null;

  function ensureParties() {
    if (!Array.isArray(parties) || !parties.length) {
      var n = Math.max(2, Math.min(6, parseInt($('players').value, 10) || 4));
      var initPlayers = [];
      for (var i = 0; i < n; i++) initPlayers.push((playerNames[i] || ('Player ' + (i + 1))).trim() || ('Player ' + (i + 1)));
      parties = [{ id: 'p_main', name: 'Main Party', players: initPlayers }];
    }
    parties.forEach(function (p, idx) {
      if (!p.id) p.id = 'p' + Date.now().toString(36) + idx;
      if (!p.name) p.name = 'Party ' + (idx + 1);
      if (!Array.isArray(p.players) || p.players.length < 2) p.players = ['Player 1', 'Player 2'];
    });
    if (!Array.isArray(matches)) matches = [];
    if (!parties.some(function (p) { return p.id === activePartyId; })) {
      activePartyId = parties[0].id;
    }
  }
  function activeParty() {
    ensureParties();
    for (var i = 0; i < parties.length; i++) {
      if (parties[i].id === activePartyId) return parties[i];
    }
    return parties[0];
  }
  function partyMatches(pid) {
    return matches.filter(function (m) { return m.partyId === pid; });
  }
  function syncPlayerNamesFromParty() {
    var p = activeParty();
    for (var i = 0; i < p.players.length && i < 6; i++) {
      if (p.players[i]) playerNames[i] = p.players[i];
    }
  }
  function computeStandings(p) {
    var list = partyMatches(p.id);
    var byName = {}, order = [];
    function ensureRow(nm) {
      if (!byName[nm]) {
        byName[nm] = { name: nm, wins: 0, games: 0, totalVp: 0, vpGames: 0 };
        order.push(nm);
      }
      return byName[nm];
    }
    p.players.forEach(function (nm) { if (nm && nm.trim()) ensureRow(nm.trim()); });
    list.forEach(function (m) {
      (m.scores || []).forEach(function (sc) {
        if (!sc || !sc.name) return;
        var row = ensureRow(sc.name);
        row.games++;
        if (sc.won) row.wins++;
        if (typeof sc.vp === 'number' && !isNaN(sc.vp)) {
          row.totalVp += sc.vp;
          row.vpGames++;
        }
      });
    });
    var rows = order.map(function (nm) {
      var r = byName[nm];
      r.winPct = r.games ? Math.round((r.wins / r.games) * 100) : 0;
      r.avgVp = r.vpGames ? Math.round((r.totalVp / r.vpGames) * 10) / 10 : null;
      return r;
    });
    rows.sort(function (a, b) {
      return (b.wins - a.wins) || (b.winPct - a.winPct) || (b.totalVp - a.totalVp) || (b.games - a.games) || a.name.localeCompare(b.name);
    });
    return { rows: rows, totalGames: list.length };
  }

  function renderScoreSummary() {
    var el = $('scoresum');
    if (!el) return;
    var p = activeParty();
    var st = computeStandings(p);
    if (!st.totalGames) {
      el.textContent = p.name + ' · ' + p.players.length + ' players · No games logged yet';
      return;
    }
    var top = st.rows[0];
    var lead = '';
    if (top && top.wins > 0) {
      var tied = st.rows.filter(function (r) { return r.wins === top.wins; });
      lead = tied.length > 1
        ? (' · Tied lead (' + top.wins + (top.wins === 1 ? ' win' : ' wins') + ')')
        : (' · ' + top.name + ' leads (' + top.wins + (top.wins === 1 ? ' win' : ' wins') + ')');
    }
    el.textContent = p.name + ' · ' + st.totalGames + (st.totalGames === 1 ? ' game' : ' games') + lead;
  }

  function renderPartySelect() {
    ensureParties();
    $('partysel').innerHTML = parties.map(function (p) {
      var n = partyMatches(p.id).length;
      return '<option value="' + esc(p.id) + '"' + (p.id === activePartyId ? ' selected' : '') + '>' +
        esc(p.name) + ' (' + p.players.length + 'p' + (n ? ' · ' + n + (n === 1 ? ' game' : ' games') : '') + ')</option>';
    }).join('');
  }

  function renderPartyEditor() {
    var p = activeParty();
    $('sceditor').hidden = !scEditing;
    $('partyedit').textContent = scEditing ? 'Editing' : 'Edit';
    if (!scEditing) return;
    $('partyname').value = p.name;
    $('scroster').innerHTML = p.players.map(function (nm, idx) {
      var canDel = p.players.length > 2;
      return '<div class="sc-roster-item">' +
        '<input type="text" maxlength="24" value="' + esc(nm) + '" data-pidx="' + idx + '" data-oldname="' + esc(nm) + '" aria-label="Player ' + (idx + 1) + ' name">' +
        (canDel ? '<button class="s" type="button" data-premove="' + idx + '" aria-label="Remove ' + esc(nm) + '">×</button>' : '') +
        '</div>';
    }).join('');
    var delBtn = $('partydelete');
    delBtn.hidden = parties.length <= 1;
    delBtn.textContent = scDeleteArmed ? 'Tap again to delete' : 'Delete party';
  }

  function autoHighlightScoreWinners() {
    if (scManualWinner) return;
    var rows = [].slice.call($('scformrows').querySelectorAll('.sc-prow'));
    var maxVp = -Infinity, anyVp = false;
    rows.forEach(function (r) {
      var chk = r.querySelector('.sc-pin');
      var inp = r.querySelector('.sc-vp');
      if (!chk || !chk.checked || !inp) return;
      var raw = inp.value.trim();
      if (raw !== '' && !isNaN(Number(raw))) {
        anyVp = true;
        var v = Number(raw);
        if (v > maxVp) maxVp = v;
      }
    });
    rows.forEach(function (r) {
      var chk = r.querySelector('.sc-pin');
      var inp = r.querySelector('.sc-vp');
      var btn = r.querySelector('.sc-crown');
      var active = !!(chk && chk.checked);
      var raw = inp ? inp.value.trim() : '';
      var isWin = active && anyVp && raw !== '' && !isNaN(Number(raw)) && Number(raw) === maxVp;
      if (btn) btn.setAttribute('aria-pressed', isWin ? 'true' : 'false');
      r.classList.toggle('winner', isWin);
    });
  }

  function renderLogForm() {
    var p = activeParty();
    $('scform').hidden = !scLogging;
    $('scnewbtn').hidden = scLogging;
    if (!scLogging) return;
    scManualWinner = false;
    var ctx = [];
    if (K.length) {
      if (setName) ctx.push(setName);
      else if (cur) ctx.push('Seed ' + cur);
      if (activeGenre() && activeGenre() !== 'Any (pure random)') ctx.push(activeGenre());
    }
    $('scformctx').textContent = ctx.join(' · ');
    $('scnote').value = '';
    $('scformrows').innerHTML = p.players.map(function (nm, idx) {
      return '<div class="sc-prow" data-scrow="' + idx + '">' +
        '<input type="checkbox" class="sc-pin" checked aria-label="Include ' + esc(nm) + '">' +
        '<span class="sc-pname">' + esc(nm) + '</span>' +
        '<input type="text" inputmode="numeric" pattern="-?[0-9]*" class="sc-vp" placeholder="VP" aria-label="' + esc(nm) + ' Victory Points">' +
        '<button type="button" class="sc-crown" aria-pressed="false" aria-label="Mark ' + esc(nm) + ' as winner" title="Mark winner">' + SVG.crown + '</button>' +
        '</div>';
    }).join('');
  }

  function renderScoreboard() {
    var p = activeParty();
    renderPartySelect();
    renderPartyEditor();
    renderScoreSummary();
    renderBackupUI();

    var st = computeStandings(p);
    var totalVpAll = st.rows.reduce(function (acc, r) { return acc + r.totalVp; }, 0);
    var anyVpAll = st.rows.some(function (r) { return r.vpGames > 0; });
    $('scmeta').textContent = st.totalGames
      ? (st.totalGames + (st.totalGames === 1 ? ' game' : ' games') + (anyVpAll ? (' · ' + totalVpAll + ' total VP') : ''))
      : 'No games yet';

    var maxWins = st.rows.reduce(function (m, r) { return Math.max(m, r.wins); }, 0);
    $('scboard').innerHTML = st.rows.map(function (r, idx) {
      var isTop = idx === 0 && r.wins > 0;
      var barW = maxWins > 0 ? Math.round((r.wins / maxWins) * 100) : 0;
      var parts = [r.games + (r.games === 1 ? ' game' : ' games')];
      if (r.games) parts.push(r.winPct + '% win');
      if (r.vpGames) parts.push(r.totalVp + ' total VP (' + r.avgVp + ' avg)');
      return '<div class="sc-rank' + (isTop ? ' top1' : '') + '">' +
        '<span class="sc-pos">' + (isTop ? SVG.crown : (idx + 1)) + '</span>' +
        '<div class="sc-rinfo">' +
        '<div class="sc-rtop"><span class="sc-rname">' + esc(r.name) + '</span><span class="sc-rwins">' + r.wins + (r.wins === 1 ? ' win' : ' wins') + '</span></div>' +
        '<div class="sc-rsub">' + esc(parts.join(' · ')) + '</div>' +
        (maxWins > 0 ? '<div class="sc-rbar"><div class="sc-rbar-fill" style="width:' + barW + '%"></div></div>' : '') +
        '</div></div>';
    }).join('');

    var pMatches = partyMatches(p.id).slice().sort(function (a, b) { return (b.time || 0) - (a.time || 0); });
    $('scloghead').hidden = !pMatches.length;
    $('sclog').innerHTML = pMatches.map(function (m) {
      var bits = [];
      if (m.time) bits.push(when(m.time));
      if (m.setName) bits.push(m.setName);
      else if (m.seed && m.seed !== 'rulebook') bits.push('Seed ' + m.seed);
      if (m.genre && m.genre !== 'Any (pure random)') bits.push(m.genre);
      var sortedScores = (m.scores || []).slice().sort(function (a, b) {
        if (!!b.won !== !!a.won) return (b.won ? 1 : 0) - (a.won ? 1 : 0);
        var av = typeof a.vp === 'number' ? a.vp : -99999;
        var bv = typeof b.vp === 'number' ? b.vp : -99999;
        return bv - av;
      });
      var pills = sortedScores.map(function (sc) {
        var vpTxt = (typeof sc.vp === 'number' && !isNaN(sc.vp)) ? (' ' + sc.vp) : '';
        return '<span class="sc-pill' + (sc.won ? ' won' : '') + '">' + (sc.won ? SVG.crown : '') + esc(sc.name) + esc(vpTxt) + '</span>';
      }).join('');
      return '<div class="sc-match">' +
        '<div class="sc-match-top"><div class="sc-match-meta">' + esc(bits.join(' · ') || 'Logged game') + '</div>' +
        '<button type="button" class="s sc-del" data-delmatch="' + esc(m.id) + '" aria-label="Delete game">Delete</button></div>' +
        '<div class="sc-match-scores">' + pills + '</div>' +
        (m.note ? '<div class="sc-match-note">' + esc(m.note) + '</div>' : '') +
        '</div>';
    }).join('');
  }

  function openScoreboard(startLog) {
    scEditing = false;
    scDeleteArmed = false;
    scLogging = !!startLog;
    renderScoreboard();
    renderLogForm();
    openSheet('scoremodal');
    $('scclose').focus();
  }
  function closeScoreboard() {
    scEditing = false;
    scDeleteArmed = false;
    scLogging = false;
    closeSheet('scoremodal');
  }

  function createParty() {
    ensureParties();
    var numNext = parties.length + 1;
    var name = 'Party ' + numNext;
    while (parties.some(function (p) { return p.name === name; })) {
      numNext++;
      name = 'Party ' + numNext;
    }
    var np = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: name, players: ['Player 1', 'Player 2'] };
    parties.push(np);
    activePartyId = np.id;
    syncPlayerNamesFromParty();
    scLogging = false;
    scEditing = true;
    scDeleteArmed = false;
    save();
    renderScoreboard();
    renderLogForm();
    $('partyname').focus();
    $('partyname').select();
  }

  function saveLoggedGame() {
    var p = activeParty();
    var rows = [].slice.call($('scformrows').querySelectorAll('.sc-prow'));
    var scores = [];
    var hasWinner = false;
    rows.forEach(function (r, idx) {
      var chk = r.querySelector('.sc-pin');
      if (!chk || !chk.checked) return;
      var inp = r.querySelector('.sc-vp');
      var btn = r.querySelector('.sc-crown');
      var raw = inp ? inp.value.trim() : '';
      var vp = (raw !== '' && !isNaN(Number(raw))) ? Number(raw) : null;
      var won = !!(btn && btn.getAttribute('aria-pressed') === 'true');
      if (won) hasWinner = true;
      scores.push({ name: p.players[idx] || ('Player ' + (idx + 1)), vp: vp, won: won });
    });
    if (!scores.length) { showToast('Include at least 1 player.'); return; }
    if (!hasWinner) {
      var maxVp = -Infinity, anyVp = false;
      scores.forEach(function (s) {
        if (typeof s.vp === 'number') { anyVp = true; if (s.vp > maxVp) maxVp = s.vp; }
      });
      if (anyVp) {
        scores.forEach(function (s) { if (s.vp === maxVp) s.won = true; });
        hasWinner = true;
      }
    }
    if (!hasWinner) { showToast('Tap a crown to mark the winner (or enter VP scores).'); return; }

    var entry = {
      id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      partyId: p.id,
      time: Date.now(),
      seed: K.length ? cur : '',
      setName: K.length ? (setName || '') : '',
      genre: K.length ? activeGenre() : '',
      note: ($('scnote').value || '').trim(),
      scores: scores
    };
    matches.unshift(entry);
    gamesSinceBackup++;
    scLogging = false;
    save();
    renderScoreboard();
    renderLogForm();
    var winners = scores.filter(function (s) { return s.won; }).map(function (s) { return s.name; });
    showToast('Saved! ' + winners.join(' & ') + (winners.length > 1 ? ' win!' : ' wins!'));
    burstConfetti();
  }

  /* ---- Theme Switcher ---- */
  function syncThemeUI() {
    var qb = $('themequick');
    if (qb) {
      qb.innerHTML = themePref === 'dark' ? SVG.moon : (themePref === 'light' ? SVG.sun : SVG.auto);
      var cap = themePref === 'dark' ? 'Dark' : (themePref === 'light' ? 'Light' : 'Auto');
      qb.title = 'Appearance: ' + cap + ' (tap to switch)';
      qb.setAttribute('aria-label', 'Appearance: ' + cap + '. Tap to switch');
    }
  }
  function setTheme(mode) {
    if (mode !== 'auto' && mode !== 'light' && mode !== 'dark') mode = 'auto';
    themePref = mode;
    if (window.__applyTheme) window.__applyTheme(themePref);
    syncThemeUI();
    save();
  }

  /* ---- Toast, Copy, Undo, Confetti ---- */
  var NL = String.fromCharCode(10);
  function txt() {
    return 'Dominion kingdom (' + (setName ? 'standard set ' + setName + (setChanged ? ', changed' : '') : 'seed ' + cur) + ')' + NL +
      K.map(function (c) { return '- ' + c.name + ' (' + fmt(c.cost) + ', ' + c.set + ')'; }).join(NL) +
      (LS.length ? NL + 'Landscapes:' + NL + LS.map(function (c) { return '- ' + c.name + ' [' + c.kind + ']' + (c.note ? ' ' + c.note : ''); }).join(NL) : '') +
      NL + 'Setup:' + NL +
      notes.map(function (x) {
        return x.t
          .replace(/<span class="setup-ctl">[\s\S]*?<\/span>/g, '')
          .replace(/<[^>]+>/g, '')
          .replace(/&amp;/g, '&')
          .replace(/\s+/g, ' ')
          .trim();
      }).join(NL);
  }

  var toastTimer = 0, toastHideTimer = 0;
  function hideToast() {
    var t = $('toastmsg');
    t.classList.remove('on');
    t.setAttribute('aria-hidden', 'true');
    t.style.pointerEvents = 'none';
    clearTimeout(toastHideTimer);
    toastHideTimer = setTimeout(function () {
      if (!t.classList.contains('on')) {
        $('toastundo').hidden = true;
        $('toastrefresh').hidden = true;
      }
    }, 320);
  }
  function showToast(msg, ms) {
    clearTimeout(toastHideTimer);
    $('toasttext').textContent = msg;
    $('toastundo').hidden = true;
    $('toastrefresh').hidden = true;
    var t = $('toastmsg');
    t.setAttribute('aria-hidden', 'false');
    t.classList.add('on');
    t.style.pointerEvents = 'none';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, ms || 2200);
  }
  function showUpdateToast() {
    clearTimeout(toastHideTimer);
    $('toasttext').textContent = 'New version ready.';
    $('toastundo').hidden = true;
    $('toastrefresh').hidden = false;
    var t = $('toastmsg');
    t.setAttribute('aria-hidden', 'false');
    t.classList.add('on');
    t.style.pointerEvents = 'auto';
    clearTimeout(toastTimer);
  }
  function flashCopy(btn, msg) {
    if (btn) {
      btn.classList.add('copied');
      clearTimeout(btn.copyTimer);
      btn.copyTimer = setTimeout(function () { btn.classList.remove('copied'); }, 1800);
    }
    showToast(msg, 2000);
  }

  var undoPack = null, undoHold = false;
  function armUndo() {
    if (undoHold || !K.length) return;
    undoPack = {
      snap: cloneSnap(snapshot()),
      banned: Object.assign({}, banned),
      H: cloneSnap(H),
      activeHist: activeHist,
      lastBan: lastBan,
      banbar: $('banbar').className,
      banmsg: $('banmsg').textContent
    };
  }
  function showUndo(msg) {
    if (!undoPack && !lastDeletedMatch) return;
    clearTimeout(toastHideTimer);
    $('toasttext').textContent = msg;
    $('toastundo').hidden = false;
    $('toastrefresh').hidden = true;
    var t = $('toastmsg');
    t.setAttribute('aria-hidden', 'false');
    t.classList.add('on');
    t.style.pointerEvents = 'auto';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 6000);
  }
  function animateUndoRestore(snap, applyFn) {
    flushPendingSwap();
    if (!snap || reducedMotion()) { applyFn(); return; }
    var curMap = {}, curNotes = {};
    K.forEach(function (c) { curMap[canon(c.name)] = 1; });
    LS.forEach(function (l) { curMap[l.name] = 1; curNotes[l.name] = l.note || ''; });

    var snapMap = {}, snapNotes = {}, returning = [];
    (snap.K || []).forEach(function (n) {
      var cn = canon(n);
      snapMap[cn] = 1;
      if (!curMap[cn]) returning.push(cn);
    });
    (snap.LS || []).forEach(function (x) {
      if (!x || !x.name) return;
      snapMap[x.name] = 1;
      snapNotes[x.name] = x.note || '';
      if (!curMap[x.name] || curNotes[x.name] !== (x.note || '')) returning.push(x.name);
    });

    var outgoing = [];
    K.forEach(function (c) { if (!snapMap[canon(c.name)]) outgoing.push(c.name); });
    LS.forEach(function (l) {
      if (!snapMap[l.name] || snapNotes[l.name] !== (l.note || '')) outgoing.push(l.name);
    });

    animateSwap(returning, function () {
      flipNames = returning.slice();
      flipBack = true;
      applyFn();
    }, outgoing, true);
  }

  function undoLast() {
    if (lastDeletedMatch) {
      matches.splice(Math.min(lastDeletedMatch.idx, matches.length), 0, lastDeletedMatch.match);
      lastDeletedMatch = null;
      hideToast();
      save();
      renderScoreboard();
      return;
    }
    if (!undoPack) return;
    var pack = undoPack;
    undoPack = null;
    hideToast();
    animateUndoRestore(pack.snap, function () {
      banned = pack.banned;
      H = pack.H;
      activeHist = pack.activeHist;
      lastBan = pack.lastBan;
      $('banbar').className = pack.banbar || '';
      $('banmsg').textContent = pack.banmsg || '';
      restore(pack.snap);
      save();
      showH();
      showBans();
      showS();
    });
  }
  function copyText(s, msg, btn) {
    function ok() { flashCopy(btn, msg); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).then(ok, function () { prompt('Copy:', s); });
    } else {
      prompt('Copy:', s);
    }
  }

  function burstConfetti() {
    if (reducedMotion()) return;
    var cv = $('confetti');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), w = cv.width = window.innerWidth, h = cv.height = window.innerHeight;
    var colors = ['#6f2030', '#c4a27a', '#f3e6cc', '#b88836', '#eba3b0', '#fffaf1'];
    var bits = [];
    cv.hidden = false;
    for (var i = 0; i < 65; i++) {
      bits.push({
        x: w / 2 + (Math.random() - 0.5) * 90,
        y: h * 0.3,
        vx: (Math.random() - 0.5) * 9,
        vy: -6 - Math.random() * 7,
        g: 0.18 + Math.random() * 0.08,
        s: 4 + Math.random() * 5,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.3,
        c: colors[i % colors.length],
        a: 1
      });
    }
    var start = Date.now();
    (function tick() {
      var t = Date.now() - start;
      ctx.clearRect(0, 0, w, h);
      bits.forEach(function (b) {
        b.vy += b.g; b.x += b.vx; b.y += b.vy; b.r += b.vr;
        b.a = Math.max(0, 1 - t / 1100);
        ctx.save();
        ctx.globalAlpha = b.a;
        ctx.translate(b.x, b.y);
        ctx.rotate(b.r);
        ctx.fillStyle = b.c;
        ctx.fillRect(-b.s / 2, -b.s / 2, b.s, b.s * 0.6);
        ctx.restore();
      });
      if (t < 1100) requestAnimationFrame(tick);
      else { ctx.clearRect(0, 0, w, h); cv.hidden = true; }
    })();
  }

  /* ---- History, Saved & Storage ---- */
  function histKey(h) {
    var cs = h.snap && h.snap.K ? h.snap.K.join('\n') : String(h.t || '');
    var ls = h.snap && h.snap.LS ? h.snap.LS.map(function (x) { return x.name + (x.note ? ' ' + x.note : ''); }).join('\n') : '';
    return String(h.s || '') + '\0' + cs + '\0' + ls;
  }
  function usedSets(h) {
    var names = [];
    if (h.snap && h.snap.K) names = h.snap.K.concat((h.snap.LS || []).map(function (x) { return x.name; }));
    else if (h.t) names = String(h.t).split(', ');
    var used = [];
    names.forEach(function (n) {
      n = canon(n);
      var c = cards.filter(function (x) { return x.name == n; })[0] || lands.filter(function (x) { return x.name == n; })[0];
      if (c && used.indexOf(c.set) < 0) used.push(c.set);
    });
    return used;
  }
  function histMeta(h) {
    var st = (h.snap && h.snap.settings) || {}, used = usedSets(h);
    return {
      genre: h.genre || st.genre || '',
      picked: h.picked || st.picked || '',
      sets: used.length ? used : (h.sets || st.sets || null),
      players: h.players || st.players || ''
    };
  }
  function when(t) {
    if (t == null || t === '') return '';
    var d = new Date(t);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  function preview(t) {
    var a = String(t || '').split(', ').filter(Boolean);
    if (a.length <= 4) return a.join(', ');
    return a.slice(0, 4).join(', ') + '…';
  }
  function currentKey() {
    if (!K.length) return '';
    return histKey({ s: cur, t: K.map(function (c) { return c.name; }).join(', '), snap: snapshot() });
  }
  function cloneSnap(snap) {
    try { return JSON.parse(JSON.stringify(snap)); } catch (e) { return snap; }
  }
  function newId() { return 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function findHist(id) { for (var i = 0; i < H.length; i++) if (H[i].id === id) return H[i]; return null; }
  function matchHist() {
    var key = currentKey();
    if (!key) return null;
    for (var i = 0; i < H.length; i++) if (histKey(H[i]) === key) return H[i];
    return null;
  }
  function hist() {
    if (!K.length) return;
    var st = settings();
    var entry = {
      id: newId(), s: cur, t: K.map(function (c) { return c.name; }).join(', '),
      snap: cloneSnap(snapshot()), time: Date.now(), genre: st.genre, picked: st.picked,
      sets: st.sets, players: st.players, setName: setName || '', base: ''
    };
    entry.base = histKey(entry);
    var key = histKey(entry), hit = null;
    H.forEach(function (h) { if (!hit && histKey(h) == key) hit = h; });
    if (hit) { activeHist = hit.id; showH(); return; }
    H.unshift(entry);
    H = H.slice(0, 10);
    activeHist = entry.id;
    save();
    showH();
  }
  function findHistKey(key) {
    if (!key) return null;
    for (var i = 0; i < H.length; i++) if (histKey(H[i]) === key) return H[i];
    return null;
  }
  function touchHist(prevKey) {
    if (!K.length) return;
    var h = findHist(activeHist);
    if (h && prevKey && histKey(h) !== prevKey && histKey(h) !== currentKey()) h = null;
    if (!h) h = findHistKey(prevKey);
    if (!h) h = matchHist();
    var st = settings();
    if (!h) {
      h = {
        id: newId(), s: cur, t: K.map(function (c) { return c.name; }).join(', '),
        snap: cloneSnap(snapshot()), time: Date.now(), genre: st.genre, picked: st.picked,
        sets: st.sets, players: st.players, base: prevKey || currentKey(), rerolled: 1
      };
      H.unshift(h);
      H = H.slice(0, 10);
      activeHist = h.id;
      save();
      showH();
      return;
    }
    activeHist = h.id;
    h.s = cur;
    h.t = K.map(function (c) { return c.name; }).join(', ');
    h.snap = cloneSnap(snapshot());
    h.genre = st.genre;
    h.picked = st.picked;
    h.sets = st.sets;
    h.players = st.players;
    h.rerolled = histKey(h) !== (h.base || prevKey || histKey(h)) ? 1 : 0;
    h.setName = setName || '';
    save();
    showH();
  }
  function showH() {
    var now = currentKey();
    $('histsun').textContent = H.length ? (H.length + ' saved in history') : 'Last 10';
    $('hist').innerHTML = H.map(function (h, i) {
      var m = histMeta(h), bits = ['Game ' + (i + 1)], tm = when(h.time);
      if (tm) bits.push(tm);
      if (m.genre) bits.push(m.genre === 'Surprise Me' && m.picked ? 'Surprise Me: ' + m.picked : m.genre);
      if (h.setName || (h.snap && h.snap.setName)) bits.push(h.setName || h.snap.setName);
      var extra = [];
      if (m.players) extra.push(m.players + (m.players === '1' ? ' player' : ' players'));
      if (h.rerolled) extra.push('Rerolled');
      var curNow = (activeHist && h.id === activeHist) || (now && histKey(h) === now);
      return '<button type="button" data-hist="' + i + '"' + (curNow ? ' class="now"' : '') + '>' +
        '<div class="htop">' + esc(bits.join(' · ')) + (curNow ? ' <span class="badge">Current</span>' : '') + '</div>' +
        (m.sets && m.sets.length ? '<div class="hsets">' + esc(alphaSets(m.sets).join(', ')) + '</div>' : '') +
        '<div class="hseed">' + (extra.length ? esc(extra.join(' · ')) + ' · ' : '') +
        (h.setName || (h.snap && h.snap.setName) || h.s === 'rulebook' || h.s === 'set' ? 'Rulebook set' : 'Seed: ' + esc(h.s || '')) + '</div>' +
        '<div class="hcards">' + esc(preview(h.t)) + '</div></button>';
    }).join('') || '<div class="hint">No kingdoms yet.</div>';
  }
  function showS() {
    var now = currentKey();
    $('savedsum').textContent = S.length ? (S.length + ' saved') : 'No saved kingdoms';
    $('saved').innerHTML = S.map(function (h, i) {
      var curNow = now && h.snap && histKey({ s: h.s, t: h.t, snap: h.snap }) === now;
      return '<div class="saveitem" data-save="' + i + '">' +
        '<button type="button" class="open' + (curNow ? ' now' : '') + '" data-loadsave="' + i + '">' +
        '<div class="htop">' + esc(h.name || 'Saved kingdom') + (curNow ? ' <span class="badge">Current</span>' : '') + '</div>' +
        '<div class="hseed">' + ((h.snap && h.snap.setName) || h.s === 'rulebook' || h.s === 'set' ? 'Rulebook set' : 'Seed: ' + esc(h.s || '')) + '</div>' +
        '<div class="hcards">' + esc(preview(h.t)) + '</div></button>' +
        '<div class="saverow"><button class="s" type="button" data-rename="' + i + '">Rename</button><button class="s" type="button" data-delsave="' + i + '">Delete</button></div>' +
        '<div class="renamebox saverow" hidden><input class="renamein" type="text" maxlength="40" value="' + esc(h.name || '') + '"><button class="s" type="button" data-renameok="' + i + '">Save name</button></div>' +
        '</div>';
    }).join('') || '<div class="hint">No saved kingdoms.</div>';
  }

  /* ---- Durable Storage (localStorage + IndexedDB Mirror + iCloud/Files Export & Import) ---- */
  function openIdb(cb) {
    if (!window.indexedDB) { cb(null); return; }
    try {
      var req = indexedDB.open('dominion-randomizer-db', 1);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      };
      req.onsuccess = function () { idbReady = true; cb(req.result); };
      req.onerror = function () { cb(null); };
    } catch (e) { cb(null); }
  }
  function idbWrite(raw) {
    openIdb(function (db) {
      if (!db) return;
      try {
        var tx = db.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(raw, 'domrand2');
      } catch (e) {}
    });
  }
  function idbRead(cb) {
    openIdb(function (db) {
      if (!db) { cb(null); return; }
      try {
        var tx = db.transaction('kv', 'readonly');
        var req = tx.objectStore('kv').get('domrand2');
        req.onsuccess = function () { cb(req.result || null); };
        req.onerror = function () { cb(null); };
      } catch (e) { cb(null); }
    });
  }
  function requestPersistentStorage() {
    if (!navigator.storage || !navigator.storage.persist) {
      storagePersisted = false;
      renderBackupUI();
      return;
    }
    navigator.storage.persisted().then(function (already) {
      if (already) { storagePersisted = true; renderBackupUI(); return; }
      return navigator.storage.persist().then(function (granted) {
        storagePersisted = !!granted;
        renderBackupUI();
      });
    }).catch(function () {
      storagePersisted = false;
      renderBackupUI();
    });
  }

  function renderBackupUI() {
    var sum = $('backupsum'), info = $('backupinfo'), dot = $('backupdot'), scTxt = $('scbackuptxt');
    if (!sum || !info) return;
    var lastStr = lastBackupAt ? ('Last backup: ' + when(lastBackupAt)) : 'No file backup yet';
    var needBackup = gamesSinceBackup >= 3 || (!lastBackupAt && matches.length > 0);
    if (dot) dot.classList.toggle('warn', needBackup);

    if (gamesSinceBackup > 0) {
      sum.textContent = (storagePersisted ? 'Protected on device' : 'Saved on device') + ' · ' +
        gamesSinceBackup + (gamesSinceBackup === 1 ? ' new game since backup' : ' new games since backup');
    } else if (lastBackupAt) {
      sum.textContent = 'Backed up ' + when(lastBackupAt);
    } else {
      sum.textContent = storagePersisted ? 'Protected on device (persistent storage)' : 'Protected on device + IndexedDB mirror';
    }

    var dur = storagePersisted === true
      ? 'Persistent storage granted + IndexedDB mirror active.'
      : 'Auto-saving to localStorage + IndexedDB mirror.';
    info.textContent = dur + ' ' + lastStr + (gamesSinceBackup > 0 ? (' (' + gamesSinceBackup + ' unsaved in file)') : '') + '.';

    if (scTxt) {
      scTxt.textContent = gamesSinceBackup > 0
        ? (gamesSinceBackup + (gamesSinceBackup === 1 ? ' game' : ' games') + ' since last iCloud/Files backup')
        : (lastBackupAt ? ('Backed up ' + when(lastBackupAt)) : 'Save a backup to iCloud Drive / Files');
    }
  }

  function buildPayload() {
    var st = settings();
    ensureParties();
    return {
      banned: banned, H: H, S: S, activeHist: activeHist, sets: st.sets,
      jpcount: $('jpcount').value, rcount: $('rcount').value, jpnote: $('jpnote').textContent,
      genre: st.genre, size: st.size, lcount: st.lcount, plat: st.plat, shel: st.shel,
      players: st.players, evenmix: st.evenmix, noattack: st.noattack,
      cheap: st.cheap, norecent: st.norecent, ksort: kSort, theme: themePref,
      collection: myCollection,
      playerNames: playerNames,
      parties: parties,
      activePartyId: activePartyId,
      matches: matches,
      lastBackupAt: lastBackupAt,
      gamesSinceBackup: gamesSinceBackup,
      kingdom: K.length ? snapshot() : null
    };
  }

  function save() {
    try {
      var raw = JSON.stringify(buildPayload());
      localStorage.setItem('domrand2', raw);
      idbWrite(raw);
      return true;
    } catch (e) {
      $('err').textContent = 'Could not save in this browser.';
      return false;
    }
  }

  function exportBackup() {
    var d = new Date();
    var stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var filename = 'dominion-backup-' + stamp + '.json';
    var bundle = JSON.stringify({
      app: 'dominion-randomizer',
      version: 1,
      exportedAt: Date.now(),
      data: buildPayload()
    }, null, 2);

    function markDone(msg) {
      lastBackupAt = Date.now();
      gamesSinceBackup = 0;
      save();
      renderBackupUI();
      showToast(msg || 'Backup saved.');
    }

    try {
      if (navigator.share && navigator.canShare && typeof File !== 'undefined') {
        var file = new File([bundle], filename, { type: 'application/json' });
        if (navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: 'Dominion Randomizer Backup' }).then(
            function () { markDone('Backup shared / saved.'); },
            function (err) {
              if (err && err.name === 'AbortError') return;
              downloadBackupFile(bundle, filename);
              markDone('Backup downloaded (' + filename + ').');
            }
          );
          return;
        }
      }
    } catch (e) {}

    downloadBackupFile(bundle, filename);
    markDone('Backup downloaded (' + filename + ').');
  }

  function downloadBackupFile(text, filename) {
    var blob = new Blob([text], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) {}
    }, 300);
  }

  function importBackupFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        var d = (parsed && parsed.data && typeof parsed.data === 'object') ? parsed.data : parsed;
        if (!d || typeof d !== 'object') throw new Error('Invalid backup file.');

        var addedParties = 0, addedMatches = 0, addedSaved = 0;
        ensureParties();

        // Merge parties by ID (or name)
        if (Array.isArray(d.parties) && d.parties.length) {
          var partyIdMap = {};
          d.parties.forEach(function (ip) {
            if (!ip || !ip.name) return;
            var hit = parties.filter(function (ep) { return ep.id === ip.id || ep.name.toLowerCase() === String(ip.name).toLowerCase(); })[0];
            if (hit) {
              partyIdMap[ip.id] = hit.id;
              (ip.players || []).forEach(function (pl) {
                if (pl && hit.players.indexOf(pl) < 0 && hit.players.length < 8) hit.players.push(pl);
              });
            } else {
              var np = { id: ip.id || ('p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)), name: String(ip.name), players: Array.isArray(ip.players) && ip.players.length >= 2 ? ip.players.slice(0, 8) : ['Player 1', 'Player 2'] };
              parties.push(np);
              partyIdMap[ip.id] = np.id;
              addedParties++;
            }
          });
          if (Array.isArray(d.matches)) {
            var seenM = {};
            matches.forEach(function (m) { if (m && m.id) seenM[m.id] = 1; });
            d.matches.forEach(function (m) {
              if (!m || !m.scores || !m.scores.length) return;
              var mid = m.id || ('m' + (m.time || Date.now()) + '_' + Math.random().toString(36).slice(2, 5));
              if (seenM[mid]) return;
              seenM[mid] = 1;
              var mappedPid = partyIdMap[m.partyId] || activePartyId;
              matches.push(Object.assign({}, m, { id: mid, partyId: mappedPid }));
              addedMatches++;
            });
            matches.sort(function (a, b) { return (b.time || 0) - (a.time || 0); });
          }
          if (d.activePartyId && partyIdMap[d.activePartyId] && matches.length === addedMatches) {
            activePartyId = partyIdMap[d.activePartyId];
          }
        }

        // Merge saved kingdoms
        if (Array.isArray(d.S)) {
          var seenS = {};
          S.forEach(function (x) { if (x && x.id) seenS[x.id] = 1; });
          d.S.forEach(function (x) {
            if (!x || !x.snap || !x.snap.K) return;
            var sid = x.id || newId();
            if (seenS[sid]) return;
            seenS[sid] = 1;
            S.push(Object.assign({}, x, { id: sid }));
            addedSaved++;
          });
        }

        // Merge bans & collection
        if (d.banned && typeof d.banned === 'object') {
          Object.keys(d.banned).forEach(function (n) { banned[canon(n)] = 1; });
        }
        if (!myCollection && Array.isArray(d.collection) && d.collection.length) {
          myCollection = d.collection.filter(function (s) { return !!D[s]; });
          if (!myCollection.length) myCollection = null;
        }

        migrate();
        syncCollectionUI();
        syncPlayerNamesFromParty();
        lastBackupAt = Math.max(lastBackupAt || 0, parsed.exportedAt || Date.now());
        gamesSinceBackup = 0;
        save();
        showH();
        showS();
        showBans();
        renderScoreboard();
        renderBackupUI();

        var bits = [];
        if (addedParties) bits.push(addedParties + (addedParties === 1 ? ' party' : ' parties'));
        if (addedMatches) bits.push(addedMatches + (addedMatches === 1 ? ' game' : ' games'));
        if (addedSaved) bits.push(addedSaved + ' saved');
        showToast(bits.length ? ('Imported ' + bits.join(', ') + '.') : 'Backup checked — everything already up to date.');
      } catch (e) {
        showToast('Could not read that backup file.');
      }
    };
    reader.readAsText(file);
  }

  function migrate() {
    var nb = {};
    Object.keys(banned).forEach(function (n) { nb[canon(n)] = 1; });
    banned = nb;
    var seen = {};
    H = H.map(function (h) {
      var t = String(h.t || '').replace(/\bHarem\b/g, 'Farm').replace(/Sauna\/Avanto/g, 'SaunaAvantoPile').replace(/\bSauna\b/g, 'Sauna/Avanto').replace(/(^|[^/])\bAvanto\b/g, '$1Sauna/Avanto').replace(/SaunaAvantoPile/g, 'Sauna/Avanto');
      var out = { s: h.s, t: t, id: h.id || newId() };
      if (h.snap) out.snap = h.snap;
      if (h.time != null && h.time !== '') out.time = h.time;
      if (h.genre) out.genre = h.genre;
      if (h.picked) out.picked = h.picked;
      if (h.sets) out.sets = h.sets;
      if (h.players) out.players = h.players;
      if (h.rerolled) out.rerolled = 1;
      if (h.setName) out.setName = h.setName;
      out.base = h.base || histKey(out);
      return out;
    }).filter(function (h) {
      var k = histKey(h);
      if (seen[k]) return false;
      seen[k] = 1;
      return true;
    });
    S = (S || []).map(function (h) {
      return { id: h.id || newId(), name: h.name || 'Saved kingdom', s: h.s, t: String(h.t || ''), snap: h.snap, time: h.time };
    }).filter(function (h) { return h.snap && h.snap.K; });

    // Derive next saveSeq from existing saved names so unnamed saves never collide
    var maxSeq = 0;
    S.forEach(function (h) {
      var m = String(h.name || '').match(/^Saved (\d+)$/);
      if (m) maxSeq = Math.max(maxSeq, parseInt(m[1], 10));
    });
    saveSeq = maxSeq + 1;
  }

  function applyLoadedData(d) {
    if (!d || typeof d !== 'object') return null;
    banned = d.banned || {};
    H = d.H || [];
    S = d.S || [];
    activeHist = d.activeHist || null;
    migrate();
    if (Array.isArray(d.collection) && d.collection.length) {
      myCollection = d.collection.filter(function (s) { return !!D[s]; });
      if (!myCollection.length) myCollection = null;
    }
    syncCollectionUI();
    if (d.sets) [].forEach.call(document.querySelectorAll('.sc'), function (c) { c.checked = d.sets.indexOf(c.value) >= 0; });
    if (d.jpcount) $('jpcount').value = d.jpcount;
    if (d.rcount) $('rcount').value = d.rcount;
    if (d.players) $('jpplayers').value = d.players;
    if (d.jpnote) $('jpnote').textContent = d.jpnote;
    if (d.genre) $('genre').value = (d.genre === 'Surprise Me' || G[d.genre]) ? d.genre : 'Any (pure random)';
    if (d.size) $('size').value = d.size;
    if (d.lcount) $('lcount').value = d.lcount;
    if (d.plat) $('plat').value = d.plat;
    if (d.shel) $('shel').value = d.shel;
    if (d.players) $('players').value = d.players;
    if (d.evenmix != null) $('evenmix').checked = !!d.evenmix;
    if (d.noattack != null) $('noattack').checked = !!d.noattack;
    if (d.cheap != null) $('cheap').checked = !!d.cheap;
    if (d.norecent != null) $('norecent').checked = !!d.norecent;
    if (d.ksort === 'set' || d.ksort === 'cost') kSort = d.ksort;
    if (d.theme === 'auto' || d.theme === 'light' || d.theme === 'dark') themePref = d.theme;
    if (Array.isArray(d.playerNames) && d.playerNames.length >= 2) playerNames = d.playerNames;
    if (Array.isArray(d.parties)) parties = d.parties;
    if (d.activePartyId) activePartyId = d.activePartyId;
    if (Array.isArray(d.matches)) matches = d.matches;
    if (d.lastBackupAt) lastBackupAt = Number(d.lastBackupAt) || 0;
    if (d.gamesSinceBackup) gamesSinceBackup = Number(d.gamesSinceBackup) || 0;
    ensureParties();
    syncPlayerNamesFromParty();
    showH();
    showS();
    renderScoreSummary();
    renderBackupUI();
    return d;
  }

  function load() {
    try {
      var d = JSON.parse(localStorage.getItem('domrand2') || 'null');
      return applyLoadedData(d);
    } catch (e) {
      return null;
    }
  }

  /* ---- Navigation & Hash ---- */
  function scrollNotes() { var el = $('setupsec'); if (el && !el.hidden) el.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' }); }
  function scrollKingdom() { var el = $('info'); if (el) el.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' }); }
  function hashValue() {
    var raw = location.hash.length > 1 ? location.hash.slice(1) : '';
    if (!raw) return '';
    try { return decodeURIComponent(raw); } catch (e) { return ''; }
  }
  function openHash() {
    var h = hashValue();
    if (!h) return false;
    if (h === 'notes') { scrollNotes(); return false; }
    clearJp();
    if (h.indexOf('k=') === 0) {
      try {
        var ok = restore(JSON.parse(h.slice(2)));
        var hit = ok ? matchHist() : null;
        activeHist = hit ? hit.id : null;
        showH();
        return ok;
      } catch (e) { return false; }
    }
    gen(h);
    return true;
  }

  /* ---- Event Bindings ---- */
  $('go').addEventListener('click', function () { clearJp(); gen(); });
  $('rclose').addEventListener('click', closeRules);
  $('rback').addEventListener('click', function () {
    if (ruleStack.length > 1) {
      ruleStack.pop();
      renderRulesContent(ruleStack[ruleStack.length - 1]);
    }
  });
  $('rmodal').addEventListener('click', function (e) {
    var tab = e.target.closest ? e.target.closest('[data-ruletab]') : null;
    if (tab) { showRuleTab(+tab.getAttribute('data-ruletab')); return; }
    var b = e.target.closest ? e.target.closest('[data-rule]') : null;
    if (b) openRules(b.getAttribute('data-rule'), true);
  });

  // Search & Swap events
  $('opensearch').addEventListener('click', function () { openSearch(null); });
  $('sclose').addEventListener('click', closeSearch);
  $('sinput').addEventListener('input', renderSearchList);
  $('slist').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-sidx]') : null;
    if (!b) return;
    var row = $('slist')._shown && $('slist')._shown[+b.getAttribute('data-sidx')];
    if (!row) return;
    if (searchMode) {
      var m = searchMode;
      closeSearch();
      swapSlot(m.i, m.isL, row.item);
    } else {
      closeSearch();
      openRules(row.name, false);
    }
  });

  // First Player events (stays synced with active Scoreboard party)
  $('firstbtn').addEventListener('click', openFirstPlayer);
  $('fclose').addEventListener('click', closeFirstPlayer);
  $('fpgo').addEventListener('click', rollFirstPlayer);
  $('fplist').addEventListener('input', function (e) {
    var inp = e.target;
    if (!inp || !inp.getAttribute('data-fpname')) return;
    var idx = +inp.getAttribute('data-fpname');
    playerNames[idx] = inp.value;
    var p = activeParty();
    if (p && idx < p.players.length && inp.value.trim()) {
      p.players[idx] = inp.value.trim();
      renderScoreSummary();
    }
    save();
  });

  // Scoreboard & Party events
  $('scorebtn').addEventListener('click', function () { openScoreboard(false); });
  $('scorebar').addEventListener('click', function () { openScoreboard(false); });
  $('scclose').addEventListener('click', closeScoreboard);
  $('partysel').addEventListener('change', function () {
    activePartyId = $('partysel').value;
    syncPlayerNamesFromParty();
    scDeleteArmed = false;
    scLogging = false;
    save();
    renderScoreboard();
    renderLogForm();
  });
  $('partynew').addEventListener('click', createParty);
  $('partyedit').addEventListener('click', function () {
    scEditing = !scEditing;
    scDeleteArmed = false;
    renderPartyEditor();
    if (scEditing) $('partyname').focus();
  });
  $('partydone').addEventListener('click', function () {
    scEditing = false;
    scDeleteArmed = false;
    renderScoreboard();
    renderLogForm();
  });
  $('partyname').addEventListener('input', function () {
    var p = activeParty();
    p.name = ($('partyname').value || '').trim() || 'Party';
    save();
    renderPartySelect();
    renderScoreSummary();
  });
  function commitPartyPlayerRename(inp) {
    var idx = +inp.getAttribute('data-pidx');
    var oldName = inp.getAttribute('data-oldname') || '';
    var p = activeParty();
    if (!p || isNaN(idx) || idx < 0 || idx >= p.players.length) return;
    var nextName = (inp.value || '').trim() || ('Player ' + (idx + 1));
    inp.value = nextName;
    p.players[idx] = nextName;
    inp.setAttribute('data-oldname', nextName);
    if (oldName && oldName !== nextName) {
      matches.forEach(function (m) {
        if (m.partyId !== p.id || !m.scores) return;
        m.scores.forEach(function (sc) {
          if (sc.name === oldName) sc.name = nextName;
        });
      });
    }
    syncPlayerNamesFromParty();
    save();
    renderScoreboard();
    if (scLogging) renderLogForm();
  }
  $('scroster').addEventListener('change', function (e) {
    var inp = e.target;
    if (inp && inp.getAttribute && inp.getAttribute('data-pidx') != null) {
      commitPartyPlayerRename(inp);
    }
  });
  $('scroster').addEventListener('click', function (e) {
    var rm = e.target.closest ? e.target.closest('[data-premove]') : null;
    if (!rm) return;
    var p = activeParty();
    if (p.players.length <= 2) return;
    p.players.splice(+rm.getAttribute('data-premove'), 1);
    syncPlayerNamesFromParty();
    save();
    renderScoreboard();
    if (scLogging) renderLogForm();
  });
  function addPartyPlayer() {
    var p = activeParty();
    var inp = $('addplayerin');
    var nm = (inp.value || '').trim();
    if (!nm) return;
    if (p.players.length >= 8) { showToast('Up to 8 players per party.'); return; }
    if (p.players.some(function (x) { return x.toLowerCase() === nm.toLowerCase(); })) {
      showToast(nm + ' is already in this party.');
      return;
    }
    p.players.push(nm);
    inp.value = '';
    syncPlayerNamesFromParty();
    save();
    renderScoreboard();
    if (scLogging) renderLogForm();
  }
  $('addplayerbtn').addEventListener('click', addPartyPlayer);
  $('addplayerin').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); addPartyPlayer(); }
  });
  $('partydelete').addEventListener('click', function () {
    if (parties.length <= 1) return;
    if (!scDeleteArmed) {
      scDeleteArmed = true;
      renderPartyEditor();
      return;
    }
    var p = activeParty();
    var delName = p.name;
    parties = parties.filter(function (x) { return x.id !== p.id; });
    matches = matches.filter(function (m) { return m.partyId !== p.id; });
    activePartyId = parties[0].id;
    syncPlayerNamesFromParty();
    scEditing = false;
    scDeleteArmed = false;
    scLogging = false;
    save();
    renderScoreboard();
    renderLogForm();
    showToast('Deleted ' + delName + '.');
  });

  $('scnewbtn').addEventListener('click', function () {
    scLogging = true;
    scEditing = false;
    renderPartyEditor();
    renderLogForm();
    var firstVp = $('scformrows').querySelector('.sc-vp');
    if (firstVp) firstVp.focus();
  });
  $('sccancel').addEventListener('click', function () {
    scLogging = false;
    renderLogForm();
  });
  $('scsave').addEventListener('click', saveLoggedGame);
  $('scformrows').addEventListener('input', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('sc-vp')) {
      autoHighlightScoreWinners();
    }
  });
  $('scformrows').addEventListener('change', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('sc-pin')) {
      var row = e.target.closest('.sc-prow');
      if (row) {
        row.classList.toggle('out', !e.target.checked);
        if (!e.target.checked) {
          var btn = row.querySelector('.sc-crown');
          if (btn) btn.setAttribute('aria-pressed', 'false');
          row.classList.remove('winner');
        }
      }
      autoHighlightScoreWinners();
    }
  });
  $('scformrows').addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.sc-crown') : null;
    if (!btn) return;
    var row = btn.closest('.sc-prow');
    var chk = row && row.querySelector('.sc-pin');
    if (chk && !chk.checked) { chk.checked = true; row.classList.remove('out'); }
    scManualWinner = true;
    var on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (row) row.classList.toggle('winner', on);
  });
  $('sclog').addEventListener('click', function (e) {
    var del = e.target.closest ? e.target.closest('[data-delmatch]') : null;
    if (!del) return;
    var id = del.getAttribute('data-delmatch');
    var idx = -1;
    for (var i = 0; i < matches.length; i++) if (matches[i].id === id) { idx = i; break; }
    if (idx < 0) return;
    undoPack = null;
    lastDeletedMatch = { idx: idx, match: matches.splice(idx, 1)[0] };
    save();
    renderScoreboard();
    showUndo('Removed logged game.');
  });

  // Backup & Data events
  $('exportdata').addEventListener('click', exportBackup);
  $('scbackupbtn').addEventListener('click', exportBackup);
  $('importdata').addEventListener('click', function () {
    $('importfile').value = '';
    $('importfile').click();
  });
  $('importfile').addEventListener('change', function () {
    var f = $('importfile').files && $('importfile').files[0];
    if (f) importBackupFile(f);
  });

  // DNA card events (copy seed)
  $('info').addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#copyseed')) {
      copyText(cur, 'Seed copied.', $('copyseed'));
    }
  });

  // Setup auto-pick rules, 1-tap rerolls, and Black Market deck
  $('notes').addEventListener('click', function (e) {
    var pickBtn = e.target.closest ? e.target.closest('[data-pick-rule]') : null;
    if (pickBtn) { openRules(pickBtn.getAttribute('data-pick-rule'), false); return; }
    var reBtn = e.target.closest ? e.target.closest('[data-reroll-pick]') : null;
    if (reBtn) { rerollSetupPick(reBtn.getAttribute('data-reroll-pick')); return; }
    if (e.target.closest && e.target.closest('[data-open-bm]')) { openBlackMarket(); }
  });
  $('bmclose').addEventListener('click', closeBlackMarket);
  $('bmdraw').addEventListener('click', bmDraw3);
  $('bmreturn').addEventListener('click', bmReturnAll);
  $('bmnew').addEventListener('click', bmNewDeck);
  $('bmhand').addEventListener('click', function (e) {
    var buyBtn = e.target.closest ? e.target.closest('[data-bmbuy]') : null;
    if (buyBtn) { bmBuyCard(+buyBtn.getAttribute('data-bmbuy')); return; }
    var cardEl = e.target.closest ? e.target.closest('[data-bmrule]') : null;
    if (cardEl) openRules(cardEl.getAttribute('data-bmrule'), false);
  });

  // Card action clicks, unban, undo ban
  document.addEventListener('click', function (e) {
    var unbanBtn = e.target.closest ? e.target.closest('[data-unban]') : null;
    if (unbanBtn) {
      delete banned[unbanBtn.getAttribute('data-unban')];
      save();
      showBans();
      return;
    }
    if (e.target.closest && e.target.closest('#undoban') && lastBan) {
      var prevU = currentKey();
      var banPack = lastBan;
      lastBan = null;
      $('banbar').className = '';
      hideToast();
      animateUndoRestore(banPack.snap, function () {
        banned = banPack.banned;
        restore(banPack.snap);
        touchHist(prevU);
        showBans();
      });
      return;
    }
    var btn = e.target.closest ? e.target.closest('button[data-a]') : null;
    if (btn) {
      var a = btn.getAttribute('data-a');
      var i = +btn.getAttribute('data-i');
      var l = btn.getAttribute('data-l') == '1';
      if (a === 'rules') { closeMenus(); openRules(btn.getAttribute('data-n'), false); return; }
      if (a === 'more') {
        var m = btn.parentNode, open = m.className.indexOf('open') < 0;
        closeMenus();
        if (open) { m.className = 'menu open'; btn.setAttribute('aria-expanded', 'true'); }
        return;
      }
      closeMenus();
      if (a === 're') reroll(i, l);
      else if (a === 'lock') {
        var n = K[i].name;
        if (locked[n]) delete locked[n]; else locked[n] = 1;
        render();
      } else if (a === 'swap') {
        openSearch({ i: i, isL: l });
      } else if (a === 'ban') {
        var c = (l ? LS : K)[i];
        armUndo();
        undoHold = true;
        lastBan = { banned: Object.assign({}, banned), snap: snapshot() };
        banned[c.name] = 1;
        $('banmsg').textContent = 'Banned ' + c.name + '.';
        $('banbar').className = 'on';
        save();
        var replaced = reroll(i, l, 'Banned ' + c.name + '.');
        undoHold = false;
        if (!replaced) showUndo('Banned ' + c.name + '.');
      }
      return;
    }
    if (!e.target.closest || !e.target.closest('.menu')) closeMenus();

    var card = e.target.closest && e.target.closest('.card');
    if (card && !e.target.closest('button')) {
      openRules(card.getAttribute('data-name'), false);
    }
  });

  function closeMenus() {
    [].forEach.call(document.querySelectorAll('.menu.open'), function (x) {
      x.className = 'menu';
      var b = x.querySelector('[data-a="more"]');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if ($('rmodal').classList.contains('open')) { closeRules(); return; }
      if ($('smodal').classList.contains('open')) { closeSearch(); return; }
      if ($('scoremodal').classList.contains('open')) { closeScoreboard(); return; }
      if ($('bmmodal').classList.contains('open')) { closeBlackMarket(); return; }
      if ($('fmodal').classList.contains('open')) { closeFirstPlayer(); return; }
      if ($('jmodal').classList.contains('open')) { closeJust(); return; }
      closeMenus();
      return;
    }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var card = e.target.closest && e.target.closest('.card');
    if (!card || e.target !== card) return;
    e.preventDefault();
    openRules(card.getAttribute('data-name'), false);
  });

  // Sort toggle
  function onSortClick(e) {
    var b = e.target.closest && e.target.closest('[data-sort]');
    if (!b) return;
    var next = b.getAttribute('data-sort');
    if ((next !== 'cost' && next !== 'set') || next === kSort) return;
    kSort = next;
    render();
  }
  $('ksort').addEventListener('click', onSortClick);

  $('rerolland').addEventListener('click', rerollAllLand);

  // Expansions & My Collection events
  $('all').addEventListener('click', function () {
    [].forEach.call(document.querySelectorAll('.sc'), function (c) { c.checked = true; });
    clearJp(); showSets(); save();
  });
  $('none').addEventListener('click', function () {
    [].forEach.call(document.querySelectorAll('.sc'), function (c) { c.checked = false; });
    clearJp(); showSets(); save();
  });
  $('usecol').addEventListener('click', function () {
    if (!myCollection || !myCollection.length) return;
    setChecks(myCollection);
    clearJp();
    save();
    showToast('Selected My Collection (' + myCollection.length + ' sets).');
  });
  $('savecol').addEventListener('click', function () {
    var s = sel();
    if (!s.length) { showToast('Tick at least 1 expansion first.'); return; }
    myCollection = s.slice();
    syncCollectionUI();
    save();
    showToast('Saved ' + s.length + ' sets to My Collection.');
  });
  $('resetcol').addEventListener('click', function () {
    myCollection = null;
    syncCollectionUI();
    save();
    showToast('Collection reset to all 17 expansions.');
  });

  $('randsets').addEventListener('click', function () {
    var pick = applyRandomSets($('rcount').value * 1, 'randnote');
    if (!pick) return;
    save();
    $('randnote').textContent = 'Random sets: ' + alphaSets(pick).join(', ') + '. Other settings unchanged.';
  });

  // Theme control (top-left button)
  $('themequick').addEventListener('click', function () {
    var order = ['auto', 'light', 'dark'];
    var next = order[(order.indexOf(themePref) + 1) % order.length];
    setTheme(next);
    showToast('Appearance: ' + next.charAt(0).toUpperCase() + next.slice(1));
  });

  // Players sync
  function refreshPlayers() {
    $('jpplayers').value = $('players').value;
    showOpts();
    if (K.length) {
      setup();
      render();
      var h = findHist(activeHist) || matchHist();
      if (h) {
        h.snap = cloneSnap(snapshot());
        h.players = $('players').value;
        activeHist = h.id;
        showH();
      }
    }
    save();
  }
  $('jpplayers').addEventListener('change', function () { $('players').value = $('jpplayers').value; refreshPlayers(); });
  $('players').addEventListener('change', refreshPlayers);

  $('toastundo').addEventListener('click', undoLast);
  $('toastrefresh').addEventListener('click', function () { location.reload(); });
  $('jpcount').addEventListener('change', save);
  $('rcount').addEventListener('change', save);

  // Just Play
  function tumbleDice(done) {
    var d = $('dice');
    if (reducedMotion()) { done(); return; }
    d.classList.remove('tumble');
    void d.offsetWidth;
    d.classList.add('tumble');
    setTimeout(function () { d.classList.remove('tumble'); done(); }, 650);
  }
  $('just').addEventListener('click', function () {
    if ($('just').disabled) return;
    $('just').disabled = true;
    closeJust();
    tumbleDice(function () { $('just').disabled = false; runJust(); });
  });
  function runJust() {
    var prev = { settings: settings(), sets: sel(), seed: $('seed').value, snap: K.length ? snapshot() : null, locked: Object.assign({}, locked), warn: $('warn').textContent };
    $('players').value = $('jpplayers').value;
    var pick = applyRandomSets($('jpcount').value * 1, 'jpnote');
    if (!pick) { openJust(); return; }
    var size = $('size').value * 1, oldLand = $('lcount').value;
    minSetsReq = Math.min(pick.length, size);
    var genres = Object.keys(G).filter(function (g) { return g !== 'Any (pure random)' && canSupport(g); });
    if (!genres.length) genres = ['Any (pure random)'];
    $('genre').value = genres[Math.floor(Math.random() * genres.length)];
    picked = '';
    showG();
    var landN = Math.floor(Math.random() * 3);
    $('lcount').value = String(landN);
    $('seed').value = '';
    seedPinned = false;
    showOpts();
    var ok = gen();
    minSetsReq = 1;
    $('lcount').value = oldLand;
    showOpts();
    if (ok) {
      var kept = ($('warn').textContent.match(/^Unlocked .*? pool\./) || [])[0] || '';
      showWarn([kept, issues(K).join(' ')].filter(Boolean).join(' '));
      if (H[0] && H[0].snap) H[0].snap.warn = $('warn').textContent;
      save();
    }
    var used = {};
    K.forEach(function (c) { used[c.set] = 1; });
    if (!ok || K.length !== size) {
      setChecks(prev.sets);
      applySettings(prev.settings);
      locked = prev.locked;
      $('jpplayers').value = $('players').value;
      if (prev.snap) restore(prev.snap);
      else { K = []; LS = []; render(); }
      $('seed').value = prev.seed;
      seedPinned = !!String(prev.seed || '').trim();
      showOpts();
      showWarn(prev.warn);
      $('jpnote').textContent = 'Just Play could not build a kingdom from ' + alphaSets(pick).join(', ') + '. Previous settings were restored.';
      save();
      openJust();
      return;
    }
    $('jpnote').textContent = 'Just Play chose ' + alphaSets(pick).join(', ') + ' · ' + $('genre').value + ' · ' + LS.length + (LS.length === 1 ? ' landscape' : ' landscapes') + ' · ' + $('players').value + ' players. Kingdom uses ' + alphaSets(Object.keys(used)).join(', ') + '.';
    save();
    scrollKingdom();
  }
  function openJust() { syncCollectionUI(); openSheet('jmodal'); $('jclose').focus(); }
  function closeJust() { closeSheet('jmodal', $('dice')); }
  $('dice').addEventListener('click', openJust);
  $('jclose').addEventListener('click', closeJust);

  // Copy, Share, Save, History
  $('copy').addEventListener('click', function () { copyText(txt(), 'Copied kingdom text.', $('copy')); });
  $('share').addEventListener('click', function () {
    var link = location.href.split('#')[0] + '#' + shareHash();
    try { history.replaceState(null, '', link); } catch (e) {}
    copyText(link, 'Share link copied.', $('share'));
  });
  $('sharesheet').addEventListener('click', function () {
    if (!K.length) return;
    var link = location.href.split('#')[0] + '#' + shareHash();
    try { history.replaceState(null, '', link); } catch (e) {}
    var payload = { title: 'Dominion kingdom', text: txt(), url: link };
    if (navigator.share) {
      navigator.share(payload).then(function () { flashCopy($('sharesheet'), 'Shared.'); }, function (err) {
        if (err && err.name === 'AbortError') return;
        copyText(txt() + '\n' + link, 'Copied.', $('sharesheet'));
      });
      return;
    }
    copyText(txt() + '\n' + link, 'Copied.', $('sharesheet'));
  });

  $('clearhist').addEventListener('click', function () { H = []; activeHist = null; save(); showH(); });
  $('hist').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-hist]') : null;
    if (!b) return;
    clearJp();
    var h = H[+b.getAttribute('data-hist')];
    if (h && h.snap) { activeHist = h.id; restore(h.snap); scrollKingdom(); }
    else if (h && h.s) gen(h.s);
  });

  $('savek').addEventListener('click', function () {
    if (!K.length) return;
    $('savename').hidden = false;
    $('savetitle').value = setName || '';
    $('savetitle').focus();
  });
  $('savecancel').addEventListener('click', function () { $('savename').hidden = true; });
  $('saveok').addEventListener('click', function () {
    if (!K.length) return;
    var name = ($('savetitle').value || '').trim() || ('Saved ' + saveSeq);
    saveSeq++;
    S.unshift({ id: newId(), name: name, s: cur, t: K.map(function (c) { return c.name; }).join(', '), snap: cloneSnap(snapshot()), time: Date.now() });
    $('savename').hidden = true;
    if (!save()) { S.shift(); showS(); return; }
    showS();
    flashCopy($('savek'), 'Saved.');
    burstConfetti();
  });
  $('saved').addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('button') : null;
    if (!t) return;
    clearJp();
    if (t.getAttribute('data-loadsave') != null) {
      var s = S[+t.getAttribute('data-loadsave')];
      if (s && s.snap) {
        restore(s.snap);
        var hit = matchHist();
        activeHist = hit ? hit.id : null;
        showH();
        scrollKingdom();
      }
      return;
    }
    if (t.getAttribute('data-rename') != null) {
      var box = t.parentNode.parentNode.querySelector('.renamebox');
      if (box) { box.hidden = false; var inp = box.querySelector('.renamein'); if (inp) inp.focus(); }
      return;
    }
    if (t.getAttribute('data-renameok') != null) {
      var i = +t.getAttribute('data-renameok'), inp2 = t.parentNode.querySelector('.renamein'), nm = inp2 && inp2.value.trim();
      if (S[i] && nm) { S[i].name = nm; save(); showS(); }
      return;
    }
    if (t.getAttribute('data-delsave') != null) {
      S.splice(+t.getAttribute('data-delsave'), 1);
      save();
      showS();
    }
  });

  // Scoped option/expansion change listeners
  $('sets').addEventListener('change', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('sc')) {
      showSets();
      clearJp();
      showOpts();
      save();
    }
  });
  $('optsbox').addEventListener('change', function (e) {
    if (!e.target || e.target.id === 'players') return;
    clearJp();
    showOpts();
    save();
  });
  $('seed').addEventListener('input', function () { seedPinned = !!$('seed').value.trim(); showOpts(); });
  $('replayseed').addEventListener('click', function () {
    if (!cur || cur === 'rulebook') return;
    $('seed').value = cur;
    seedPinned = true;
    showOpts();
    showToast('Seed ' + cur + ' ready to replay.');
  });
  $('genre').addEventListener('change', function () { picked = ''; showG(); showOpts(); });
  window.addEventListener('hashchange', openHash);

  // Standard Sets dropdown
  $('stdset').innerHTML = stdExpansions().map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('');
  showStd();
  $('stdset').addEventListener('change', showStd);
  $('stdlist').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-std]') : null;
    if (b) loadStd(+b.getAttribute('data-std'));
  });

  // Bind swipe-to-dismiss sheets
  bindSheet('rmodal', closeRules, '#rbody');
  bindSheet('jmodal', closeJust, '#justplay');
  bindSheet('smodal', closeSearch, '#slist');
  bindSheet('fmodal', closeFirstPlayer, '.fp-body');
  bindSheet('bmmodal', closeBlackMarket, '.bm-body');
  bindSheet('scoremodal', closeScoreboard, '.sc-body');

  // Native iOS switch feature detection
  var nativeSwitch = 'switch' in document.createElement('input');
  [].forEach.call(document.querySelectorAll('input[switch]'), function (el) {
    if (nativeSwitch) el.classList.remove('sw');
    else el.classList.add('sw');
  });

  // Smooth Apple-style Large Title -> Compact frosted navbar morph on scroll
  (function () {
    var hero = document.querySelector('header.hero'), nav = $('navbar'), navTitle = $('navtitle'), tick = false;
    function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
    function smooth(v) { var t = clamp01(v); return t * t * (3 - 2 * t); }
    function sync() {
      tick = false;
      var y = Math.max(0, window.scrollY || 0);
      var span = Math.max(64, (hero.offsetHeight || 104) - 24);
      var p = clamp01(y / span);

      var heroMetaO = 1 - smooth(p / 0.52);
      var heroTitleO = 1 - smooth((p - 0.14) / 0.56);
      var navGlass = smooth((p - 0.06) / 0.66);
      var navPill = 1 - smooth((p - 0.08) / 0.54);
      var navTitleP = smooth((p - 0.42) / 0.50);

      hero.style.setProperty('--hero-p', p.toFixed(4));
      hero.style.setProperty('--hero-meta-o', heroMetaO.toFixed(4));
      hero.style.setProperty('--hero-title-o', heroTitleO.toFixed(4));

      nav.style.setProperty('--nav-glass', navGlass.toFixed(4));
      nav.style.setProperty('--nav-pill', navPill.toFixed(4));
      nav.style.setProperty('--nav-title', navTitleP.toFixed(4));

      var on = navGlass > 0.12;
      nav.classList.toggle('on', on);
      if (navTitle) navTitle.setAttribute('aria-hidden', navTitleP > 0.5 ? 'false' : 'true');
    }
    window.addEventListener('scroll', function () {
      if (tick) return;
      tick = true;
      requestAnimationFrame(sync);
    }, { passive: true });
    window.addEventListener('resize', sync);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
    sync();
  })();

  // Fix iOS touchstart scroll-shrink bug: cancel .pressed as soon as finger moves > 8px
  var touchStartPos = null;
  function clearPressed() {
    touchStartPos = null;
    [].forEach.call(document.querySelectorAll('.pressed'), function (el) { el.classList.remove('pressed'); });
  }
  document.addEventListener('touchstart', function (e) {
    if (reducedMotion() || !e.touches || !e.touches.length) return;
    var t = e.target.closest ? e.target.closest('button,.card,.t-card') : null;
    if (!t) return;
    touchStartPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    t.classList.add('pressed');
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!touchStartPos || !e.touches || !e.touches.length) return;
    var dx = e.touches[0].clientX - touchStartPos.x;
    var dy = e.touches[0].clientY - touchStartPos.y;
    if (dx * dx + dy * dy > 64) clearPressed();
  }, { passive: true });
  document.addEventListener('touchend', clearPressed, { passive: true });
  document.addEventListener('touchcancel', clearPressed, { passive: true });

  // Standalone & Wake Lock
  if (navigator.standalone || window.matchMedia('(display-mode: standalone)').matches) {
    document.documentElement.classList.add('standalone');
  }
  var wakeLock = null;
  function keepAwake() {
    if (!navigator.wakeLock || document.visibilityState != 'visible') return;
    navigator.wakeLock.request('screen').then(function (lock) {
      wakeLock = lock;
      lock.addEventListener('release', function () { if (wakeLock === lock) wakeLock = null; });
    }, function () {});
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState == 'visible') keepAwake(); });
  keepAwake();

  // Smart Service Worker registration (no jarring mid-session reload!)
  if ('serviceWorker' in navigator) {
    var hadSW = !!navigator.serviceWorker.controller, swReg = null;
    function checkSW() { if (swReg) swReg.update(); }
    navigator.serviceWorker.register('./service-worker.js', { updateViaCache: 'none' }).then(function (reg) {
      swReg = reg;
      reg.update();
      reg.addEventListener('updatefound', function () {
        var w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', function () {
          if (w.state === 'installed' && navigator.serviceWorker.controller) {
            w.postMessage({ type: 'skip' });
          }
        });
      });
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadSW) { hadSW = true; return; }
      if (Date.now() - bootTime < 2200) location.reload();
      else showUpdateToast();
    });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') checkSW(); });
    window.addEventListener('pageshow', checkSW);
  }

  /* ---- Boot ---- */
  function finishBootUI(loadedData, skipSave) {
    ensureParties();
    if (window.__applyTheme) window.__applyTheme(themePref);
    syncThemeUI();
    syncCollectionUI();
    showG();
    showSets();
    showOpts();
    showBans();
    renderScoreSummary();
    renderBackupUI();
    try {
      if (!openHash()) {
        if (loadedData && loadedData.kingdom) restore(loadedData.kingdom);
      }
      if (hashValue().indexOf('k=') !== 0 && (!activeHist || !findHist(activeHist))) {
        var hit = matchHist();
        activeHist = hit ? hit.id : null;
      }
      if (hashValue() === 'notes') scrollNotes();
      if (!skipSave) save();
      showH();
      showS();
      renderScoreSummary();
      renderBackupUI();
    } catch (e) {
      $('err').textContent = 'Error: ' + e.message;
    }
  }

  var saved = load();
  requestPersistentStorage();
  if (saved) {
    finishBootUI(saved, false);
  } else {
    finishBootUI(null, true);
    // If localStorage was cleared, recover automatically from IndexedDB mirror before writing empty state
    idbRead(function (raw) {
      if (raw) {
        try {
          var recovered = applyLoadedData(JSON.parse(raw));
          if (recovered) {
            localStorage.setItem('domrand2', raw);
            finishBootUI(recovered, false);
            showToast('Restored your data from on-device backup.');
            return;
          }
        } catch (e) {}
      }
      save();
    });
  }
})();
