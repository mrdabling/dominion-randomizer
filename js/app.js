(function (root) {
  'use strict';

  var App = (root.DomApp = root.DomApp || {});
  var DD = App.data;
  if (!DD) return;

  var Core = App.core;
  var S = App.state;
  var Engine = App.engine;
  var Scoreboard = App.scoreboard;
  var Sheets = App.sheets;
  var Storage = App.storage;

  var $ = Core.$;
  var esc = Core.esc;
  var SVG = Core.SVG;
  var D = DD.D, E2 = DD.E2, TN = DD.TN, TD = DD.TD, GD = DD.GD;
  var LIAISON = DD.LIAISON, STDSETS = DD.STDSETS, SPLIT = DD.SPLIT;

  window.onerror = function (m, src, line, col, err) {
    var msg = String(m || '');
    if (/^(Uncaught )?Script error\.?$/.test(msg) && !src && !line && !err) return;
    if ($('err')) $('err').textContent = 'Error: ' + msg;
  };

  /* ---- Initial Static Control Population ---- */
  var allSetNames = Core.alphaSets(Object.keys(D));
  $('sets').innerHTML = allSetNames.map(function (s) {
    var ed = E2.indexOf(s) >= 0 ? '<span class="ed-pill">2e</span>' : '';
    return '<label class="set-tile on"><input type="checkbox" class="sc" value="' + esc(s) + '" checked>' +
      Core.gi(s) +
      '<span class="set-name">' + esc(s) + ed + '</span>' +
      '<span class="set-chk" aria-hidden="true">' + SVG.check + '</span></label>';
  }).join('');

  $('genre').innerHTML = Object.keys(Engine.G).concat(['Surprise Me']).map(function (g) {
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

  /* ---- Summaries & Warnings ---- */
  function showG() {
    var e = $('gdesc');
    if (!e) return;
    var g = $('genre').value;
    e.textContent = (GD[g] || '') + (g === 'Surprise Me' && S.picked ? ' Picked: ' + S.picked + '.' : '');
  }

  function showWarn(msg) {
    $('warn').textContent = msg || '';
    var d = $('dockwarn');
    d.textContent = msg || '';
    d.hidden = !msg;
    d.classList.toggle('on', !!msg);
  }

  function syncSetTiles() {
    [].forEach.call(document.querySelectorAll('#sets .set-tile'), function (lab) {
      var inp = lab.querySelector('.sc');
      lab.classList.toggle('on', !!(inp && inp.checked));
    });
  }

  function showSets() {
    var s = Engine.sel();
    syncSetTiles();
    $('setsum').textContent = s.length ? (s.length + ' of ' + Object.keys(D).length + ' selected') : 'No expansions selected';
  }

  function setChecks(list) {
    [].forEach.call(document.querySelectorAll('.sc'), function (c) { c.checked = list.indexOf(c.value) >= 0; });
    Engine.invalidatePool();
    showSets();
  }

  function chooseSets(n) {
    var srcPool = Object.keys(D), need = $('size').value * 1, best = null, bestSize = -1;
    var tries = Math.max(24, srcPool.length * 4);
    if (n > srcPool.length) n = srcPool.length;
    if (n <= 0) return null;
    for (var t = 0; t < tries; t++) {
      var pick = Core.shuffleArr(srcPool).slice(0, n), sz = Engine.poolSize(pick);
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
    var bits = [
      ($('players').value || 4) + ' players',
      g === 'Surprise Me' && S.picked ? 'Surprise Me: ' + S.picked : g,
      $('size').value + ' cards',
      $('lcount').value + ($('lcount').value === '1' ? ' landscape' : ' landscapes')
    ];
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
    var names = Object.keys(S.banned);
    $('bans').innerHTML = names.length
      ? names.map(function (n) { return '<button type="button" class="s" data-unban="' + esc(n) + '">' + esc(n) + ' ×</button>'; }).join('')
      : 'No banned cards.';
  }

  function showLandBtn() {
    var on = S.LS.length > 0;
    $('lhead').hidden = !on;
    if (!on) return;
    var btn = $('rerolland');
    btn.disabled = !Engine.canRerollAllLand();
    btn.title = btn.disabled ? 'No other landscape in the selected expansions can replace these.' : '';
  }

  /* ---- Card, DNA & Checklist Rendering ---- */
  function cardHtml(c, i, isL) {
    var tg = [c.note || '', c.tags.split('').map(function (t) { return TN[t]; }).filter(Boolean).join(' · ')].filter(Boolean).join(' · ');
    var ty = isL ? c.kind : Core.tyStr(c.types);
    if (!isL && LIAISON.indexOf(c.name) >= 0) ty += (ty ? ' - ' : '') + 'Liaison';
    if (!isL && Core.isAtk(c) && c.types.indexOf('K') < 0) ty += (ty ? ' - ' : '') + 'Attack pile';
    var title = esc(c.name).replace(/\//g, '/<wbr>') + (c.name === 'Farm' ? ' <span class="old">formerly Harem</span>' : '');
    var pile = SPLIT[c.name] ? '<div class="pile">' + esc(SPLIT[c.name].txt) + '</div>' : '';
    var bar = Core.barColor(c, isL), plain = c.name.replace(/ \(split\)$/, '');
    var costHtml = c.cost !== '' ? (function () {
      var k = Core.ci(c.cost);
      return '<span class="cost' + (k ? ' ci' : '') + '" data-c="' + esc(Core.fmt(c.cost)) + '">' + (k || esc(Core.fmt(c.cost))) + '</span>';
    })() : '';
    var isLocked = !isL && !!S.locked[c.name];
    var isChanged = Core.isChangedFromBase(c, !!isL, S.baseK, S.baseLS);
    var chKind = isChanged ? (S.changeKinds[(isL ? 'L:' : 'K:') + c.name] || (isL ? 'changed' : 'reroll')) : '';
    var chLabel = chKind === 'swap' ? 'Swapped' : (chKind === 'changed' ? 'Changed' : 'Rerolled');
    var chIcon = chKind === 'swap' ? SVG.swap : SVG.reroll;
    var chTip = S.setName ? 'Changed from standard set' : 'Changed from base seed';
    var flags = [];
    if (isChanged) flags.push('<span class="rerolled-lab" title="' + esc(chTip) + '">' + chIcon + ' ' + chLabel + '</span>');
    if (isLocked) flags.push('<span class="locklab">' + SVG.lock + ' Locked</span>');
    var flagsHtml = flags.length ? '<div class="card-flags">' + flags.join('') + '</div>' : '';

    var lockBtn = isL ? '' : '<button type="button" class="s btn-ico' + (isLocked ? ' locked-on' : '') + '" data-a="lock" data-i="' + i + '" aria-pressed="' + (isLocked ? 'true' : 'false') + '" aria-label="' + (isLocked ? 'Unlock ' : 'Lock ') + esc(plain) + '" title="' + (isLocked ? 'Unlock' : 'Lock') + '">' + (isLocked ? SVG.lock : SVG.unlock) + '</button>';
    var popBtns = '<button type="button" class="s" data-a="swap" data-i="' + i + '" data-l="' + (isL ? 1 : 0) + '">' + SVG.swap + ' Swap ' + (isL ? 'landscape' : 'card') + '…</button>' +
      '<button type="button" class="s danger" data-a="ban" data-i="' + i + '" data-l="' + (isL ? 1 : 0) + '">' + SVG.ban + ' Ban</button>';
    var more = '<div class="menu"><button type="button" class="s btn-ico" data-a="more" data-i="' + i + '" data-l="' + (isL ? 1 : 0) + '" aria-expanded="false" aria-label="More actions for ' + esc(plain) + '" title="More">' + SVG.more + '</button><div class="pop">' + popBtns + '</div></div>';
    var ariaLbl = esc(plain) + (isChanged ? ', ' + chTip.toLowerCase() : '') + (isLocked ? ', locked' : '') + ', open rules';

    return '<div class="card' + (isL ? ' land' : '') + (c.name.indexOf('/') >= 0 ? ' split' : '') + (isChanged ? ' rerolled' : '') + (isLocked ? ' lock' : '') + (bar === '#f3efe6' ? ' bar-white' : '') + '" data-name="' + esc(c.name) + '" role="button" tabindex="0" aria-label="' + ariaLbl + '" style="border-top-color:' + bar + (S.dealNext ? ';--n:' + (S.dealSeq++) : '') + '">' +
      '<div class="hd"><b>' + title + '</b>' + costHtml + '</div>' +
      '<div class="set">' + Core.gi(c.set) + '<span>' + esc(c.set) + '</span></div>' +
      '<div class="ty">' + esc(ty) + '</div>' +
      pile +
      (tg ? '<div class="tags">' + esc(tg) + '</div>' : '') +
      flagsHtml +
      '<div class="acts">' +
      '<button type="button" class="s btn-reroll" data-a="re" data-i="' + i + '" data-l="' + (isL ? 1 : 0) + '" aria-label="Reroll ' + esc(plain) + '">' + SVG.reroll + ' Reroll</button>' +
      lockBtn + more +
      '</div></div>';
  }

  function renderDna() {
    if (!S.K.length) {
      $('infobox').hidden = true;
      $('info').innerHTML = '';
      $('infosum').textContent = 'Cost curve, tags, and seed';
      return;
    }
    $('infobox').hidden = false;
    var g = Engine.activeGenre();
    var label = S.setName
      ? ('Standard set: ' + S.setName + (S.setChanged ? ' (changed)' : ''))
      : (g === 'Any (pure random)' ? 'Pure random' : g);
    var setsCount = Object.keys(S.K.reduce(function (o, c) { o[c.set] = 1; return o; }, {})).length;
    var sumBits = [label];
    if (!S.setName && S.cur) sumBits.push('Seed ' + S.cur);
    sumBits.push(setsCount + (setsCount === 1 ? ' set' : ' sets'));
    $('infosum').textContent = sumBits.join(' · ');
    var stats = [
      ['Villages', Engine.cnt(S.K, 'v')],
      ['Draw', Engine.cnt(S.K, 'd')],
      ['Trash', Engine.cnt(S.K, 't')],
      ['Attacks', Engine.att(S.K)],
      ['+Buy', Engine.cnt(S.K, 'b')],
      ['Sets', setsCount]
    ];

    var buckets = [
      { key: '$2', n: 0 },
      { key: '$3', n: 0 },
      { key: '$4', n: 0 },
      { key: '$5', n: 0 },
      { key: '$6+', n: 0 }
    ];
    var spec = 0;
    S.K.forEach(function (c) {
      if (/[PD]/.test(c.cost)) { spec++; return; }
      var v = Core.num(c.cost);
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

    var seedBtn = !S.setName && S.cur
      ? '<button type="button" class="seed-pill" id="copyseed" title="Tap to copy seed">' + SVG.copy + ' Seed ' + esc(S.cur) + '</button>'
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

  function renderChecklist() {
    if (!S.K.length) {
      $('notes').innerHTML = '<div class="hint">The setup checklist appears after a kingdom is generated.</div>';
      $('setupsum').textContent = 'Extra piles, tokens, and special rules';
      return;
    }
    var n = S.notes.length;
    $('setupsum').textContent = n ? (n + (n === 1 ? ' item' : ' items') + ' · ' + ($('players').value || 4) + ' players') : 'Standard setup only';
    var GN = { p: 'Piles to add', t: 'Tokens, mats and player items', s: 'Special setup and rules' };
    var html = '<div class="hint">Scaled for ' + ($('players').value || 4) + ' players. Anything not listed here uses the standard Dominion setup.</div>';
    ['p', 't', 's'].forEach(function (cat) {
      var rows = S.notes.filter(function (x) { return x.c === cat; });
      if (!rows.length) return;
      html += '<h3>' + GN[cat] + '</h3><ul>' + rows.map(function (x) {
        return '<li>' + x.t + '</li>';
      }).join('') + '</ul>';
    });
    $('notes').innerHTML = html;
  }

  function cmpShown(a, b) {
    return S.kSort === 'set' ? (a.set.localeCompare(b.set) || Core.cmpCost(a, b)) : Core.cmpCost(a, b);
  }
  function shownKingdom() {
    return S.K.map(function (_, i) { return i; }).sort(function (i, j) { return cmpShown(S.K[i], S.K[j]); });
  }
  function syncSort() {
    [].forEach.call(document.querySelectorAll('#ksort button'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-sort') === S.kSort ? 'true' : 'false');
    });
  }

  function renderGrid() {
    var order = shownKingdom();
    if (S.kSort !== 'set') {
      return order.map(function (i) { return cardHtml(S.K[i], i, 0); }).join('');
    }
    var groups = [], bySet = {};
    order.forEach(function (i) {
      var s = S.K[i].set;
      if (!bySet[s]) { bySet[s] = []; groups.push(s); }
      bySet[s].push(i);
    });
    return groups.map(function (s) {
      var idxs = bySet[s];
      var dots = idxs.map(function (i) {
        return '<span class="sg-dot" style="background:' + Core.barColor(S.K[i], 0) + '" aria-hidden="true"></span>';
      }).join('');
      var head = '<div class="set-group-head">' +
        '<span class="sg-left">' + Core.gi(s) + '<b>' + esc(s) + '</b></span>' +
        '<span class="sg-right"><span class="sg-dots">' + dots + '</span><span class="sg-cnt">' + idxs.length + (idxs.length === 1 ? ' pile' : ' piles') + '</span></span>' +
        '</div>';
      return head + idxs.map(function (i) { return cardHtml(S.K[i], i, 0); }).join('');
    }).join('');
  }

  function render() {
    S.K.sort(Core.cmpCost);
    S.dealSeq = 0;
    $('grid').innerHTML = renderGrid();
    $('land').innerHTML = S.LS.map(function (c, i) { return cardHtml(c, i, 1); }).join('');
    showLandBtn();
    $('emptyk').hidden = S.K.length > 0;
    $('kingacts').hidden = !S.K.length;
    $('bansec').hidden = !S.K.length;
    $('setupsec').hidden = !S.K.length;
    $('ksort').hidden = !S.K.length;
    syncSort();

    if (S.dealNext && !Core.reducedMotion()) {
      [].forEach.call(document.querySelectorAll('#grid .card, #land .card'), function (el) { el.classList.add('deal'); });
    }
    if (!Core.reducedMotion()) {
      var flipCls = S.flipBack ? 'flipback' : 'flipin';
      (S.flipNames.length ? S.flipNames : (S.flipName ? [S.flipName] : [])).forEach(function (nm) {
        var flipped = document.querySelector('.card[data-name="' + String(nm).replace(/"/g, '') + '"]');
        if (flipped) flipped.classList.add(flipCls);
      });
    }
    S.dealNext = false;
    S.flipName = '';
    S.flipNames = [];
    S.flipBack = false;

    renderDna();
    renderChecklist();
    showBans();
    Storage.save();
  }

  /* ---- Standard Sets ---- */
  function stdExpansions() {
    var seen = [];
    for (var i = 0; i < STDSETS.length; i++) {
      STDSETS[i].e.forEach(function (s) { if (seen.indexOf(s) < 0) seen.push(s); });
    }
    return Core.alphaSets(seen);
  }

  function showStd() {
    var pick = $('stdset').value || 'Adventures';
    var list = STDSETS.filter(function (s) { return !pick || s.e.indexOf(pick) >= 0; }).slice().sort(function (a, b) { return a.n.localeCompare(b.n); });
    $('stdsum').textContent = STDSETS.length + ' rulebook kingdoms';
    $('stdlist').innerHTML = list.map(function (s) {
      var i = STDSETS.indexOf(s);
      return '<button type="button" class="s" data-std="' + i + '"><div class="htop">' + esc(s.n) + '</div><div class="hseed">' + esc(Core.alphaSets(s.e).join(', ')) + '</div><div class="hcards">' + esc(s.k.slice(0, 4).join(', ')) + (s.k.length > 4 ? '…' : '') + '</div></button>';
    }).join('') || '<div class="hint">No standard sets for that expansion.</div>';
  }

  /* ---- Animations ---- */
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
    if (Core.reducedMotion()) { apply(); return; }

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

  function animateUndoRestore(snap, applyFn) {
    flushPendingSwap();
    if (!snap || Core.reducedMotion()) { applyFn(); return; }
    var curMap = {}, curNotes = {};
    S.K.forEach(function (c) { curMap[Core.canon(c.name)] = 1; });
    S.LS.forEach(function (l) { curMap[l.name] = 1; curNotes[l.name] = l.note || ''; });

    var snapMap = {}, snapNotes = {}, returning = [];
    (snap.K || []).forEach(function (n) {
      var cn = Core.canon(n);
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
    S.K.forEach(function (c) { if (!snapMap[Core.canon(c.name)]) outgoing.push(c.name); });
    S.LS.forEach(function (l) {
      if (!snapMap[l.name] || snapNotes[l.name] !== (l.note || '')) outgoing.push(l.name);
    });

    animateSwap(returning, function () {
      S.flipNames = returning.slice();
      S.flipBack = true;
      applyFn();
    }, outgoing, true);
  }

  function burstConfetti() {
    if (Core.reducedMotion()) return;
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

  /* ---- Theme Switcher ---- */
  function syncThemeUI() {
    var qb = $('themequick');
    if (qb) {
      qb.innerHTML = S.themePref === 'dark' ? SVG.moon : (S.themePref === 'light' ? SVG.sun : SVG.auto);
      var cap = S.themePref === 'dark' ? 'Dark' : (S.themePref === 'light' ? 'Light' : 'Auto');
      qb.title = 'Appearance: ' + cap + ' (tap to switch)';
      qb.setAttribute('aria-label', 'Appearance: ' + cap + '. Tap to switch');
    }
  }

  function setTheme(mode) {
    if (mode !== 'auto' && mode !== 'light' && mode !== 'dark') mode = 'auto';
    S.themePref = mode;
    if (window.__applyTheme) window.__applyTheme(S.themePref);
    syncThemeUI();
    Storage.save();
  }

  /* ---- Toast, Copy, Undo ---- */
  var NL = String.fromCharCode(10);
  function txt() {
    return 'Dominion kingdom (' + (S.setName ? 'standard set ' + S.setName + (S.setChanged ? ', changed' : '') : 'seed ' + S.cur) + ')' + NL +
      S.K.map(function (c) { return '- ' + c.name + ' (' + Core.fmt(c.cost) + ', ' + c.set + ')'; }).join(NL) +
      (S.LS.length ? NL + 'Landscapes:' + NL + S.LS.map(function (c) { return '- ' + c.name + ' [' + c.kind + ']' + (c.note ? ' ' + c.note : ''); }).join(NL) : '') +
      NL + 'Setup:' + NL +
      S.notes.map(function (x) {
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
    t.classList.remove('on', 'interactive');
    t.setAttribute('aria-hidden', 'true');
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
    t.classList.remove('interactive');
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, ms || 2200);
  }

  function showUpdateToast() {
    clearTimeout(toastHideTimer);
    $('toasttext').textContent = 'Update available — tap to reload.';
    $('toastundo').hidden = true;
    $('toastrefresh').hidden = false;
    var t = $('toastmsg');
    t.setAttribute('aria-hidden', 'false');
    t.classList.add('on', 'interactive');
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

  function armUndo() {
    if (S.undoHold || !S.K.length) return;
    S.lastDeletedMatch = null;
    S.lastDeletedParty = null;
    S.undoPack = {
      snap: Core.cloneSnap(Engine.snapshot()),
      banned: Object.assign({}, S.banned),
      H: Core.cloneSnap(S.H),
      activeHist: S.activeHist
    };
  }

  function showUndo(msg) {
    if (!S.undoPack && !S.lastDeletedMatch && !S.lastDeletedParty) return;
    clearTimeout(toastHideTimer);
    $('toasttext').textContent = msg;
    $('toastundo').hidden = false;
    $('toastrefresh').hidden = true;
    var t = $('toastmsg');
    t.setAttribute('aria-hidden', 'false');
    t.classList.add('on', 'interactive');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 6000);
  }

  function undoLast() {
    if (S.lastDeletedParty) {
      var dp = S.lastDeletedParty;
      S.lastDeletedParty = null;
      S.parties.splice(Math.min(dp.idx, S.parties.length), 0, dp.party);
      if (Array.isArray(dp.matches) && dp.matches.length) {
        S.matches = S.matches.concat(dp.matches);
        S.matches.sort(function (a, b) { return (b.time || 0) - (a.time || 0); });
      }
      S.activePartyId = dp.prevActiveId || dp.party.id;
      Scoreboard.syncPlayerNamesFromParty();
      hideToast();
      Storage.save();
      Scoreboard.renderScoreboard();
      Scoreboard.renderLogForm();
      showToast('Restored ' + dp.party.name + '.');
      return;
    }
    if (S.lastDeletedMatch) {
      var restored = S.lastDeletedMatch.match;
      S.matches.splice(Math.min(S.lastDeletedMatch.idx, S.matches.length), 0, restored);
      S.parties.forEach(function (pt) { if (restored && pt.id === restored.partyId) delete pt.lastTurnPick; });
      S.lastDeletedMatch = null;
      hideToast();
      Storage.save();
      Scoreboard.renderScoreboard();
      return;
    }
    if (!S.undoPack) return;
    var pack = S.undoPack;
    S.undoPack = null;
    hideToast();
    animateUndoRestore(pack.snap, function () {
      S.banned = pack.banned;
      S.bannedVer++;
      Engine.invalidatePool();
      S.H = pack.H;
      S.activeHist = pack.activeHist;
      Engine.restore(pack.snap);
      Storage.save();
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

  /* ---- History & Saved Kingdoms ---- */
  function usedSets(h) {
    var names = [];
    if (h.snap && h.snap.K) names = h.snap.K.concat((h.snap.LS || []).map(function (x) { return x.name; }));
    else if (h.t) names = String(h.t).split(', ');
    var used = [];
    names.forEach(function (n) {
      var c = Core.findCardMeta(n);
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

  function currentKey() {
    if (!S.K.length) return '';
    return Core.histKey({ s: S.cur, t: S.K.map(function (c) { return c.name; }).join(', '), snap: Engine.snapshot() });
  }

  function findHist(id) { for (var i = 0; i < S.H.length; i++) if (S.H[i].id === id) return S.H[i]; return null; }
  function matchHist() {
    var key = currentKey();
    if (!key) return null;
    for (var i = 0; i < S.H.length; i++) if (Core.histKey(S.H[i]) === key) return S.H[i];
    return null;
  }
  function findHistKey(key) {
    if (!key) return null;
    for (var i = 0; i < S.H.length; i++) if (Core.histKey(S.H[i]) === key) return S.H[i];
    return null;
  }

  function hist() {
    if (!S.K.length) return;
    var st = Engine.settings();
    var entry = {
      id: Core.newId('h'),
      s: S.cur,
      t: S.K.map(function (c) { return c.name; }).join(', '),
      snap: Core.cloneSnap(Engine.snapshot()),
      time: Date.now(),
      genre: st.genre,
      picked: st.picked,
      sets: st.sets,
      players: st.players,
      setName: S.setName || '',
      base: ''
    };
    entry.base = Core.histKey(entry);
    var key = Core.histKey(entry), hit = null;
    S.H.forEach(function (h) { if (!hit && Core.histKey(h) === key) hit = h; });
    if (hit) { S.activeHist = hit.id; showH(); return; }
    S.H.unshift(entry);
    S.H = S.H.slice(0, 10);
    S.activeHist = entry.id;
    Storage.save();
    showH();
  }

  function touchHist(prevKey) {
    if (!S.K.length) return;
    var h = findHist(S.activeHist);
    if (h && prevKey && Core.histKey(h) !== prevKey && Core.histKey(h) !== currentKey()) h = null;
    if (!h) h = findHistKey(prevKey);
    if (!h) h = matchHist();
    var st = Engine.settings();
    if (!h) {
      h = {
        id: Core.newId('h'),
        s: S.cur,
        t: S.K.map(function (c) { return c.name; }).join(', '),
        snap: Core.cloneSnap(Engine.snapshot()),
        time: Date.now(),
        genre: st.genre,
        picked: st.picked,
        sets: st.sets,
        players: st.players,
        base: prevKey || currentKey(),
        rerolled: 1
      };
      S.H.unshift(h);
      S.H = S.H.slice(0, 10);
      S.activeHist = h.id;
      Storage.save();
      showH();
      return;
    }
    S.activeHist = h.id;
    h.s = S.cur;
    h.t = S.K.map(function (c) { return c.name; }).join(', ');
    h.snap = Core.cloneSnap(Engine.snapshot());
    h.genre = st.genre;
    h.picked = st.picked;
    h.sets = st.sets;
    h.players = st.players;
    h.rerolled = Core.histKey(h) !== (h.base || prevKey || Core.histKey(h)) ? 1 : 0;
    h.setName = S.setName || '';
    Storage.save();
    showH();
  }

  function showH() {
    var now = currentKey();
    $('histsun').textContent = S.H.length ? (S.H.length + ' saved in history') : 'Last 10';
    $('hist').innerHTML = S.H.map(function (h, i) {
      var m = histMeta(h);
      var topParts = [esc('Game ' + (i + 1))];
      var tmHtml = Core.whenHtml(h.time);
      if (tmHtml) topParts.push(tmHtml);
      if (m.genre) topParts.push(esc(m.genre === 'Surprise Me' && m.picked ? 'Surprise Me: ' + m.picked : m.genre));
      if (h.setName || (h.snap && h.snap.setName)) topParts.push(esc(h.setName || h.snap.setName));
      var extra = [];
      if (m.players) extra.push(m.players + (m.players === '1' ? ' player' : ' players'));
      if (h.rerolled) extra.push('Rerolled');
      var curNow = (S.activeHist && h.id === S.activeHist) || (now && Core.histKey(h) === now);
      return '<button type="button" data-hist="' + i + '"' + (curNow ? ' class="now"' : '') + '>' +
        '<div class="htop">' + topParts.join(' · ') + (curNow ? ' <span class="badge">Current</span>' : '') + '</div>' +
        (m.sets && m.sets.length ? '<div class="hsets">' + esc(Core.alphaSets(m.sets).join(', ')) + '</div>' : '') +
        '<div class="hseed">' + (extra.length ? esc(extra.join(' · ')) + ' · ' : '') +
        (h.setName || (h.snap && h.snap.setName) || h.s === 'rulebook' || h.s === 'set' ? 'Rulebook set' : 'Seed: ' + esc(h.s || '')) + '</div>' +
        '<div class="hcards">' + esc(Core.preview(h.t)) + '</div></button>';
    }).join('') || '<div class="hint">No kingdoms yet.</div>';
  }

  function showS() {
    var now = currentKey();
    $('savedsum').textContent = S.S.length ? (S.S.length + ' saved') : 'No saved kingdoms';
    $('saved').innerHTML = S.S.map(function (h, i) {
      var curNow = now && h.snap && Core.histKey({ s: h.s, t: h.t, snap: h.snap }) === now;
      return '<div class="saveitem" data-save="' + i + '">' +
        '<button type="button" class="open' + (curNow ? ' now' : '') + '" data-loadsave="' + i + '">' +
        '<div class="htop">' + esc(h.name || 'Saved kingdom') + (curNow ? ' <span class="badge">Current</span>' : '') + '</div>' +
        '<div class="hseed">' + ((h.snap && h.snap.setName) || h.s === 'rulebook' || h.s === 'set' ? 'Rulebook set' : 'Seed: ' + esc(h.s || '')) + '</div>' +
        '<div class="hcards">' + esc(Core.preview(h.t)) + '</div></button>' +
        '<div class="saverow"><button class="s" type="button" data-rename="' + i + '">Rename</button><button class="s" type="button" data-delsave="' + i + '">Delete</button></div>' +
        '<div class="renamebox saverow" hidden><input class="renamein" type="text" maxlength="40" value="' + esc(h.name || '') + '"><button class="s" type="button" data-renameok="' + i + '">Save name</button></div>' +
        '</div>';
    }).join('') || '<div class="hint">No saved kingdoms.</div>';
  }

  /* ---- Navigation & Hash ---- */
  function scrollNotes() { var el = $('setupsec'); if (el && !el.hidden) el.scrollIntoView({ block: 'start', behavior: Core.reducedMotion() ? 'auto' : 'smooth' }); }
  function scrollKingdom() { var el = $('info'); if (el) el.scrollIntoView({ block: 'start', behavior: Core.reducedMotion() ? 'auto' : 'smooth' }); }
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
        var ok = Engine.restore(JSON.parse(h.slice(2)));
        var hit = ok ? matchHist() : null;
        S.activeHist = hit ? hit.id : null;
        showH();
        return ok;
      } catch (e) { return false; }
    }
    Engine.gen(h);
    return true;
  }

  /* ---- Touch Press Feedback ---- */
  var touchStartPos = null;
  function clearPressed() {
    touchStartPos = null;
    [].forEach.call(document.querySelectorAll('.pressed'), function (el) { el.classList.remove('pressed'); });
  }
  document.addEventListener('touchstart', function (e) {
    if (Core.reducedMotion() || !e.touches || !e.touches.length) return;
    var t = e.target.closest ? e.target.closest('button,.card') : null;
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

  /* ---- Expose UI Hooks for Other Modules ---- */
  App.ui = {
    showG: showG,
    showWarn: showWarn,
    showSets: showSets,
    setChecks: setChecks,
    clearJp: clearJp,
    showOpts: showOpts,
    showBans: showBans,
    renderChecklist: renderChecklist,
    render: render,
    flushPendingSwap: flushPendingSwap,
    animateSwap: animateSwap,
    showToast: showToast,
    showUpdateToast: showUpdateToast,
    armUndo: armUndo,
    showUndo: showUndo,
    burstConfetti: burstConfetti,
    currentKey: currentKey,
    hist: hist,
    touchHist: touchHist,
    showH: showH,
    showS: showS,
    scrollKingdom: scrollKingdom,
    clearPressed: clearPressed
  };

  /* ---- Event Bindings ---- */
  $('go').addEventListener('click', function () { clearJp(); Engine.gen(); });

  Sheets.bindSheetEvents();
  Scoreboard.bindScoreboardEvents();

  // Backup & Data events
  $('exportdata').addEventListener('click', Storage.exportBackup);
  $('scbackupbtn').addEventListener('click', Storage.exportBackup);
  $('importdata').addEventListener('click', function () {
    $('importfile').value = '';
    $('importfile').click();
  });
  $('importfile').addEventListener('change', function () {
    var f = $('importfile').files && $('importfile').files[0];
    if (f) Storage.importBackupFile(f);
  });

  // DNA card events (copy seed)
  $('info').addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#copyseed')) {
      copyText(S.cur, 'Seed copied.', $('copyseed'));
    }
  });

  // Setup auto-pick rules and 1-tap rerolls
  $('notes').addEventListener('click', function (e) {
    var pickBtn = e.target.closest ? e.target.closest('[data-pick-rule]') : null;
    if (pickBtn) { Sheets.openRules(pickBtn.getAttribute('data-pick-rule'), false); return; }
    var reBtn = e.target.closest ? e.target.closest('[data-reroll-pick]') : null;
    if (reBtn) { Engine.rerollSetupPick(reBtn.getAttribute('data-reroll-pick')); }
  });

  function closeMenus() {
    [].forEach.call(document.querySelectorAll('.menu.open'), function (x) {
      x.className = 'menu';
      var b = x.querySelector('[data-a="more"]');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }

  // Card action clicks & unban (Ban Undo is unified in the toast)
  document.addEventListener('click', function (e) {
    var unbanBtn = e.target.closest ? e.target.closest('[data-unban]') : null;
    if (unbanBtn) {
      delete S.banned[unbanBtn.getAttribute('data-unban')];
      S.bannedVer++;
      Engine.invalidatePool();
      Storage.save();
      showBans();
      return;
    }
    var btn = e.target.closest ? e.target.closest('button[data-a]') : null;
    if (btn) {
      var a = btn.getAttribute('data-a');
      var i = +btn.getAttribute('data-i');
      var l = btn.getAttribute('data-l') === '1';
      if (a === 'more') {
        var m = btn.parentNode, open = m.className.indexOf('open') < 0;
        closeMenus();
        if (open) { m.className = 'menu open'; btn.setAttribute('aria-expanded', 'true'); }
        return;
      }
      closeMenus();
      if (a === 're') Engine.reroll(i, l);
      else if (a === 'lock') {
        var n = S.K[i].name;
        if (S.locked[n]) delete S.locked[n]; else S.locked[n] = 1;
        render();
      } else if (a === 'swap') {
        Sheets.openSearch({ i: i, isL: l });
      } else if (a === 'ban') {
        var c = (l ? S.LS : S.K)[i];
        armUndo();
        S.undoHold = true;
        S.banned[c.name] = 1;
        S.bannedVer++;
        Engine.invalidatePool();
        Storage.save();
        var replaced = Engine.reroll(i, l, 'Banned ' + c.name + '.');
        S.undoHold = false;
        if (!replaced) {
          showBans();
          showUndo('Banned ' + c.name + '.');
        }
      }
      return;
    }
    if (!e.target.closest || !e.target.closest('.menu')) closeMenus();

    var card = e.target.closest && e.target.closest('.card');
    if (card && !e.target.closest('button')) {
      Sheets.openRules(card.getAttribute('data-name'), false);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if ($('rmodal').classList.contains('open')) { Sheets.closeRules(); return; }
      if ($('smodal').classList.contains('open')) { Sheets.closeSearch(); return; }
      if ($('scoremodal').classList.contains('open')) { Scoreboard.closeScoreboard(); return; }
      if ($('fmodal').classList.contains('open')) { Scoreboard.closeFirstPlayer(); return; }
      if ($('jmodal').classList.contains('open')) { closeJust(); return; }
      closeMenus();
      return;
    }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var card = e.target.closest && e.target.closest('.card');
    if (!card || e.target !== card) return;
    e.preventDefault();
    Sheets.openRules(card.getAttribute('data-name'), false);
  });

  // Sort toggle
  $('ksort').addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-sort]');
    if (!b) return;
    var next = b.getAttribute('data-sort');
    if ((next !== 'cost' && next !== 'set') || next === S.kSort) return;
    S.kSort = next;
    render();
  });

  $('rerolland').addEventListener('click', Engine.rerollAllLand);

  // Expansions events
  $('all').addEventListener('click', function () {
    [].forEach.call(document.querySelectorAll('.sc'), function (c) { c.checked = true; });
    Engine.invalidatePool();
    clearJp(); showSets(); Storage.save();
  });
  $('none').addEventListener('click', function () {
    [].forEach.call(document.querySelectorAll('.sc'), function (c) { c.checked = false; });
    Engine.invalidatePool();
    clearJp(); showSets(); Storage.save();
  });

  $('randsets').addEventListener('click', function () {
    var pick = applyRandomSets($('rcount').value * 1, 'randnote');
    if (!pick) return;
    Storage.save();
    $('randnote').textContent = 'Random sets: ' + Core.alphaSets(pick).join(', ') + '. Other settings unchanged.';
  });

  // Theme control (top-left button)
  $('themequick').addEventListener('click', function () {
    var order = ['auto', 'light', 'dark'];
    var next = order[(order.indexOf(S.themePref) + 1) % order.length];
    setTheme(next);
    showToast('Appearance: ' + next.charAt(0).toUpperCase() + next.slice(1));
  });

  // Players sync
  function refreshPlayers() {
    $('jpplayers').value = $('players').value;
    showOpts();
    if (S.K.length) {
      Engine.setup();
      render();
      var h = findHist(S.activeHist) || matchHist();
      if (h) {
        h.snap = Core.cloneSnap(Engine.snapshot());
        h.players = $('players').value;
        S.activeHist = h.id;
        showH();
      }
    }
    Storage.save();
  }
  $('jpplayers').addEventListener('change', function () { $('players').value = $('jpplayers').value; refreshPlayers(); });
  $('players').addEventListener('change', refreshPlayers);

  $('toastundo').addEventListener('click', undoLast);
  $('jpcount').addEventListener('change', Storage.save);
  $('rcount').addEventListener('change', Storage.save);

  // Just Play (passes local minSetsReq — no global mutable flag)
  function tumbleDice(done) {
    var d = $('dice');
    if (Core.reducedMotion()) { done(); return; }
    d.classList.remove('tumble');
    void d.offsetWidth;
    d.classList.add('tumble');
    setTimeout(function () { d.classList.remove('tumble'); done(); }, 650);
  }
  function openJust() { Sheets.openSheet('jmodal'); var sh = $('jmodal').querySelector('.sheet'); if (sh) sh.focus(); }
  function closeJust() { Sheets.closeSheet('jmodal', $('dice')); }
  $('dice').addEventListener('click', openJust);

  $('just').addEventListener('click', function () {
    if ($('just').disabled) return;
    $('just').disabled = true;
    closeJust();
    tumbleDice(function () { $('just').disabled = false; runJust(); });
  });

  function runJust() {
    var prev = {
      settings: Engine.settings(),
      sets: Engine.sel(),
      seed: $('seed').value,
      snap: S.K.length ? Engine.snapshot() : null,
      locked: Object.assign({}, S.locked),
      warn: $('warn').textContent
    };
    $('players').value = $('jpplayers').value;
    var pick = applyRandomSets($('jpcount').value * 1, 'jpnote');
    if (!pick) { openJust(); return; }
    var size = $('size').value * 1, oldLand = $('lcount').value;
    var jpMinSets = Math.min(pick.length, size);
    var genres = Object.keys(Engine.G).filter(function (g) { return g !== 'Any (pure random)' && Engine.canSupport(g); });
    if (!genres.length) genres = ['Any (pure random)'];
    $('genre').value = genres[Math.floor(Math.random() * genres.length)];
    S.picked = '';
    showG();
    var landN = Math.floor(Math.random() * 3);
    $('lcount').value = String(landN);
    $('seed').value = '';
    S.seedPinned = false;
    showOpts();
    var ok = Engine.gen(null, { minSetsReq: jpMinSets });
    $('lcount').value = oldLand;
    showOpts();
    if (ok) {
      var kept = ($('warn').textContent.match(/^Unlocked .*? pool\./) || [])[0] || '';
      showWarn([kept, Engine.issues(S.K).join(' ')].filter(Boolean).join(' '));
      if (S.H[0] && S.H[0].snap) S.H[0].snap.warn = $('warn').textContent;
      Storage.save();
    }
    var used = {};
    S.K.forEach(function (c) { used[c.set] = 1; });
    if (!ok || S.K.length !== size) {
      setChecks(prev.sets);
      Engine.applySettings(prev.settings);
      S.locked = prev.locked;
      $('jpplayers').value = $('players').value;
      if (prev.snap) Engine.restore(prev.snap);
      else { S.K = []; S.LS = []; S.baseK = []; S.baseLS = []; S.changeKinds = {}; render(); }
      $('seed').value = prev.seed;
      S.seedPinned = !!String(prev.seed || '').trim();
      showOpts();
      showWarn(prev.warn);
      $('jpnote').textContent = 'Just Play could not build a kingdom from ' + Core.alphaSets(pick).join(', ') + '. Previous settings were restored.';
      Storage.save();
      openJust();
      return;
    }
    $('jpnote').textContent = 'Just Play chose ' + Core.alphaSets(pick).join(', ') + ' · ' + $('genre').value + ' · ' + S.LS.length + (S.LS.length === 1 ? ' landscape' : ' landscapes') + ' · ' + $('players').value + ' players. Kingdom uses ' + Core.alphaSets(Object.keys(used)).join(', ') + '.';
    Storage.save();
    scrollKingdom();
  }

  // Copy, Share, Save, History
  $('copy').addEventListener('click', function () { copyText(txt(), 'Copied kingdom text.', $('copy')); });
  $('share').addEventListener('click', function () {
    var link = location.href.split('#')[0] + '#' + Engine.shareHash();
    try { history.replaceState(null, '', link); } catch (e) {}
    copyText(link, 'Share link copied.', $('share'));
  });
  $('sharesheet').addEventListener('click', function () {
    if (!S.K.length) return;
    var link = location.href.split('#')[0] + '#' + Engine.shareHash();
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

  $('clearhist').addEventListener('click', function () { S.H = []; S.activeHist = null; Storage.save(); showH(); });
  $('hist').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-hist]') : null;
    if (!b) return;
    clearJp();
    var h = S.H[+b.getAttribute('data-hist')];
    if (h && h.snap) { S.activeHist = h.id; Engine.restore(h.snap); scrollKingdom(); }
    else if (h && h.s) Engine.gen(h.s);
  });

  $('savek').addEventListener('click', function () {
    if (!S.K.length) return;
    $('savename').hidden = false;
    $('savetitle').value = S.setName || '';
    $('savetitle').focus();
  });
  $('savecancel').addEventListener('click', function () { $('savename').hidden = true; });
  $('saveok').addEventListener('click', function () {
    if (!S.K.length) return;
    var name = ($('savetitle').value || '').trim() || ('Saved ' + S.saveSeq);
    S.saveSeq++;
    S.S.unshift({ id: Core.newId('s'), name: name, s: S.cur, t: S.K.map(function (c) { return c.name; }).join(', '), snap: Core.cloneSnap(Engine.snapshot()), time: Date.now() });
    $('savename').hidden = true;
    if (!Storage.saveNow()) { S.S.shift(); showS(); return; }
    showS();
    flashCopy($('savek'), 'Saved.');
    burstConfetti();
  });
  $('saved').addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('button') : null;
    if (!t) return;
    clearJp();
    if (t.getAttribute('data-loadsave') != null) {
      var s = S.S[+t.getAttribute('data-loadsave')];
      if (s && s.snap) {
        Engine.restore(s.snap);
        var hit = matchHist();
        S.activeHist = hit ? hit.id : null;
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
      if (S.S[i] && nm) { S.S[i].name = nm; Storage.save(); showS(); }
      return;
    }
    if (t.getAttribute('data-delsave') != null) {
      S.S.splice(+t.getAttribute('data-delsave'), 1);
      Storage.save();
      showS();
    }
  });

  // Scoped option/expansion change listeners
  $('sets').addEventListener('change', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('sc')) {
      Engine.invalidatePool();
      showSets();
      clearJp();
      showOpts();
      Storage.save();
    }
  });
  $('optsbox').addEventListener('change', function (e) {
    if (!e.target || e.target.id === 'players') return;
    if (e.target.id === 'noattack') Engine.invalidatePool();
    clearJp();
    showOpts();
    Storage.save();
  });
  $('seed').addEventListener('input', function () { S.seedPinned = !!$('seed').value.trim(); showOpts(); });
  $('replayseed').addEventListener('click', function () {
    if (!S.cur || S.cur === 'rulebook') return;
    $('seed').value = S.cur;
    S.seedPinned = true;
    showOpts();
    showToast('Seed ' + S.cur + ' ready to replay.');
  });
  $('genre').addEventListener('change', function () { S.picked = ''; showG(); showOpts(); });
  window.addEventListener('hashchange', openHash);

  // Standard Sets dropdown
  $('stdset').innerHTML = stdExpansions().map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('');
  showStd();
  $('stdset').addEventListener('change', showStd);
  $('stdlist').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-std]') : null;
    if (b) Engine.loadStd(+b.getAttribute('data-std'));
  });

  // Bind swipe-to-dismiss sheets
  Sheets.bindSheet('rmodal', Sheets.closeRules, '#rbody');
  Sheets.bindSheet('jmodal', closeJust, '#justplay');
  Sheets.bindSheet('smodal', Sheets.closeSearch, '#slist');
  Sheets.bindSheet('fmodal', Scoreboard.closeFirstPlayer, '.fp-body');
  Sheets.bindSheet('scoremodal', Scoreboard.closeScoreboard, '.sc-body');

  // Native iOS switch feature detection
  var nativeSwitch = 'switch' in document.createElement('input');
  [].forEach.call(document.querySelectorAll('input[switch]'), function (el) {
    if (nativeSwitch) el.classList.remove('sw');
    else el.classList.add('sw');
  });

  // Init seamless header scroll morph
  if (App.initHeader) App.initHeader();

  // Standalone & Wake Lock
  if (navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)) {
    document.documentElement.classList.add('standalone');
  }
  var wakeLock = null;
  function keepAwake() {
    if (!navigator.wakeLock || document.visibilityState !== 'visible') return;
    navigator.wakeLock.request('screen').then(function (lock) {
      wakeLock = lock;
      lock.addEventListener('release', function () { if (wakeLock === lock) wakeLock = null; });
    }, function () {});
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') keepAwake(); });
  keepAwake();

  /* ---- Controlled Service Worker Update Prompt ---- */
  var waitingWorker = null;
  var reloadingForUpdate = false;

  $('toastrefresh').addEventListener('click', function () {
    Storage.flushSave();
    if (waitingWorker) {
      reloadingForUpdate = true;
      waitingWorker.postMessage({ type: 'skip' });
      setTimeout(function () { location.reload(); }, 1500);
      return;
    }
    location.reload();
  });

  if ('serviceWorker' in navigator) {
    var hadSW = !!navigator.serviceWorker.controller;
    var swReg = null;
    function checkSW() { if (swReg) swReg.update().catch(function () {}); }
    function promptForWaiting(w) {
      if (!w) return;
      waitingWorker = w;
      showUpdateToast();
    }

    navigator.serviceWorker.register('./service-worker.js', { updateViaCache: 'none' }).then(function (reg) {
      swReg = reg;
      if (reg.waiting && navigator.serviceWorker.controller) {
        promptForWaiting(reg.waiting);
      }
      reg.update().catch(function () {});
      reg.addEventListener('updatefound', function () {
        var w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', function () {
          if (w.state === 'installed' && navigator.serviceWorker.controller) {
            promptForWaiting(w);
          }
        });
      });
    }).catch(function () {});

    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadSW) { hadSW = true; return; }
      if (reloadingForUpdate) {
        location.reload();
        return;
      }
      showUpdateToast();
    });

    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') checkSW(); });
    window.addEventListener('pageshow', checkSW);
  }

  /* ---- Boot ---- */
  function finishBootUI(loadedData, skipSave) {
    Scoreboard.ensureParties();
    if (window.__applyTheme) window.__applyTheme(S.themePref);
    syncThemeUI();
    showG();
    showSets();
    showOpts();
    showBans();
    Scoreboard.renderScoreSummary();
    Storage.renderBackupUI();
    try {
      if (!openHash()) {
        if (loadedData && loadedData.kingdom) Engine.restore(loadedData.kingdom);
      }
      if (hashValue().indexOf('k=') !== 0 && (!S.activeHist || !findHist(S.activeHist))) {
        var hit = matchHist();
        S.activeHist = hit ? hit.id : null;
      }
      if (hashValue() === 'notes') scrollNotes();
      if (!skipSave) Storage.save();
      showH();
      showS();
      Scoreboard.renderScoreSummary();
      Storage.renderBackupUI();
    } catch (e) {
      if ($('err')) $('err').textContent = 'Error: ' + e.message;
    }
  }

  var saved = Storage.load();
  Storage.requestPersistentStorage();
  if (saved) {
    finishBootUI(saved, false);
  } else {
    finishBootUI(null, true);
    Storage.idbRead(function (raw) {
      if (raw) {
        try {
          var recovered = Storage.applyLoadedData(JSON.parse(raw));
          if (recovered) {
            localStorage.setItem('domrand2', raw);
            finishBootUI(recovered, false);
            showToast('Restored your data from on-device backup.');
            return;
          }
        } catch (e) {}
      }
      Storage.save();
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
