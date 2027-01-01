(function (root) {
  'use strict';

  var App = (root.DomApp = root.DomApp || {});
  var Core = App.core;
  var S = App.state;
  var DD = App.data;
  var $ = Core.$;
  var esc = Core.esc;

  /* ---- Lazy Rules Loader (defers 528 KB rules.js until needed) ---- */
  var rulesLoading = false;
  var rulesCallbacks = [];

  function ensureRulesLoaded(cb) {
    if (window.RULES) {
      if (cb) cb(true);
      return;
    }
    if (cb) rulesCallbacks.push(cb);
    if (rulesLoading) return;
    rulesLoading = true;

    function finish(ok) {
      rulesLoading = false;
      var q = rulesCallbacks;
      rulesCallbacks = [];
      for (var i = 0; i < q.length; i++) {
        try { q[i](ok); } catch (e) {}
      }
    }

    var sc = document.createElement('script');
    sc.src = 'rules.js';
    sc.async = true;
    sc.onload = function () { finish(!!window.RULES); };
    sc.onerror = function () { finish(false); };
    document.head.appendChild(sc);
  }

  /* ---- Unified Animated iOS Bottom Sheet Engine ---- */
  var sheetReturns = {};

  function anyModalOpen() {
    return !!document.querySelector('.modal.open');
  }

  function openSheet(id) {
    if (App.ui && App.ui.clearPressed) App.ui.clearPressed();
    var modal = $(id);
    if (!modal) return;
    if (!modal.classList.contains('open')) sheetReturns[id] = document.activeElement;
    modal.setAttribute('aria-hidden', 'false');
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
      return !el.disabled && !el.hidden && (el.offsetParent !== null || el.classList.contains('sr-only'));
    });
    if (!nodes.length) return;
    var first = nodes[0], last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function bindSheet(id, onClose, scrollSel) {
    var modal = $(id), sheet = modal ? modal.querySelector('.sheet') : null;
    if (!sheet) return;
    var startY = 0, startT = 0, dy = 0, dragging = false, suppressClick = false;

    modal.addEventListener('keydown', function (e) { trapSheet(e, id); });
    modal.addEventListener('click', function (e) {
      if (e.target === modal) { onClose(); return; }
      var closeBtn = e.target.closest ? e.target.closest('[data-sheet-close]') : null;
      if (closeBtn) {
        if (suppressClick) { suppressClick = false; return; }
        onClose();
      }
    });

    sheet.addEventListener('pointerdown', function (e) {
      var isGrab = !!(e.target.closest && e.target.closest('.grab'));
      if (!isGrab && e.target.closest && e.target.closest('button,input,select,a')) return;
      var scroller = scrollSel ? sheet.querySelector(scrollSel) : null;
      var inHeader = isGrab || (e.target.closest && e.target.closest('.top'));
      var atScrollTop = scroller && scroller.contains(e.target) && scroller.scrollTop <= 0;
      if (!inHeader && !atScrollTop) return;
      startY = e.clientY;
      startT = Date.now();
      dy = 0;
      dragging = true;
      suppressClick = false;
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
          suppressClick = true;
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
        setTimeout(function () { suppressClick = false; }, 60);
      }
      dy = 0;
    }

    sheet.addEventListener('pointerup', endDrag);
    sheet.addEventListener('pointercancel', endDrag);
  }

  /* ---- Rules Sheet + Back Stack ---- */
  var ruleStack = [];

  function ruleEntry(name) {
    return (window.RULES && window.RULES[name]) || null;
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

  function cardMetaHtml(name) {
    var meta = Core.findCardMeta(name);
    if (!meta) return '';
    var costB = meta.cost ? (Core.ci(meta.cost) || esc(Core.fmt(meta.cost))) : '';
    var tStr = meta.kind ? meta.kind : Core.tyStr(meta.types);
    return '<div class="rule-meta">' + (costB ? '<span class="cost ci">' + costB + '</span>' : '') +
      Core.gi(meta.set) + '<span>' + esc(meta.set) + (tStr ? ' · ' + esc(tStr) : '') + '</span></div>';
  }

  function ruleBlock(name) {
    var e = ruleEntry(name);
    var metaHtml = cardMetaHtml(name);
    if (!e) {
      return '<section class="now"><h4>' + esc(name) + '</h4>' + metaHtml + '<p>Current official rules for this card are not bundled yet.</p><p class="src">Check the <a target="_blank" rel="noopener" href="' + wikiHref(name) + '">Dominion Strategy Wiki</a> for the published text.</p></section>';
    }
    var h = '<section class="now"><h4>' + esc(name) + '</h4>' + metaHtml + '<p>' + Core.symHtml(e.now) + '</p>';
    if (e.faq && e.faq.length) {
      h += '<h3>Official clarifications</h3><ul>' + e.faq.map(function (x) { return '<li>' + Core.symHtml(x) + '</li>'; }).join('') + '</ul>';
    }
    if (e.errata && e.errata.length) {
      h += '<h3>What changed</h3>' + e.errata.map(function (x) { return '<div class="changed">' + Core.symHtml(x) + '</div>'; }).join('');
    }
    if (e.gap) h += '<p class="src">' + esc(e.gap) + '</p>';
    h += sourceHtml(name, e) + '</section>';
    return h;
  }

  function relatedFor(name) {
    var out = ((DD && DD.RULE_RELATED && DD.RULE_RELATED[name]) || []).slice();
    if (DD && DD.FATE_CARDS.indexOf(name) >= 0) out = out.concat(DD.BOONS);
    if (DD && DD.DOOM_CARDS.indexOf(name) >= 0) out = out.concat(DD.HEXES, ['Deluded', 'Envious', 'Miserable', 'Twice Miserable']);
    var entry = ruleEntry(name);
    if (entry && /Loot/.test(entry.now || '')) out = out.concat(DD.LOOT);
    return out.filter(function (x, i) { return out.indexOf(x) === i && x !== name; });
  }

  function pileCards(name) {
    if (DD && DD.RULE_GROUPS && DD.RULE_GROUPS[name]) return DD.RULE_GROUPS[name];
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
      if (pile && pile.now) html += '<p>' + Core.symHtml(pile.now) + '</p>';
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

  function renderRulesLoading(name) {
    var plain = String(name || '').replace(/ \(split\)$/, '');
    $('rtitle').textContent = plain || 'Rules';
    $('rback').hidden = ruleStack.length <= 1;
    $('rbody').innerHTML = '<section class="now"><h4>' + esc(plain) + '</h4>' +
      cardMetaHtml(name) +
      '<p class="hint" style="margin-top:6px">Loading official rules…</p></section>';
    $('rbody').scrollTop = 0;
  }

  function openRules(name, push) {
    if (push) ruleStack.push(name);
    else ruleStack = [name];

    if (window.RULES) {
      renderRulesContent(name);
      openSheet('rmodal');
      var sh = $('rmodal').querySelector('.sheet');
      if (sh) sh.focus();
      return;
    }

    renderRulesLoading(name);
    openSheet('rmodal');
    var sh2 = $('rmodal').querySelector('.sheet');
    if (sh2) sh2.focus();

    ensureRulesLoaded(function (ok) {
      if (!$('rmodal').classList.contains('open')) return;
      var currentName = ruleStack[ruleStack.length - 1];
      if (!currentName) return;
      if (ok) {
        renderRulesContent(currentName);
      } else {
        var plain = currentName.replace(/ \(split\)$/, '');
        $('rbody').innerHTML = '<section class="now"><h4>' + esc(plain) + '</h4>' +
          cardMetaHtml(currentName) +
          '<p>Could not load bundled rules while offline.</p>' +
          '<p class="src">Open <a target="_blank" rel="noopener" href="' + wikiHref(plain) + '">' + esc(plain) + ' on the Dominion Strategy Wiki</a> when connected.</p></section>';
      }
    });
  }

  function closeRules() {
    ruleStack = [];
    closeSheet('rmodal');
  }

  /* ---- Card Search & Swap Picker Sheet ---- */
  var searchMode = null;
  var cachedSearchItems = [];

  function buildSearchItems() {
    if (searchMode) {
      if (searchMode.isL) {
        var curL = S.LS[searchMode.i];
        var usedL = S.LS.map(function (l) { return l.name; });
        var candL = App.engine.landPool().filter(function (l) { return usedL.indexOf(l.name) < 0; });
        candL.sort(function (a, b) {
          var sa = curL && a.kind === curL.kind ? 0 : 1;
          var sb = curL && b.kind === curL.kind ? 0 : 1;
          return sa - sb || a.name.localeCompare(b.name);
        });
        return candL.map(function (l) { return { name: l.name, set: l.set, cost: l.cost, sub: l.kind, item: l }; });
      }
      var candK = App.engine.pool().filter(function (c) { return S.K.indexOf(c) < 0; }).slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
      return candK.map(function (c) { return { name: c.name, set: c.set, cost: c.cost, sub: Core.tyStr(c.types), item: c }; });
    }
    var seen = Object.create(null);
    var out = [];
    DD.cards.forEach(function (c) {
      seen[c.name] = 1;
      out.push({ name: c.name, set: c.set, cost: c.cost, sub: Core.tyStr(c.types) });
    });
    DD.lands.forEach(function (l) {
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
      var costB = x.cost ? (Core.ci(x.cost) || esc(Core.fmt(x.cost))) : '';
      return '<button type="button" class="s-item" data-sidx="' + idx + '">' +
        '<div class="s-item-main">' +
        '<div class="s-item-name">' + esc(x.name) + '</div>' +
        '<div class="s-item-sub">' + Core.gi(x.set) + '<span>' + esc(x.set) + (x.sub ? ' · ' + esc(x.sub) : '') + '</span></div>' +
        '</div>' +
        (costB ? '<span class="cost ci">' + costB + '</span>' : '') +
        '</button>';
    }).join('') || '<div class="hint" style="text-align:center;padding:18px 0">No matching cards found.</div>';

    $('slist')._shown = slice;
  }

  function openSearch(mode) {
    searchMode = mode || null;
    $('stitle').textContent = searchMode
      ? ('Swap ' + (searchMode.isL ? S.LS[searchMode.i].name : S.K[searchMode.i].name))
      : 'Search card rules';
    $('sinput').value = '';
    cachedSearchItems = buildSearchItems();
    renderSearchList();
    openSheet('smodal');
    setTimeout(function () { $('sinput').focus(); }, 180);

    // Preload rules.js in the background when opening global rules search
    if (!searchMode && !window.RULES) {
      ensureRulesLoaded(function (ok) {
        if (ok && !searchMode && $('smodal').classList.contains('open')) {
          cachedSearchItems = buildSearchItems();
          renderSearchList();
        }
      });
    }
  }

  function closeSearch() {
    closeSheet('smodal');
  }

  function bindSheetEvents() {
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

    $('opensearch').addEventListener('click', function () { openSearch(null); });
    $('sinput').addEventListener('input', renderSearchList);
    $('slist').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-sidx]') : null;
      if (!b) return;
      var row = $('slist')._shown && $('slist')._shown[+b.getAttribute('data-sidx')];
      if (!row) return;
      if (searchMode) {
        var m = searchMode;
        closeSearch();
        App.engine.swapSlot(m.i, m.isL, row.item);
      } else {
        closeSearch();
        openRules(row.name, false);
      }
    });
  }

  App.sheets = {
    ensureRulesLoaded: ensureRulesLoaded,
    anyModalOpen: anyModalOpen,
    openSheet: openSheet,
    closeSheet: closeSheet,
    bindSheet: bindSheet,
    openRules: openRules,
    closeRules: closeRules,
    openSearch: openSearch,
    closeSearch: closeSearch,
    bindSheetEvents: bindSheetEvents
  };
})(typeof window !== 'undefined' ? window : globalThis);
