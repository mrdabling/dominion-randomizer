(function (root) {
  'use strict';

  var App = (root.DomApp = root.DomApp || {});
  var Core = App.core || (typeof require === 'function' ? require('./core.js') : null);

  /* ---- Pure, Testable Randomizer Core ---- */
  function createEngineCore(DD, C) {
    var SPLIT = DD.SPLIT || {};
    var EXTRA = DD.EXTRA || [];
    var HARSH = DD.HARSH || [];
    var COMPLEX = DD.COMPLEX || [];
    var SIMPLE = DD.SIMPLE || [];
    var TPLAY = DD.TPLAY || [];
    var DELAY = DD.DELAY || [];
    var num = C.num;
    var hash = C.hash;

    function isAtk(c) {
      return !!(c && (c.types.indexOf('K') >= 0 || (SPLIT[c.name] && SPLIT[c.name].atk)));
    }
    function cnt(k, t) {
      var n = 0;
      for (var i = 0; i < k.length; i++) if (k[i].tags.indexOf(t) >= 0) n++;
      return n;
    }
    function mn(a, b) { return Math.min(a, b); }
    function att(k) {
      var n = 0;
      for (var i = 0; i < k.length; i++) if (isAtk(k[i])) n++;
      return n;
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
      'Engine': function (k, curSeed) {
        var v = cnt(k, 'v'), d = cnt(k, 'd'), a = att(k), want = hash((curSeed || '') + '|engine-atk') % 3 === 0;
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

    function filterPool(allCards, selectedSets, bannedMap, noattack) {
      var setMap = Object.create(null);
      for (var i = 0; i < selectedSets.length; i++) setMap[selectedSets[i]] = 1;
      var bans = bannedMap || {};
      var out = [];
      for (var j = 0; j < allCards.length; j++) {
        var c = allCards[j];
        if (setMap[c.set] && !bans[c.name] && !(noattack && isAtk(c))) out.push(c);
      }
      return out;
    }

    function checkIssues(k, opts) {
      opts = opts || {};
      var out = [];
      var sets = Object.create(null);
      for (var i = 0; i < k.length; i++) sets[k[i].set] = 1;
      var ns = Object.keys(sets).length;
      var minSets = opts.minSetsReq || 1;
      if (minSets > 1 && ns < minSets) {
        out.push('This kingdom uses ' + ns + ' expansion' + (ns === 1 ? '' : 's') + ' out of ' + minSets + ' selected.');
      }
      if (opts.cheap) {
        var ch = k.filter(function (c) { var v = num(c.cost); return v >= 2 && v <= 3 && !/[PD]/.test(c.cost); }).length;
        if (ch < 2) out.push('Need 2+ cheap cards is on, but this kingdom has only ' + ch + '.');
      }
      if (opts.noattack && att(k)) {
        out.push('No Attacks is on, but this kingdom still has an Attack.');
      }
      return out;
    }

    function scoreKingdom(k, opts) {
      opts = opts || {};
      var g = opts.genre || 'Any (pure random)';
      var f = (G[g] || G['Any (pure random)'])(k, opts.cur || '');
      var n = opts.size || k.length || 10;
      var sets = Object.create(null);
      for (var i = 0; i < k.length; i++) sets[k[i].set] = 1;
      var ns = Object.keys(sets).length;
      var minSets = opts.minSetsReq || 1;
      var pen = ns < minSets ? -50 : 0;
      if (opts.evenmix) pen -= Math.abs(ns - mn(opts.selectedSetCount || ns, n)) * 2;
      if (opts.cheap) {
        var ch = k.filter(function (c) { var v = num(c.cost); return v >= 2 && v <= 3 && !/[PD]/.test(c.cost); }).length;
        if (ch < 2) pen -= 30;
      }
      if (opts.norecent && opts.recentMap) {
        var locked = opts.locked || {};
        k.forEach(function (c) { if (!locked[c.name] && opts.recentMap[c.name]) pen -= 14; });
      }
      if (g !== 'Any (pure random)') {
        var ob = k.filter(openBuy).length;
        if (ob < 2) pen -= 24;
        else pen += mn(ob, 3);
      }
      return f + pen;
    }

    function canSupportGenre(g, poolCards, size) {
      if (poolCards.length < size) return false;
      if (g === 'Engine') return poolCards.some(function (c) { return c.tags.indexOf('v') >= 0; }) && poolCards.some(function (c) { return c.tags.indexOf('d') >= 0; });
      if (g === 'Attack-heavy') return poolCards.filter(isAtk).length >= 3;
      if (g === 'Peaceful') return poolCards.filter(function (c) { return !isAtk(c) && c.tags.indexOf('c') < 0; }).length >= size;
      if (g === 'Trash & Build') return poolCards.some(function (c) { return c.tags.indexOf('t') >= 0; });
      if (g === 'Curse Fest') return poolCards.some(function (c) { return c.tags.indexOf('c') >= 0; });
      if (g === 'Alt-VP / Gardens-style') return poolCards.some(function (c) { return c.tags.indexOf('x') >= 0; });
      if (g === 'Villages & Multipliers') return poolCards.some(function (c) { return c.tags.indexOf('m') >= 0; }) && poolCards.some(function (c) { return c.tags.indexOf('v') >= 0; });
      if (g === 'Quick Setup') return poolCards.filter(function (c) { return !extraSetup(c); }).length >= size;
      if (g === 'Beginner Friendly') return poolCards.filter(simpleCard).length >= size && (poolCards.some(function (c) { return c.tags.indexOf('d') >= 0; }) || poolCards.some(function (c) { return c.tags.indexOf('$') >= 0; }));
      if (g === 'Treasure Hunt') return poolCards.filter(isTreasure).length >= 3 && poolCards.filter(treasurePlay).length >= 2;
      if (g === 'Pile Race') return poolCards.filter(function (c) { return c.tags.indexOf('b') >= 0; }).length >= 2 && poolCards.filter(function (c) { return c.tags.indexOf('g') >= 0; }).length >= 2 && poolCards.filter(cheapCard).length >= 4;
      if (g === 'Long Game') return poolCards.filter(longCard).length >= 3 && poolCards.some(function (c) { return c.tags.indexOf('$') >= 0; }) && poolCards.some(function (c) { return c.tags.indexOf('d') >= 0; });
      return true;
    }

    return {
      isAtk: isAtk,
      cnt: cnt,
      att: att,
      extraSetup: extraSetup,
      harshAtk: harshAtk,
      complexCard: complexCard,
      simpleCard: simpleCard,
      isTreasure: isTreasure,
      treasurePlay: treasurePlay,
      cheapCard: cheapCard,
      openBuy: openBuy,
      longCard: longCard,
      G: G,
      filterPool: filterPool,
      checkIssues: checkIssues,
      scoreKingdom: scoreKingdom,
      canSupportGenre: canSupportGenre
    };
  }

  /* ---- Browser Engine Module ---- */
  if (typeof window !== 'undefined' && App.data) {
    var DD = App.data;
    var S = App.state;
    var $ = Core.$;
    var cards = DD.cards;
    var lands = DD.lands;
    var OMEN = DD.OMEN, LIAISON = DD.LIAISON, STDSETS = DD.STDSETS;
    var ALS = DD.ALS, HL = DD.HL, BOONS = DD.BOONS;
    var ec = createEngineCore(DD, Core);

    var poolCacheKey = '';
    var poolCacheList = null;
    var landCacheKey = '';
    var landCacheList = null;

    function invalidatePool() {
      poolCacheKey = '';
      poolCacheList = null;
      landCacheKey = '';
      landCacheList = null;
    }

    function sel() {
      return [].slice.call(document.querySelectorAll('.sc:checked')).map(function (c) { return c.value; });
    }

    function pool() {
      var s = sel();
      var noatk = $('noattack').checked ? 1 : 0;
      var key = s.join('\0') + '\x01' + noatk + '\x01' + S.bannedVer;
      if (poolCacheList && poolCacheKey === key) return poolCacheList;
      poolCacheKey = key;
      poolCacheList = ec.filterPool(cards, s, S.banned, !!noatk);
      return poolCacheList;
    }

    function landPool() {
      var s = sel();
      var key = s.join('\0') + '\x01' + S.bannedVer;
      if (landCacheList && landCacheKey === key) return landCacheList;
      var setMap = Object.create(null);
      for (var i = 0; i < s.length; i++) setMap[s[i]] = 1;
      landCacheKey = key;
      landCacheList = lands.filter(function (l) { return setMap[l.set] && !S.banned[l.name]; });
      return landCacheList;
    }

    function sample(p, n) {
      var a = p.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(S.rnd() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a.slice(0, n);
    }

    function activeGenre() {
      return $('genre').value === 'Surprise Me' ? (S.picked || 'Any (pure random)') : $('genre').value;
    }

    function canSupport(g) {
      return ec.canSupportGenre(g, pool(), $('size').value * 1);
    }

    function recentNames() {
      var map = Object.create(null);
      S.H.slice(0, 3).forEach(function (h) {
        if (h && h.snap && h.snap.K) {
          h.snap.K.forEach(function (n) { map[Core.canon(n)] = 1; });
          (h.snap.LS || []).forEach(function (l) { if (l && l.name) map[l.name] = 1; });
        } else if (h && h.t) {
          String(h.t).split(', ').forEach(function (n) { if (n) map[Core.canon(n)] = 1; });
        }
      });
      return map;
    }

    function score(k, recMap, minSetsReq) {
      return ec.scoreKingdom(k, {
        genre: activeGenre(),
        cur: S.cur,
        size: $('size').value * 1,
        minSetsReq: minSetsReq || 1,
        evenmix: $('evenmix').checked,
        selectedSetCount: sel().length,
        cheap: $('cheap').checked,
        norecent: $('norecent').checked,
        recentMap: recMap || ($('norecent').checked ? recentNames() : null),
        locked: S.locked
      });
    }

    function issues(k, opts) {
      opts = opts || {};
      return ec.checkIssues(k, {
        minSetsReq: opts.minSetsReq != null ? opts.minSetsReq : 1,
        cheap: opts.cheap != null ? opts.cheap : $('cheap').checked,
        noattack: opts.noattack != null ? opts.noattack : $('noattack').checked
      });
    }

    function poolSize(list) {
      return ec.filterPool(cards, list, S.banned, $('noattack').checked).length;
    }

    function fail(msg) {
      if (!sel().length) msg = 'Select at least one expansion.';
      App.ui.showWarn(msg + (S.K.length ? ' The previous kingdom is still shown.' : ''));
      return false;
    }

    function takeLand(list, n, avoid) {
      if (n <= 0 || !list.length) return [];
      var fresh = list.filter(function (l) { return avoid.indexOf(l.name) < 0; });
      var pickedL = sample(fresh, Math.min(n, fresh.length));
      if (pickedL.length < n) {
        var rest = list.filter(function (l) {
          return pickedL.every(function (x) { return x.name !== l.name; }) && fresh.every(function (x) { return x.name !== l.name; });
        });
        pickedL = pickedL.concat(sample(rest, n - pickedL.length));
      }
      return pickedL;
    }

    function traitTarget(except) {
      var acts = S.K.filter(function (c) { return c.types.indexOf('A') >= 0 && c.name !== except; });
      return acts.length ? sample(acts, 1)[0] : null;
    }

    function pickLand() {
      var s = sel(), n = $('lcount').value * 1;
      var lp = landPool();
      var kinds = lp.filter(function (l) { return l.kind !== 'Prophecy' && l.kind !== 'Trait' && l.kind !== 'Ally'; });
      var g = activeGenre();
      var avoid = $('norecent').checked ? Object.keys(recentNames()) : [];

      if (g === 'Quick Setup') kinds = kinds.filter(function (l) { return l.kind === 'Way'; });
      if (g === 'Long Game') {
        var proj = kinds.filter(function (l) { return l.kind === 'Project'; });
        if (n > 0 && proj.length) {
          S.LS = takeLand(proj, 1, avoid).concat(takeLand(kinds.filter(function (l) { return l.kind !== 'Project'; }), n - 1, avoid));
          kinds = null;
        }
      }
      if (kinds) S.LS = takeLand(kinds, Math.min(n, kinds.length), avoid);
      if (g === 'Quick Setup' && S.LS.length < n) {
        var rest = lp.filter(function (l) { return l.kind !== 'Prophecy' && l.kind !== 'Trait' && l.kind !== 'Ally' && S.LS.indexOf(l) < 0; });
        S.LS = S.LS.concat(takeLand(rest, n - S.LS.length, avoid));
      }

      var hasOmen = S.K.some(function (c) { return OMEN.indexOf(c.name) >= 0; });
      if (hasOmen && s.indexOf('Rising Sun') >= 0 && !S.LS.some(function (l) { return l.kind === 'Prophecy'; })) {
        S.LS.unshift(takeLand(lp.filter(function (l) { return l.kind === 'Prophecy'; }), 1, avoid)[0]);
      }
      if (S.K.some(function (c) { return LIAISON.indexOf(c.name) >= 0; })) {
        var al = lp.filter(function (l) { return l.kind === 'Ally'; });
        if (al.length) S.LS.unshift(takeLand(al, 1, avoid)[0]);
      }
      if (s.indexOf('Plunder') >= 0 && n > 0 && S.rnd() < 0.4) {
        var tr = lp.filter(function (l) { return l.kind === 'Trait'; });
        var t = takeLand(tr, 1, avoid)[0];
        var tgt = sample(S.K.filter(function (c) { return c.types.indexOf('A') >= 0; }), 1)[0];
        if (t && tgt) {
          t = Object.assign({}, t);
          t.note = 'on ' + tgt.name;
          S.LS.push(t);
        }
      }
      S.LS = S.LS.filter(Boolean);
    }

    function syncLand() {
      var s = sel(), lp = landPool(), used = S.LS.map(function (l) { return l.name; });
      var hasOmen = S.K.some(function (c) { return OMEN.indexOf(c.name) >= 0; });
      if (hasOmen && s.indexOf('Rising Sun') >= 0) {
        if (!S.LS.some(function (l) { return l.kind === 'Prophecy'; })) {
          var pr = sample(lp.filter(function (l) { return l.kind === 'Prophecy' && used.indexOf(l.name) < 0; }), 1)[0];
          if (pr) { S.LS.unshift(pr); used.push(pr.name); }
        }
      } else {
        S.LS = S.LS.filter(function (l) { return l.kind !== 'Prophecy'; });
      }
      var hasLiaison = S.K.some(function (c) { return LIAISON.indexOf(c.name) >= 0; });
      if (hasLiaison) {
        if (!S.LS.some(function (l) { return l.kind === 'Ally'; })) {
          var al = sample(lp.filter(function (l) { return l.kind === 'Ally' && used.indexOf(l.name) < 0; }), 1)[0];
          if (al) S.LS.unshift(al);
        }
      } else {
        S.LS = S.LS.filter(function (l) { return l.kind !== 'Ally'; });
      }
      S.LS = S.LS.map(function (l) {
        if (l.kind !== 'Trait') return l;
        var target = (l.note || '').replace(/^on /, '');
        if (target && S.K.some(function (c) { return c.name === target && c.types.indexOf('A') >= 0; })) return l;
        var tgt = traitTarget();
        if (!tgt) return null;
        var copy = Object.assign({}, l);
        copy.note = 'on ' + tgt.name;
        return copy;
      }).filter(Boolean);
    }

    function optionalLand() {
      return S.LS.filter(function (l) { return l.kind !== 'Prophecy' && l.kind !== 'Trait' && l.kind !== 'Ally'; });
    }

    function canRerollAllLand() {
      if (!S.K.length || !S.LS.length) return false;
      var used = S.LS.map(function (l) { return l.name; });
      return landPool().some(function (l) { return used.indexOf(l.name) < 0; });
    }

    function buildLand(n, avoid, keepTrait) {
      var s = sel(), lp = landPool(), g = activeGenre();
      var recAvoid = $('norecent').checked ? avoid.concat(Object.keys(recentNames())) : avoid;
      var kinds = lp.filter(function (l) { return l.kind !== 'Prophecy' && l.kind !== 'Trait' && l.kind !== 'Ally'; });
      var next = [];
      if (g === 'Quick Setup') {
        next = takeLand(kinds.filter(function (l) { return l.kind === 'Way'; }), n, recAvoid);
        if (next.length < n) {
          var rest = kinds.filter(function (l) { return next.every(function (x) { return x.name !== l.name; }); });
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
      if (S.K.some(function (c) { return OMEN.indexOf(c.name) >= 0; }) && s.indexOf('Rising Sun') >= 0) {
        var pr = takeLand(lp.filter(function (l) { return l.kind === 'Prophecy' && used.indexOf(l.name) < 0; }), 1, recAvoid)[0];
        if (pr) { next.unshift(pr); used.push(pr.name); }
      }
      if (S.K.some(function (c) { return LIAISON.indexOf(c.name) >= 0; })) {
        var al = takeLand(lp.filter(function (l) { return l.kind === 'Ally' && used.indexOf(l.name) < 0; }), 1, recAvoid)[0];
        if (al) next.unshift(al);
      }
      if (keepTrait && s.indexOf('Plunder') >= 0) {
        var t = takeLand(lp.filter(function (l) { return l.kind === 'Trait'; }), 1, recAvoid)[0];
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
      var p = pool().filter(function (c) { return S.K.indexOf(c) < 0; });
      if (!p.length) return null;
      var recMap = $('norecent').checked ? recentNames() : null;
      var best = -1e9, ties = [];
      p.forEach(function (c) {
        var k = S.K.slice();
        k[i] = c;
        var sc = score(k, recMap, 1);
        if (sc > best + 1e-9) { best = sc; ties = [c]; }
        else if (Math.abs(sc - best) <= 1e-9) ties.push(c);
      });
      return sample(ties, 1)[0];
    }

    /* ---- Setup Checklist & Special Auto-Picks ---- */
    var setupMemo = { key: '' };
    function setupKey() {
      return S.cur + '|' + S.K.map(function (c) { return c.name; }).join(',') + '|' +
        S.LS.map(function (l) { return l.name + (l.note || ''); }).join(',') + '|' +
        $('plat').value + '|' + $('shel').value + '|' + sel().join(',');
    }
    function pickLink(name) {
      return '<button type="button" class="pick-link" data-pick-rule="' + Core.esc(name) + '">' + Core.esc(name) + '</button>';
    }
    function rerollCtl(kind) {
      return '<span class="setup-ctl"><button type="button" class="s pick-reroll" data-reroll-pick="' + kind + '" aria-label="Reroll ' + kind + '">' + Core.SVG.reroll + ' Reroll</button></span>';
    }
    function unusedForSetup(filterFn, excludeList) {
      var s = sel(), ex = excludeList || [];
      var used = Object.create(null);
      S.K.forEach(function (c) { used[c.name] = 1; });
      ex.forEach(function (n) { if (n) used[n] = 1; });
      var setMap = Object.create(null);
      s.forEach(function (x) { setMap[x] = 1; });
      function ok(x) {
        return !used[x.name] && !S.banned[x.name] && x.name.indexOf('(split)') < 0 && x.name.indexOf('/') < 0 && filterFn(x);
      }
      var fromSel = cards.filter(function (x) { return setMap[x.set] && ok(x); });
      return fromSel.length ? fromSel : cards.filter(ok);
    }
    function otherPickedNames(skipKey) {
      var out = [];
      ['bane', 'ferry', 'boat', 'mouse', 'army'].forEach(function (k) {
        if (k !== skipKey && S.setupPicks[k]) out.push(S.setupPicks[k]);
      });
      return out;
    }
    function rollSpecialPick(kind, avoidCurrent) {
      var prev = S.setupPicks[kind];
      var avoid = avoidCurrent && prev ? [prev] : [];
      var ex = otherPickedNames(kind).concat(avoid);
      if (kind === 'bane') {
        var listB = unusedForSetup(function (x) { var v = Core.num(x.cost); return v >= 2 && v <= 3 && !/[PD+]/.test(x.cost); }, ex);
        if (!listB.length && avoid.length) listB = unusedForSetup(function (x) { var v = Core.num(x.cost); return v >= 2 && v <= 3 && !/[PD+]/.test(x.cost); }, otherPickedNames(kind));
        return listB.length ? sample(listB, 1)[0].name : '';
      }
      if (kind === 'ferry') {
        var listF = unusedForSetup(function (x) { var v = Core.num(x.cost); return v >= 3 && v <= 4 && !/[PD]/.test(x.cost); }, ex);
        if (!listF.length && avoid.length) listF = unusedForSetup(function (x) { var v = Core.num(x.cost); return v >= 3 && v <= 4 && !/[PD]/.test(x.cost); }, otherPickedNames(kind));
        return listF.length ? sample(listF, 1)[0].name : '';
      }
      if (kind === 'boat') {
        var listBt = unusedForSetup(function (x) { return Core.num(x.cost) === 5 && !/[PD]/.test(x.cost) && x.types.indexOf('A') >= 0 && x.types.indexOf('D') < 0; }, ex);
        if (!listBt.length && avoid.length) listBt = unusedForSetup(function (x) { return Core.num(x.cost) === 5 && !/[PD]/.test(x.cost) && x.types.indexOf('A') >= 0 && x.types.indexOf('D') < 0; }, otherPickedNames(kind));
        return listBt.length ? sample(listBt, 1)[0].name : '';
      }
      if (kind === 'mouse') {
        var listM = unusedForSetup(function (x) { var v = Core.num(x.cost); return v >= 2 && v <= 3 && !/[PD]/.test(x.cost) && x.types.indexOf('A') >= 0; }, ex);
        if (!listM.length && avoid.length) listM = unusedForSetup(function (x) { var v = Core.num(x.cost); return v >= 2 && v <= 3 && !/[PD]/.test(x.cost) && x.types.indexOf('A') >= 0; }, otherPickedNames(kind));
        return listM.length ? sample(listM, 1)[0].name : '';
      }
      if (kind === 'boons') {
        return sample(BOONS, 3);
      }
      if (kind === 'obelisk') {
        var acts = S.K.filter(function (x) { return x.types.indexOf('A') >= 0 && (!avoidCurrent || x.name !== prev); });
        if (!acts.length) acts = S.K.filter(function (x) { return x.types.indexOf('A') >= 0; });
        return acts.length ? sample(acts, 1)[0].name : '';
      }
      if (kind === 'army') {
        var listA = unusedForSetup(function (x) { return ec.isAtk(x); }, ex);
        if (!listA.length && avoid.length) listA = unusedForSetup(function (x) { return ec.isAtk(x); }, otherPickedNames(kind));
        return listA.length ? sample(listA, 1)[0].name : '';
      }
      return '';
    }

    function rerollSetupPick(kind) {
      S.rnd = Core.mk(Core.hash((S.cur || 'pick') + Math.random()));
      var next = rollSpecialPick(kind, true);
      if (!next || (Array.isArray(next) && !next.length)) return;
      S.setupPicks[kind] = next;
      var prevKey = App.ui.currentKey();
      setup();
      App.ui.renderChecklist();
      App.ui.touchHist(prevKey);
      App.storage.save();
      App.ui.showToast('Rerolled setup pick.');
    }

    function setup() {
      if (typeof S.rnd !== 'function') S.rnd = Core.mk(Core.hash(S.cur || 'setup'));
      S.notes = [];
      var n = S.K.length, s = sel(), pl = $('players').value * 1 || 4;
      var c = function (x) { return S.K.filter(function (y) { return y.set === x; }).length; };
      var memoKey = setupKey(), reuse = setupMemo.key === memoKey;
      function add(k, t) { S.notes.push({ c: k, t: t }); }
      function inK(x) { return S.K.some(function (k) { return k.name === x; }); }
      function inL(x) { return S.LS.some(function (l) { return l.name === x; }); }
      function aK(a) { return a.filter(inK); }
      function aL(a) { return a.filter(inL); }
      function jn(a) { return a.join(', '); }
      function nm(a) { return a.map(function (x) { return x.name; }); }

      var cg = nm(S.K.filter(function (x) { return x.tags.indexOf('c') >= 0; }));
      aL(['Circle of Witches']).forEach(function (x) { cg.push(x + ' (Ally)'); });
      if (inL('Cursed')) cg.push('Cursed (Trait)');
      add('p', '<b>Curses:</b> ' + 10 * (pl - 1) + ' in the Supply (10 per player beyond the first).' + (cg.length ? ' Curse-givers in this game: ' + jn(cg) + '.' : ''));

      var vp = pl === 2 ? 8 : 12, kv = nm(S.K.filter(function (x) { return x.types.indexOf('V') >= 0; }));
      add('p', '<b>Victory piles:</b> ' + vp + ' Estate, ' + vp + ' Duchy, ' + vp + ' Province' + (kv.length ? ', and ' + vp + ' of each Kingdom Victory card: ' + jn(kv) : '') + '.');
      add('s', pl >= 5 ? '<b>Game end:</b> the game ends when the Province pile is empty or any 4 Supply piles are empty.' : '<b>Game end:</b> the game ends when the Province pile is empty or any 3 Supply piles are empty.');

      var pc = nm(S.K.filter(function (x) { return /P/.test(x.cost); }));
      if (pc.length) add('p', '<b>Potions:</b> add the Potion pile (16) to the Supply. Cards that cost Potions: ' + jn(pc) + '.');

      var pm = $('plat').value, useP = false;
      if (s.indexOf('Prosperity') >= 0) {
        if (pm === 'on') useP = true;
        else if (pm === 'auto' && c('Prosperity')) useP = reuse ? setupMemo.useP : S.rnd() < c('Prosperity') / n;
      }
      if (useP) add('p', '<b>Platinum &amp; Colony:</b> add Platinum (12) and Colony (' + (pl === 2 ? 8 : 12) + ') to the Supply' + (pm === 'on' ? ' (always-on setting).' : ' (rolled from your Prosperity share).'));

      var sm = $('shel').value, useS = false;
      if (s.indexOf('Dark Ages') >= 0) {
        if (sm === 'on') useS = true;
        else if (sm === 'auto' && c('Dark Ages')) useS = reuse ? setupMemo.useS : S.rnd() < c('Dark Ages') / n;
      }
      if (useS) add('s', '<b>Shelters:</b> each player starts with Hovel, Necropolis and Overgrown Estate instead of 3 Estates' + (sm === 'on' ? ' (always-on setting).' : ' (rolled from your Dark Ages share).'));

      var lo = nm(S.K.filter(function (x) { return x.types.indexOf('L') >= 0; }));
      if (lo.length) add('p', '<b>Ruins:</b> ' + 10 * (pl - 1) + ' cards (10 per player beyond the first) drawn from Abandoned Mine, Ruined Library, Ruined Market, Ruined Village and Survivors, shuffled with the top card face up. Needed by ' + jn(lo) + '.');

      var sp = aK(['Bandit Camp', 'Marauder', 'Pillage']);
      if (sp.length) add('p', '<b>Spoils:</b> 15 Spoils cards (not in the Supply). Needed by ' + jn(sp) + '.');
      if (inK('Hermit')) add('p', '<b>Madman:</b> 10 Madmen (not in the Supply), for Hermit.');
      if (inK('Urchin')) add('p', '<b>Mercenary:</b> 10 Mercenaries (not in the Supply), for Urchin.');
      if (inK('Knights')) add('p', '<b>Knights:</b> 10 different Knights, shuffled face down with the top card face up.');
      if (inK('Rats')) add('p', '<b>Rats:</b> the pile has 20 cards, not 10.');
      if (inK('Castles')) add('p', '<b>Castles:</b> ' + (pl === 2 ? 8 : 12) + ' cards, sorted by cost with the cheapest on top.');

      var es = nm(S.K.filter(function (x) { return x.set === 'Empires' && x.name.indexOf('/') >= 0; }));
      if (es.length) add('p', '<b>Empires split piles:</b> ' + jn(es) + '. Five of each card, the cheaper card on top.');
      S.K.filter(function (x) { return x.name.indexOf(' (split)') >= 0; }).forEach(function (x) {
        var b = x.name.replace(' (split)', '');
        add('p', '<b>' + b + ' pile (Allies):</b> 16 cards, 4 each of ' + ALS[b] + ', in that order with the cheapest on top.');
      });

      if (inK('Ferryman')) {
        if (!S.setupPicks.ferry || S.K.some(function (k) { return k.name === S.setupPicks.ferry; })) {
          S.setupPicks.ferry = (S.setPin && S.setPin.ferry) || rollSpecialPick('ferry', false);
        }
        add('s', '<b>Ferryman:</b> set aside ' + (S.setupPicks.ferry ? pickLink(S.setupPicks.ferry) + ' pile' : 'an unused $3–$4 pile') + '. Gain one when you gain a Ferryman.' + (S.setupPicks.ferry ? rerollCtl('ferry') : ''));
      } else delete S.setupPicks.ferry;

      if (inK('Riverboat')) {
        if (!S.setupPicks.boat || S.K.some(function (k) { return k.name === S.setupPicks.boat; })) {
          S.setupPicks.boat = (S.setPin && S.setPin.boat) || rollSpecialPick('boat', false);
        }
        add('s', '<b>Riverboat:</b> set aside ' + (S.setupPicks.boat ? pickLink(S.setupPicks.boat) : 'an unused $5 non-Duration Action') + '.' + (S.setupPicks.boat ? rerollCtl('boat') : ''));
      } else delete S.setupPicks.boat;

      if (inK('Joust')) add('p', '<b>Rewards:</b> Joust needs the Rewards pile: Coronet, Courser, Demesne, Housecarl, Huge Turnip and Renown, 1 of each (not in the Supply).');
      if (inK('Page')) add('p', '<b>Page line:</b> 5 Pages in the Supply, plus 5 each of Treasure Hunter, Warrior, Hero and Champion next to the Supply.');
      if (inK('Peasant')) add('p', '<b>Peasant line:</b> 5 Peasants in the Supply, plus 5 each of Soldier, Fugitive, Disciple and Teacher next to the Supply.');

      var hg = aK(['Cavalry', 'Groom', 'Hostelry', 'Livery', 'Paddock', 'Scrap', 'Sleigh', 'Supplies']).concat(aL(['Ride', 'Stampede', 'Bargain', 'Demand', 'Way of the Horse']));
      if (hg.length) add('p', '<b>Horses:</b> add the Horse pile (not in the Supply). Used by ' + jn(hg) + '.');

      var plu = S.K.some(function (x) { return x.set === 'Plunder'; }) || S.LS.some(function (l) { return l.set === 'Plunder'; });
      if (plu) add('p', '<b>Loot:</b> shuffle the 30 Loot cards (15 types, 2 each) face down outside the Supply. Needed if any card, Event or Trait in this game gains Loot (most Plunder cards do).');

      var fate = nm(S.K.filter(function (x) { return x.types.indexOf('F') >= 0; }));
      var doom = nm(S.K.filter(function (x) { return x.types.indexOf('O') >= 0; }));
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
        if (!S.setupPicks.boons || !S.setupPicks.boons.length) {
          S.setupPicks.boons = (S.setPin && S.setPin.boons) ? S.setPin.boons.slice() : rollSpecialPick('boons', false);
        }
        add('s', '<b>Druid:</b> set aside 3 Boons face up: ' + S.setupPicks.boons.map(pickLink).join(' ') + rerollCtl('boons'));
      } else delete S.setupPicks.boons;

      var hl = aK(Object.keys(HL));
      if (hl.length) add('s', '<b>Heirlooms:</b> each of the ' + pl + ' players swaps one starting Copper for: ' + hl.map(function (x) { return HL[x] + ' (' + x + ')'; }).join(', ') + '.');

      if (inK('Young Witch')) {
        if (!S.setupPicks.bane || S.K.some(function (k) { return k.name === S.setupPicks.bane; })) {
          S.setupPicks.bane = (S.setPin && S.setPin.bane) || (reuse && setupMemo.bane ? setupMemo.bane : rollSpecialPick('bane', false));
        }
        if (S.setupPicks.bane) {
          add('s', '<b>Young Witch Bane:</b> ' + pickLink(S.setupPicks.bane) + ' (extra $2–$3 Kingdom pile).' + rerollCtl('bane'));
        }
        setupMemo.bane = S.setupPicks.bane;
      } else delete S.setupPicks.bane;

      setupMemo.key = memoKey;
      setupMemo.useP = useP;
      setupMemo.useS = useS;

      if (S.K.some(function (x) { return x.types.indexOf('N') >= 0; })) add('s', '<b>Night cards:</b> after your Buy phase you get a Night phase to play Night cards.');

      var cf = aK(['Candlestick Maker', 'Baker', 'Butcher', 'Footpad', 'Merchant Guild', 'Plaza', 'Ducat', 'Patron', 'Silk Merchant', 'Spices', 'Swashbuckler', 'Villain']).concat(aL(['Exploration', 'Pageant', 'Guildhall']));
      var vg = aK(['Lackeys', 'Acting Troupe', 'Patron', 'Silk Merchant', 'Recruiter', 'Sculptor']).concat(aL(['Exploration', 'Academy']));
      if (cf.length) add('t', '<b>Coffers:</b> each player needs a Coffers mat and coin tokens. Used by ' + jn(cf) + '.' + (inK('Baker') ? ' Baker: each player starts with 1 Coffers token.' : ''));
      if (vg.length) add('t', '<b>Villagers:</b> each player needs a Villagers mat and coin tokens (the same mat can hold both). Used by ' + jn(vg) + '.');
      if (inL('Sinister Plot')) add('t', '<b>Sinister Plot:</b> keep coin tokens handy to put on it.');

      var dd = nm(S.K.concat(S.LS).filter(function (x) { return /D/.test(x.cost); })).concat(aK(['Change', 'Craftsman', 'Gold Mine', 'Imperial Envoy', 'Litter', 'Root Cellar', 'Capital']), aL(['Credit', 'Tax', 'Harsh Winter']));
      if (inK('Gladiator/Fortune')) dd.push('Fortune (Gladiator/Fortune)');
      dd = dd.filter(function (x, i) { return dd.indexOf(x) === i; });
      if (dd.length) add('t', '<b>Debt tokens:</b> keep a pool of Debt tokens. Used by ' + jn(dd) + '.');

      var vc = aK(['Bishop', 'Monument', 'Collection', 'Temple', 'Wild Hunt', "Farmers' Market", 'Groundskeeper', 'Chariot Race', 'Sacrifice', 'Patrician/Emporium', 'Encampment/Plunder', 'Castles']).concat(aL(['Salt the Earth', 'Wedding', 'Conquest', 'Triumph', 'Dominate', 'Aqueduct', 'Arena', 'Basilica', 'Baths', 'Battlefield', 'Colonnade', 'Defiled Shrine', 'Labyrinth', 'Mountain Pass', 'Tomb']));
      if (vc.length) add('t', '<b>VP tokens:</b> keep a pool of VP tokens. Used by ' + jn(vc) + '.');

      var T1 = [['+1 Card token', ['Pathfinding']], ['+1 Action token', ['Lost Arts']], ['+1 Buy token', ['Seaway']], ['+$1 token', ['Training']], ['-$2 cost token', ['Ferry']], ['Trashing token', ['Plan']], ['-1 Card token', ['Relic', 'Borrow', 'Raid']], ['-$1 token', ['Bridge Troll', 'Ball']], ['Journey token (starts face up, shared)', ['Ranger', 'Giant', 'Pilgrimage']], ['Estate token', ['Inheritance']]], at = [];
      T1.forEach(function (r) { var m = r[1].filter(function (x) { return inK(x) || inL(x); }); if (m.length) at.push(r[0] + ' (' + jn(m) + ')'); });
      if (inK('Peasant')) at.push('+1 Card, +1 Action, +1 Buy and +$1 tokens (Teacher)');
      if (at.length) add('t', '<b>Adventures tokens:</b> each player takes a set of their own color. Needed: ' + at.join('; ') + '.');

      var tv = nm(S.K.filter(function (x) { return x.types.indexOf('S') >= 0; }));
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
      if (S.LS.some(function (l) { return l.kind === 'Project'; })) add('t', '<b>Project cubes:</b> each player needs 2 cubes in their color to mark the Projects they buy.');
      var al = S.LS.filter(function (l) { return l.kind === 'Ally'; });
      if (al.length) add('t', '<b>Favors:</b> Ally in play is ' + al[0].name + '. Each player starts with 1 Favor token' + (inK('Importer') ? ' (Importer: 5 Favors instead)' : '') + '. Liaison cards: ' + jn(nm(S.K.filter(function (x) { return LIAISON.indexOf(x.name) >= 0; }))) + '.');

      S.LS.filter(function (l) { return l.kind === 'Prophecy'; }).forEach(function (l) {
        var extra = '';
        if (l.name === 'Approaching Army') {
          if (S.K.length > 10 && S.setName) {
            extra = ' The extra Attack pile is already included in this kingdom.';
            delete S.setupPicks.army;
          } else {
            if (!S.setupPicks.army || S.K.some(function (k) { return k.name === S.setupPicks.army; })) {
              S.setupPicks.army = rollSpecialPick('army', false);
            }
            extra = S.setupPicks.army
              ? (' Extra Attack pile: ' + pickLink(S.setupPicks.army) + '.' + rerollCtl('army'))
              : ' Also add an extra Attack card pile to the Supply.';
          }
        }
        add('s', '<b>' + l.name + ' (Prophecy):</b> put ' + [5, 8, 10, 12, 13][pl - 2] + ' Sun tokens on it. Omens in this game: ' + jn(aK(OMEN)) + '.' + extra);
      });
      if (!inL('Approaching Army')) delete S.setupPicks.army;

      S.LS.filter(function (l) { return l.kind === 'Trait'; }).forEach(function (l) {
        add('s', '<b>' + l.name + ' (Trait):</b> place it on the ' + (l.note ? l.note.replace('on ', '') : 'chosen') + ' pile.');
      });

      var six = aL(['Arena', 'Basilica', 'Baths', 'Battlefield', 'Colonnade', 'Labyrinth']);
      if (six.length) add('s', '<b>Landmark VP:</b> put ' + 6 * pl + ' VP tokens (6 per player) on each of: ' + jn(six) + '.');
      if (inL('Aqueduct')) add('s', '<b>Aqueduct:</b> put 8 VP tokens on the Silver pile and 8 on the Gold pile.');
      if (inL('Defiled Shrine')) {
        var gt = nm(S.K.filter(function (x) { return x.types.indexOf('G') >= 0; }));
        add('s', '<b>Defiled Shrine:</b> put 2 VP tokens on each non-Gathering Action Supply pile' + (gt.length ? ' (Gathering piles to skip: ' + jn(gt) + ')' : '') + '.');
      }
      if (inL('Tax')) add('s', '<b>Tax:</b> put 1 Debt token on each Supply pile.');

      if (inL('Obelisk')) {
        if (!S.setupPicks.obelisk || !S.K.some(function (k) { return k.name === S.setupPicks.obelisk && k.types.indexOf('A') >= 0; })) {
          S.setupPicks.obelisk = rollSpecialPick('obelisk', false);
        }
        add('s', '<b>Obelisk:</b> Obelisk pile is ' + (S.setupPicks.obelisk ? pickLink(S.setupPicks.obelisk) + '.' + rerollCtl('obelisk') : 'none (no Action piles in Supply).'));
      } else delete S.setupPicks.obelisk;

      if (inL('Way of the Mouse')) {
        if (!S.setupPicks.mouse || S.K.some(function (k) { return k.name === S.setupPicks.mouse; })) {
          S.setupPicks.mouse = (S.setPin && S.setPin.mouse) || rollSpecialPick('mouse', false);
        }
        add('s', '<b>Way of the Mouse:</b> set aside ' + (S.setupPicks.mouse ? pickLink(S.setupPicks.mouse) : 'an unused $2–$3 Action card') + ' face up next to it.' + (S.setupPicks.mouse ? rerollCtl('mouse') : ''));
      } else delete S.setupPicks.mouse;
    }

    function gen(seedStr, genOpts) {
      var minSetsReq = (genOpts && genOpts.minSetsReq) ? genOpts.minSetsReq : 1;
      var typed = $('seed').value.trim();
      var s = seedStr || (S.seedPinned && typed ? typed : Math.random().toString(36).slice(2, 8));
      S.cur = s;
      S.rnd = Core.mk(Core.hash(s));
      S.picked = '';
      S.setName = '';
      S.setChanged = 0;
      S.setPin = null;
      S.setupPicks = {};

      if ($('genre').value === 'Surprise Me') {
        var opts = Object.keys(ec.G).filter(function (g) { return g !== 'Any (pure random)' && canSupport(g); });
        S.picked = opts.length ? opts[Math.floor(S.rnd() * opts.length)] : '';
        App.ui.showG();
        App.ui.showOpts();
      }

      var p = pool(), n = $('size').value * 1;
      if (p.length < n) {
        return fail('Select more expansions or lower Kingdom size (need at least ' + n + ' cards, this pool has ' + p.length + ').');
      }

      var poolNames = Object.create(null);
      for (var pi = 0; pi < p.length; pi++) poolNames[p[pi].name] = 1;

      var dropped = [];
      Object.keys(S.locked).forEach(function (name) {
        if (!poolNames[name]) {
          delete S.locked[name];
          dropped.push(name);
        }
      });

      var keep = S.K.filter(function (c) { return S.locked[c.name] && poolNames[c.name]; });
      if (keep.length > n) keep = keep.slice(0, n);
      var rest = p.filter(function (c) { return keep.indexOf(c) < 0; });
      var best = null, bs = -1e9, m = n - keep.length;
      if (m > rest.length) return fail('Not enough unlocked cards left to fill the kingdom.');

      var recMap = $('norecent').checked ? recentNames() : null;
      for (var r = 0; r < 8; r++) {
        var k = keep.concat(sample(rest, m)), sc = score(k, recMap, minSetsReq);
        for (var it = 0; it < 400 && m > 0; it++) {
          var i = keep.length + Math.floor(S.rnd() * m);
          var c = rest[Math.floor(S.rnd() * rest.length)];
          if (k.indexOf(c) >= 0) continue;
          var k2 = k.slice();
          k2[i] = c;
          var s2 = score(k2, recMap, minSetsReq);
          if (s2 >= sc) { k = k2; sc = s2; }
        }
        if (sc > bs) { bs = sc; best = k; }
      }

      S.K = best;
      pickLand();
      S.baseK = S.K.map(function (c) { return c.name; });
      S.baseLS = S.LS.map(Core.landBaseKey);
      S.changeKinds = {};
      setup();
      S.dealNext = true;
      App.ui.render();
      App.ui.hist();

      var warn = issues(S.K, { minSetsReq: minSetsReq });
      if (dropped.length) {
        warn.unshift('Unlocked ' + dropped.join(', ') + ' because ' + (dropped.length === 1 ? 'it is' : 'they are') + ' not in the current card pool.');
      }
      App.ui.showWarn(warn.join(' '));
      $('seed').value = '';
      S.seedPinned = false;
      App.ui.showOpts();
      App.storage.save();
      App.ui.showH();
      App.ui.scrollKingdom();
      return true;
    }

    function settings() {
      return {
        sets: sel(),
        genre: $('genre').value,
        picked: S.picked,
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

    function snapshot() {
      var snap = {
        s: S.cur,
        K: S.K.map(function (c) { return c.name; }),
        LS: S.LS.map(function (l) { return { name: l.name, note: l.note || '' }; }),
        locked: Object.keys(S.locked),
        warn: $('warn').textContent,
        notes: S.notes,
        picks: Core.cloneSnap(S.setupPicks),
        settings: settings()
      };
      if (Core.hasBaseChanges(S.K, S.LS, S.baseK, S.baseLS)) {
        snap.baseK = S.baseK.slice();
        snap.baseLS = S.baseLS.slice();
        var activeKinds = {};
        S.K.forEach(function (c) {
          if (Core.isChangedFromBase(c, false, S.baseK, S.baseLS) && S.changeKinds['K:' + c.name]) {
            activeKinds['K:' + c.name] = S.changeKinds['K:' + c.name];
          }
        });
        S.LS.forEach(function (l) {
          if (Core.isChangedFromBase(l, true, S.baseK, S.baseLS) && S.changeKinds['L:' + l.name]) {
            activeKinds['L:' + l.name] = S.changeKinds['L:' + l.name];
          }
        });
        if (Object.keys(activeKinds).length) snap.changeKinds = activeKinds;
      }
      if (S.setName) {
        snap.setName = S.setName;
        snap.setChanged = S.setChanged ? 1 : 0;
        if (S.setPin) snap.setPin = S.setPin;
      }
      return snap;
    }

    function applySettings(st) {
      if (!st) return;
      if (st.sets) [].forEach.call(document.querySelectorAll('.sc'), function (c) { c.checked = st.sets.indexOf(c.value) >= 0; });
      if (st.genre) $('genre').value = (st.genre === 'Surprise Me' || ec.G[st.genre]) ? st.genre : 'Any (pure random)';
      S.picked = ($('genre').value === 'Surprise Me' && st.picked && ec.G[st.picked]) ? st.picked : '';
      if (st.size) $('size').value = st.size;
      if (st.lcount) $('lcount').value = st.lcount;
      if (st.plat) $('plat').value = st.plat;
      if (st.shel) $('shel').value = st.shel;
      if (st.players) { $('players').value = st.players; $('jpplayers').value = st.players; }
      if (st.evenmix != null) $('evenmix').checked = !!st.evenmix;
      if (st.noattack != null) $('noattack').checked = !!st.noattack;
      if (st.cheap != null) $('cheap').checked = !!st.cheap;
      if (st.norecent != null) $('norecent').checked = !!st.norecent;
      invalidatePool();
      App.ui.showG();
      App.ui.showSets();
      App.ui.showOpts();
    }

    function restore(snap) {
      if (!snap || !snap.K || !snap.K.map) return false;
      applySettings(snap.settings);
      S.cur = snap.s || S.cur;
      $('seed').value = '';
      S.seedPinned = false;
      if (typeof S.rnd !== 'function') S.rnd = Core.mk(Core.hash(S.cur || 'restore'));
      S.K = snap.K.map(function (n) { return Core.findCard(n); }).filter(Boolean);
      S.LS = (snap.LS || []).map(function (x) {
        var l = Core.findLand(x.name);
        if (!l) return null;
        l = Object.assign({}, l);
        if (x.note) l.note = x.note;
        return l;
      }).filter(Boolean);
      S.baseK = Array.isArray(snap.baseK) ? snap.baseK.map(Core.canon) : S.K.map(function (c) { return c.name; });
      S.baseLS = Array.isArray(snap.baseLS) ? snap.baseLS.slice() : S.LS.map(Core.landBaseKey);
      S.changeKinds = (snap.changeKinds && typeof snap.changeKinds === 'object') ? Object.assign({}, snap.changeKinds) : {};
      S.locked = {};
      (snap.locked || []).forEach(function (n) { S.locked[Core.canon(n)] = 1; });
      S.setName = snap.setName || '';
      S.setChanged = !!snap.setChanged;
      S.setPin = snap.setPin || null;
      S.setupPicks = snap.picks ? Core.cloneSnap(snap.picks) : {};
      if (snap.picks || !(snap.notes && snap.notes.map)) setup();
      else S.notes = snap.notes;
      App.ui.render();
      App.ui.showWarn(S.K.length ? issues(S.K).join(' ') : '');
      App.ui.showOpts();
      App.ui.showH();
      App.ui.showS();
      return S.K.length > 0;
    }

    function shareHash() {
      try { return 'k=' + encodeURIComponent(JSON.stringify(snapshot())); } catch (e) { return S.cur; }
    }

    function loadStd(i) {
      var s = STDSETS[i];
      if (!s) return;
      App.ui.clearJp();
      App.ui.setChecks(s.e);
      $('size').value = String(s.k.length);
      $('plat').value = s.p ? 'on' : 'auto';
      $('shel').value = s.h ? 'on' : 'auto';
      S.K = s.k.map(function (n) { return Core.findCard(n); }).filter(Boolean);
      S.LS = (s.l || []).map(function (n) {
        var l = Core.findLand(n);
        if (!l) return null;
        l = Object.assign({}, l);
        var tr = (s.t || []).filter(function (x) { return x.trait === n; })[0];
        if (tr) l.note = 'on ' + tr.on;
        return l;
      }).filter(Boolean);
      S.baseK = S.K.map(function (c) { return c.name; });
      S.baseLS = S.LS.map(Core.landBaseKey);
      S.changeKinds = {};
      S.locked = {};
      S.setName = s.n;
      S.setChanged = 0;
      S.setPin = s.u || null;
      S.setupPicks = {};
      S.cur = 'rulebook';
      S.picked = '';
      $('seed').value = '';
      S.seedPinned = false;
      if (typeof S.rnd !== 'function') S.rnd = Core.mk(Core.hash(S.cur));
      setup();
      S.dealNext = true;
      App.ui.render();
      App.ui.showWarn('');
      App.ui.hist();
      App.ui.showOpts();
      App.ui.showH();
      App.ui.showS();
      App.storage.save();
      App.ui.scrollKingdom();
    }

    function showSwap(name) {
      S.flipName = name || '';
      setup();
      App.ui.render();
      App.ui.showWarn(issues(S.K).join(' '));
    }

    function reroll(i, isL, undoMsg) {
      App.ui.flushPendingSwap();
      App.ui.armUndo();
      S.rnd = Core.mk(Core.hash(S.cur + Math.random()));
      if (isL) {
        if (!S.LS[i]) return false;
        var oldLandName = S.LS[i].name;
        var used = S.LS.map(function (l) { return l.name; });
        var lp = landPool().filter(function (l) { return used.indexOf(l.name) < 0 && l.kind === S.LS[i].kind; });
        if (activeGenre() === 'Quick Setup' && S.LS[i].kind !== 'Way' && S.LS[i].kind !== 'Ally' && S.LS[i].kind !== 'Prophecy' && S.LS[i].kind !== 'Trait') {
          var ways = landPool().filter(function (l) { return l.kind === 'Way' && used.indexOf(l.name) < 0; });
          if (ways.length) lp = ways;
        }
        if (activeGenre() === 'Long Game' && $('lcount').value * 1 > 0 && sel().indexOf('Renaissance') >= 0 && S.LS[i].kind !== 'Project' && !S.LS.some(function (l, n) { return n !== i && l.kind === 'Project'; })) {
          var proj = landPool().filter(function (l) { return l.kind === 'Project' && used.indexOf(l.name) < 0; });
          if (proj.length) lp = proj;
        }
        if (lp.length) {
          var prevL = App.ui.currentKey(), next = sample(lp, 1)[0];
          if (next.kind === 'Trait') {
            next = Object.assign({}, next);
            var tgt = traitTarget();
            if (tgt) next.note = 'on ' + tgt.name;
          }
          S.LS[i] = next;
          S.changeKinds['L:' + next.name] = 'reroll';
          if (S.setName) S.setChanged = 1;
          App.ui.animateSwap(next.name, function () { showSwap(next.name); App.ui.touchHist(prevL); App.ui.showUndo(undoMsg || 'Landscape rerolled.'); }, [oldLandName], false);
          return true;
        }
        return false;
      }
      var b = bestReplacement(i);
      if (b) {
        var prevK = App.ui.currentKey();
        var oldCardName = S.K[i].name;
        delete S.locked[oldCardName];
        S.K[i] = b;
        S.changeKinds['K:' + b.name] = 'reroll';
        syncLand();
        if (S.setName) S.setChanged = 1;
        App.ui.animateSwap(b.name, function () { showSwap(b.name); App.ui.touchHist(prevK); App.ui.showUndo(undoMsg || 'Card rerolled.'); }, [oldCardName], false);
        return true;
      } else {
        S.undoPack = null;
        App.ui.showWarn('No other card in the current pool can replace this one.');
        return false;
      }
    }

    function swapSlot(i, isL, replacement) {
      App.ui.flushPendingSwap();
      App.ui.armUndo();
      var prev = App.ui.currentKey();
      if (isL) {
        if (!S.LS[i] || !replacement) return;
        var oldL = S.LS[i].name;
        var next = Object.assign({}, replacement);
        if (next.kind === 'Trait') {
          var tgt = traitTarget();
          if (tgt) next.note = 'on ' + tgt.name;
        }
        S.LS[i] = next;
        S.changeKinds['L:' + next.name] = 'swap';
        if (S.setName) S.setChanged = 1;
        App.ui.animateSwap(next.name, function () { showSwap(next.name); App.ui.touchHist(prev); App.ui.showUndo('Swapped in ' + next.name + '.'); }, [oldL], false);
        return;
      }
      if (!S.K[i] || !replacement) return;
      var oldC = S.K[i].name;
      delete S.locked[oldC];
      S.K[i] = replacement;
      S.changeKinds['K:' + replacement.name] = 'swap';
      syncLand();
      if (S.setName) S.setChanged = 1;
      App.ui.animateSwap(replacement.name, function () { showSwap(replacement.name); App.ui.touchHist(prev); App.ui.showUndo('Swapped in ' + replacement.name + '.'); }, [oldC], false);
    }

    function rerollAllLand() {
      App.ui.flushPendingSwap();
      if (!canRerollAllLand()) {
        App.ui.showWarn(S.LS.length ? 'No other landscape in the selected expansions can replace these.' : '');
        return;
      }
      App.ui.armUndo();
      S.rnd = Core.mk(Core.hash(S.cur + Math.random()));
      var avoid = S.LS.map(function (l) { return l.name; });
      var next = buildLand(optionalLand().length, avoid, S.LS.some(function (l) { return l.kind === 'Trait'; }));
      var before = avoid.slice().sort().join('|'), after = next.map(function (l) { return l.name; }).sort().join('|');
      if (!next.length || before === after) {
        App.ui.showWarn('No other landscape in the selected expansions can replace these.');
        return;
      }
      var prev = App.ui.currentKey();
      S.LS = next;
      next.forEach(function (l) { S.changeKinds['L:' + l.name] = 'reroll'; });
      if (S.setName) S.setChanged = 1;
      var nextNames = next.map(function (l) { return l.name; });
      App.ui.animateSwap(nextNames, function () { S.flipNames = nextNames.slice(); showSwap(''); App.ui.touchHist(prev); App.ui.showUndo('Landscapes rerolled.'); }, avoid, false);
    }

    App.engine = {
      createEngineCore: createEngineCore,
      G: ec.G,
      cnt: ec.cnt,
      att: ec.att,
      isAtk: ec.isAtk,
      sel: sel,
      pool: pool,
      landPool: landPool,
      invalidatePool: invalidatePool,
      poolSize: poolSize,
      activeGenre: activeGenre,
      canSupport: canSupport,
      issues: issues,
      gen: gen,
      setup: setup,
      rerollSetupPick: rerollSetupPick,
      canRerollAllLand: canRerollAllLand,
      reroll: reroll,
      swapSlot: swapSlot,
      rerollAllLand: rerollAllLand,
      loadStd: loadStd,
      settings: settings,
      snapshot: snapshot,
      applySettings: applySettings,
      restore: restore,
      shareHash: shareHash
    };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createEngineCore: createEngineCore };
  }
})(typeof window !== 'undefined' ? window : globalThis);
