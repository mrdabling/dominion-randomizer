(function (root) {
  'use strict';

  var App = (root.DomApp = root.DomApp || {});
  var Core = App.core || (typeof require === 'function' ? require('./core.js') : null);
  var Migrations = App.migrations || (typeof require === 'function' ? require('./migrations.js') : null);

  /* ---- Pure, Testable Scoreboard & Turn Order Logic ---- */
  function getPartyPlayerIds(p) {
    if (!p || !Array.isArray(p.players)) return [];
    return p.players.map(function (pl) {
      return (pl && typeof pl === 'object') ? pl.id : String(pl || '');
    }).filter(Boolean);
  }

  function resolvePlayerName(p, playerId, fallbackName) {
    if (p && Array.isArray(p.players)) {
      for (var i = 0; i < p.players.length; i++) {
        var pl = p.players[i];
        if (pl && typeof pl === 'object' && pl.id === playerId) return pl.name;
      }
    }
    return fallbackName || String(playerId || 'Player');
  }

  function syncPartySeatOrder(p, rng) {
    if (!p || !Array.isArray(p.players)) return;
    var valid = getPartyPlayerIds(p);
    if (!Array.isArray(p.seatOrder) || !p.seatOrder.length) {
      p.seatOrder = Core.shuffleArr(valid, rng);
      return;
    }
    var validMap = Object.create(null);
    valid.forEach(function (id) { validMap[id] = 1; });
    var seen = Object.create(null), next = [];
    p.seatOrder.forEach(function (id) {
      if (validMap[id] && !seen[id]) { seen[id] = 1; next.push(id); }
    });
    valid.forEach(function (id) {
      if (!seen[id]) { seen[id] = 1; next.push(id); }
    });
    p.seatOrder = next;
  }

  function evaluateTieInfo(scored) {
    if (!Array.isArray(scored) || scored.length < 2) {
      return { scored: scored || [], maxVp: null, minVp: null, top: [], bottom: [], sameGroup: false };
    }
    var maxVp = -Infinity, minVp = Infinity;
    scored.forEach(function (s) {
      if (s.vp > maxVp) maxVp = s.vp;
      if (s.vp < minVp) minVp = s.vp;
    });
    var top = scored.filter(function (s) { return s.vp === maxVp; });
    var bottom = scored.filter(function (s) { return s.vp === minVp; });
    return {
      scored: scored,
      maxVp: maxVp,
      minVp: minVp,
      top: top.length > 1 ? top : [],
      bottom: bottom.length > 1 ? bottom : [],
      sameGroup: top.length > 1 && bottom.length > 1 && maxVp === minVp
    };
  }

  function resolveMatchOutcome(scored, tieState) {
    tieState = tieState || { top: {}, bottom: {} };
    var topMap = tieState.top || {};
    var botStateMap = tieState.bottom || {};
    var tieInfo = evaluateTieInfo(scored);
    if (scored.length < 2) return { scores: [], losers: [] };

    var topMarked = tieInfo.top.filter(function (x) { return !!topMap[x.playerId]; });
    var resolveTop = tieInfo.top.length > 1 && topMarked.length > 0 && topMarked.length < tieInfo.top.length;

    var scores = scored.map(function (s) {
      var won = s.vp === tieInfo.maxVp && (!resolveTop || !topMap[s.playerId]);
      var entry = { playerId: s.playerId, name: s.name, vp: s.vp, won: won };
      if (topMap[s.playerId] || botStateMap[s.playerId]) entry.moreTurns = true;
      return entry;
    });

    var mins = scores.filter(function (s) { return s.vp === tieInfo.minVp; });
    var losers = [];
    if (mins.length === 1) {
      losers = [mins[0].playerId];
    } else {
      var botMap = tieInfo.sameGroup ? topMap : botStateMap;
      var botMarked = mins.filter(function (s) { return !!botMap[s.playerId]; });
      if (botMarked.length > 0 && botMarked.length < mins.length) {
        losers = botMarked.map(function (s) { return s.playerId; });
      } else {
        losers = mins.map(function (s) { return s.playerId; });
      }
    }
    return { scores: scores, losers: losers };
  }

  function lastRoundLosers(p, pMatchList, rng) {
    syncPartySeatOrder(p, rng);
    var seat = p.seatOrder;
    var pMatches = (Array.isArray(pMatchList) ? pMatchList : []).slice().sort(function (a, b) { return (b.time || 0) - (a.time || 0); });
    if (!pMatches.length) {
      return {
        match: null,
        candidates: seat.slice(),
        candidateNames: seat.map(function (id) { return resolvePlayerName(p, id); }),
        reason: 'New party — random first player',
        isTie: true,
        isNew: true
      };
    }
    var m = pMatches[0];
    var scores = Array.isArray(m.scores) ? m.scores : [];
    var rawLosers = [];
    var viaTieBreaker = false;
    var minVpVal = null;

    function scoreKey(s) {
      return s.playerId || s.name;
    }

    if (Array.isArray(m.losers) && m.losers.length) {
      rawLosers = m.losers.slice();
      var vpScores = scores.filter(function (s) { return s && typeof s.vp === 'number' && !isNaN(s.vp); });
      if (vpScores.length) {
        minVpVal = vpScores.reduce(function (mn, s) { return Math.min(mn, s.vp); }, Infinity);
        var allMin = vpScores.filter(function (s) { return s.vp === minVpVal; });
        if (allMin.length > rawLosers.length) viaTieBreaker = true;
      }
    } else {
      var withVp = scores.filter(function (s) { return s && typeof s.vp === 'number' && !isNaN(s.vp); });
      if (withVp.length) {
        minVpVal = withVp.reduce(function (mn, s) { return Math.min(mn, s.vp); }, Infinity);
        var mins = withVp.filter(function (s) { return s.vp === minVpVal; });
        var marked = mins.filter(function (s) { return !!s.moreTurns; });
        if (marked.length > 0 && marked.length < mins.length) {
          rawLosers = marked.map(scoreKey);
          viaTieBreaker = true;
        } else {
          rawLosers = mins.map(scoreKey);
        }
      } else {
        var nonWin = scores.filter(function (s) { return s && !s.won; }).map(scoreKey);
        rawLosers = nonWin.length ? nonWin : scores.map(scoreKey);
      }
    }

    var candidates = rawLosers.filter(function (id) { return seat.indexOf(id) >= 0; });
    if (!candidates.length) {
      return {
        match: m,
        candidates: seat.slice(),
        candidateNames: seat.map(function (id) { return resolvePlayerName(p, id); }),
        reason: 'Random first player',
        isTie: true,
        isNew: false
      };
    }
    var candidateNames = candidates.map(function (id) { return resolvePlayerName(p, id); });
    if (candidates.length === 1) {
      var reason = viaTieBreaker
        ? 'Last place tie-breaker last round (most turns)'
        : (minVpVal !== null ? ('Lowest score last round (' + minVpVal + ' VP)') : 'Biggest loser last round');
      return { match: m, candidates: candidates, candidateNames: candidateNames, reason: reason, isTie: false, isNew: false };
    }
    return {
      match: m,
      candidates: candidates,
      candidateNames: candidateNames,
      reason: 'Tied for last round (' + candidateNames.join(', ') + ') — random pick',
      isTie: true,
      isNew: false
    };
  }

  function getTurnOrderState(p, pMatchList, forceReroll, rng) {
    var rand = typeof rng === 'function' ? rng : Math.random;
    var info = lastRoundLosers(p, pMatchList, rand);
    var matchId = info.match ? (info.match.id || String(info.match.time || '')) : '';
    var firstId = '';
    if (!forceReroll && p.lastTurnPick && p.lastTurnPick.matchId === matchId && info.candidates.indexOf(p.lastTurnPick.first) >= 0) {
      firstId = p.lastTurnPick.first;
    } else if (info.candidates.length === 1) {
      firstId = info.candidates[0];
    } else {
      firstId = info.candidates[Math.floor(rand() * info.candidates.length)];
    }
    p.lastTurnPick = { matchId: matchId, first: firstId };
    var seat = p.seatOrder;
    var startIdx = seat.indexOf(firstId);
    if (startIdx < 0) startIdx = 0;
    var orderIds = [];
    for (var i = 0; i < seat.length; i++) {
      orderIds.push(seat[(startIdx + i) % seat.length]);
    }
    var order = orderIds.map(function (id) {
      return { id: id, name: resolvePlayerName(p, id) };
    });
    return {
      info: info,
      firstId: orderIds[0] || '',
      first: order[0] ? order[0].name : '',
      orderIds: orderIds,
      order: order
    };
  }

  function computeStandings(p, pMatchList) {
    var list = Array.isArray(pMatchList) ? pMatchList : [];
    var byId = Object.create(null), order = [];
    function ensureRow(id, fallbackName) {
      if (!byId[id]) {
        byId[id] = { id: id, name: resolvePlayerName(p, id, fallbackName), wins: 0, games: 0, totalVp: 0, vpGames: 0 };
        order.push(id);
      }
      return byId[id];
    }
    (p.players || []).forEach(function (pl) {
      if (pl && pl.id) ensureRow(pl.id, pl.name);
    });
    list.forEach(function (m) {
      (m.scores || []).forEach(function (sc) {
        if (!sc) return;
        var key = sc.playerId || sc.name;
        if (!key) return;
        var row = ensureRow(key, sc.name);
        row.games++;
        if (sc.won) row.wins++;
        if (typeof sc.vp === 'number' && !isNaN(sc.vp)) {
          row.totalVp += sc.vp;
          row.vpGames++;
        }
      });
    });
    var rows = order.map(function (id) {
      var r = byId[id];
      r.winPct = r.games ? Math.round((r.wins / r.games) * 100) : 0;
      r.avgVp = r.vpGames ? Math.round((r.totalVp / r.vpGames) * 10) / 10 : null;
      return r;
    });
    rows.sort(function (a, b) {
      return (b.wins - a.wins) || (b.winPct - a.winPct) || (b.totalVp - a.totalVp) || (b.games - a.games) || a.name.localeCompare(b.name);
    });
    return { rows: rows, totalGames: list.length };
  }

  var PureScoreboard = {
    getPartyPlayerIds: getPartyPlayerIds,
    resolvePlayerName: resolvePlayerName,
    syncPartySeatOrder: syncPartySeatOrder,
    evaluateTieInfo: evaluateTieInfo,
    resolveMatchOutcome: resolveMatchOutcome,
    lastRoundLosers: lastRoundLosers,
    getTurnOrderState: getTurnOrderState,
    computeStandings: computeStandings
  };

  /* ---- Browser Scoreboard & Turn Order UI ---- */
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    var S = App.state;
    var $ = Core.$;
    var esc = Core.esc;
    var SVG = Core.SVG;

    var scEditing = false, scLogging = false, scDeleteArmed = false;
    var scTieState = { top: {}, bottom: {} };

    function ensureParties() {
      if (!Array.isArray(S.parties) || !S.parties.length) {
        var n = Math.max(2, Math.min(6, parseInt(($('players') && $('players').value) || '4', 10) || 4));
        var initPlayers = [];
        for (var i = 0; i < n; i++) {
          var nm = (S.playerNames[i] || ('Player ' + (i + 1))).trim() || ('Player ' + (i + 1));
          initPlayers.push({ id: 'pl_main_' + i, name: nm });
        }
        S.parties = [{ id: 'p_main', name: 'Main Party', players: initPlayers }];
      }
      S.parties = S.parties.map(function (p, idx) {
        var hasObjPlayers = p && Array.isArray(p.players) && p.players.length >= 2 &&
          p.players.every(function (x) { return x && typeof x === 'object' && x.id && x.name; });
        if (!hasObjPlayers) {
          p = Migrations.normalizePartyV2(p, idx).party;
        } else {
          if (!p.id) p.id = 'p' + Date.now().toString(36) + idx;
          if (!p.name) p.name = 'Party ' + (idx + 1);
          syncPartySeatOrder(p);
        }
        return p;
      });
      if (!Array.isArray(S.matches)) S.matches = [];
      if (!S.parties.some(function (p) { return p.id === S.activePartyId; })) {
        S.activePartyId = S.parties[0].id;
      }
    }

    function activeParty() {
      ensureParties();
      for (var i = 0; i < S.parties.length; i++) {
        if (S.parties[i].id === S.activePartyId) return S.parties[i];
      }
      return S.parties[0];
    }

    function partyMatches(pid) {
      return S.matches.filter(function (m) { return m.partyId === pid; });
    }

    function syncPlayerNamesFromParty() {
      var p = activeParty();
      for (var i = 0; i < p.players.length && i < 6; i++) {
        if (p.players[i] && p.players[i].name) S.playerNames[i] = p.players[i].name;
      }
    }

    /* ---- Turn Order Sheet ---- */
    function renderTurnOrder(forceReroll) {
      var p = activeParty();
      var multi = S.parties.length > 1;
      $('fppartylabel').hidden = multi;
      $('fppartysel').hidden = !multi;
      if (multi) {
        $('fppartysel').innerHTML = S.parties.map(function (x) {
          return '<option value="' + esc(x.id) + '"' + (x.id === p.id ? ' selected' : '') + '>' + esc(x.name) + '</option>';
        }).join('');
      } else {
        $('fppartylabel').textContent = p.name;
      }
      var state = getTurnOrderState(p, partyMatches(p.id), !!forceReroll);
      App.storage.save();
      $('fpresult').textContent = state.first;
      $('fpreason').textContent = state.info.reason;
      $('fplist').innerHTML = state.order.map(function (item, idx) {
        return '<div class="fp-row' + (idx === 0 ? ' first' : '') + '">' +
          '<span class="fp-num">' + (idx + 1) + '</span>' +
          '<span class="fp-name">' + esc(item.name) + '</span>' +
          (idx === 0 ? '<span class="fp-badge">1st</span>' : '') +
          '</div>';
      }).join('');
      var emptyEl = $('fpempty');
      if (emptyEl) {
        if (state.info.isNew) {
          emptyEl.innerHTML = 'No games logged for <b>' + esc(p.name) + '</b> yet, so the first player is picked at random. Log a game in Scoreboard to automatically start with last round&#39;s lowest scorer.';
          emptyEl.hidden = false;
        } else {
          emptyEl.hidden = true;
          emptyEl.innerHTML = '';
        }
      }
    }

    function openFirstPlayer() {
      renderTurnOrder(false);
      App.sheets.openSheet('fmodal');
      $('fpgo').focus();
    }

    function closeFirstPlayer() {
      App.sheets.closeSheet('fmodal');
    }

    function randomizeSeatingOrder() {
      var p = activeParty();
      syncPartySeatOrder(p);
      var pMatches = partyMatches(p.id);
      var prevState = getTurnOrderState(p, pMatches, false);
      var prevKey = prevState.orderIds.join('\x00');
      var info = prevState.info;
      var bestSeat = p.seatOrder.slice();
      var bestFirst = prevState.firstId;

      for (var attempt = 0; attempt < 8; attempt++) {
        var candSeat = Core.shuffleArr(p.seatOrder);
        var candFirst = info.candidates.length > 1
          ? info.candidates[Math.floor(Math.random() * info.candidates.length)]
          : info.candidates[0];
        var sIdx = candSeat.indexOf(candFirst);
        if (sIdx < 0) sIdx = 0;
        var rotated = [];
        for (var i = 0; i < candSeat.length; i++) rotated.push(candSeat[(sIdx + i) % candSeat.length]);
        bestSeat = candSeat;
        bestFirst = candFirst;
        if (rotated.join('\x00') !== prevKey) break;
      }
      p.seatOrder = bestSeat;
      var matchId = info.match ? (info.match.id || String(info.match.time || '')) : '';
      p.lastTurnPick = { matchId: matchId, first: bestFirst };
      renderTurnOrder(false);
    }

    /* ---- Scoreboard Rendering ---- */
    function renderScoreSummary() {
      var el = $('scoresum');
      if (!el) return;
      var p = activeParty();
      var st = computeStandings(p, partyMatches(p.id));
      var badge = '<span class="party-badge">' + esc(p.name) + '</span> ';
      if (!st.totalGames) {
        el.innerHTML = badge + esc(p.players.length + ' players · No games logged yet');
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
      el.innerHTML = badge + esc(st.totalGames + (st.totalGames === 1 ? ' game' : ' games') + lead);
    }

    function renderPartySelect() {
      ensureParties();
      $('partysel').innerHTML = S.parties.map(function (p) {
        var n = partyMatches(p.id).length;
        return '<option value="' + esc(p.id) + '"' + (p.id === S.activePartyId ? ' selected' : '') + '>' +
          esc(p.name) + ' (' + p.players.length + 'p' + (n ? ' · ' + n + (n === 1 ? ' game' : ' games') : '') + ')</option>';
      }).join('');
    }

    function renderPartyEditor() {
      var p = activeParty();
      $('sceditor').hidden = !scEditing;
      $('partyedit').textContent = scEditing ? 'Editing' : 'Edit';
      if (!scEditing) return;
      $('partyname').value = p.name;
      $('scroster').innerHTML = p.players.map(function (pl, idx) {
        var canDel = p.players.length > 2;
        return '<div class="sc-roster-item">' +
          '<input type="text" maxlength="24" value="' + esc(pl.name) + '" data-pidx="' + idx + '" data-pid="' + esc(pl.id) + '" aria-label="Player ' + (idx + 1) + ' name">' +
          (canDel ? '<button class="s" type="button" data-premove="' + idx + '" aria-label="Remove ' + esc(pl.name) + '">×</button>' : '') +
          '</div>';
      }).join('');
      var delBtn = $('partydelete');
      delBtn.hidden = S.parties.length <= 1;
      delBtn.textContent = scDeleteArmed ? 'Tap again to delete' : 'Delete party';
    }

    function getScoreFormTieInfo() {
      var p = activeParty();
      var rows = [].slice.call($('scformrows').querySelectorAll('.sc-prow'));
      var scored = [];
      rows.forEach(function (r, idx) {
        var inp = r.querySelector('.sc-vp');
        if (!inp) return;
        var raw = inp.value.trim();
        var pl = p.players[idx];
        if (pl && raw !== '' && !isNaN(Number(raw))) {
          scored.push({ idx: idx, playerId: pl.id, name: pl.name, vp: Number(raw), row: r });
        }
      });
      return evaluateTieInfo(scored);
    }

    function renderTieBreakerUI(info) {
      var box = $('sctie');
      if (!box) return;
      info = info || getScoreFormTieInfo();
      var topIds = info.top.map(function (x) { return x.playerId; });
      var botIds = info.bottom.map(function (x) { return x.playerId; });
      Object.keys(scTieState.top).forEach(function (id) { if (topIds.indexOf(id) < 0) delete scTieState.top[id]; });
      Object.keys(scTieState.bottom).forEach(function (id) { if (botIds.indexOf(id) < 0) delete scTieState.bottom[id]; });

      if (!info.top.length && !info.bottom.length) {
        box.hidden = true;
        box.innerHTML = '';
        return;
      }

      function blockHtml(group, title, sub, players, stateMap) {
        var anyOn = players.some(function (pl) { return !!stateMap[pl.playerId]; });
        var nameCounts = Object.create(null);
        players.forEach(function (pl) { nameCounts[pl.name] = (nameCounts[pl.name] || 0) + 1; });
        var pills = '<button type="button" class="sc-tie-pill' + (!anyOn ? ' on' : '') + '" data-tiegroup="' + group + '" data-tiesame="1" aria-pressed="' + (!anyOn ? 'true' : 'false') + '">True tie (same turns)</button>';
        pills += players.map(function (pl) {
          var on = !!stateMap[pl.playerId];
          var label = nameCounts[pl.name] > 1 ? (pl.name + ' (#' + (pl.idx + 1) + ')') : pl.name;
          return '<button type="button" class="sc-tie-pill' + (on ? ' on' : '') + '" data-tiegroup="' + group + '" data-tiepid="' + esc(pl.playerId) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(label) + ' had more turns</button>';
        }).join('');
        return '<div class="sc-tie-block"><div class="sc-tie-title">' + esc(title) + '</div><div class="sc-tie-sub">' + esc(sub) + '</div><div class="sc-tie-pills">' + pills + '</div></div>';
      }

      var html = '';
      if (info.sameGroup) {
        html += blockHtml('both', 'Tie (' + info.maxVp + ' VP)', 'Was there a successful tiebreaker (fewer turns wins, more turns goes first next round) or a true tie?', info.top, scTieState.top);
      } else {
        if (info.top.length) {
          html += blockHtml('top', 'Tie for 1st (' + info.maxVp + ' VP)', 'Was there a successful tiebreaker (fewer turns wins) or a true tie?', info.top, scTieState.top);
        }
        if (info.bottom.length) {
          html += blockHtml('bottom', 'Tie for last place (' + info.minVp + ' VP)', 'Was there a tiebreaker (more turns goes first next round) or a true tie?', info.bottom, scTieState.bottom);
        }
      }
      box.innerHTML = html;
      box.hidden = false;
    }

    function autoHighlightScoreWinners() {
      var info = getScoreFormTieInfo();
      renderTieBreakerUI(info);
      var rows = [].slice.call($('scformrows').querySelectorAll('.sc-prow'));
      var p = activeParty();
      var anyVp = info.scored.length >= 2;
      var maxVp = anyVp ? info.maxVp : -Infinity;
      var topMarked = info.top.filter(function (x) { return !!scTieState.top[x.playerId]; });
      var resolveTopTie = info.top.length > 1 && topMarked.length > 0 && topMarked.length < info.top.length;

      rows.forEach(function (r, idx) {
        var inp = r.querySelector('.sc-vp');
        var raw = inp ? inp.value.trim() : '';
        var pl = p.players[idx];
        var isTop = anyVp && pl && raw !== '' && !isNaN(Number(raw)) && Number(raw) === maxVp;
        var isWin = isTop && (!resolveTopTie || !scTieState.top[pl.id]);
        r.classList.toggle('winner', isWin);
      });
    }

    function renderLogForm() {
      var p = activeParty();
      $('scform').hidden = !scLogging;
      $('scnewbtn').hidden = scLogging;
      if (!scLogging) return;
      scTieState = { top: {}, bottom: {} };
      var ctx = [];
      if (S.K.length) {
        var g = App.engine.activeGenre();
        if (S.setName) ctx.push(S.setName);
        else if (S.cur) ctx.push('Seed ' + S.cur);
        if (g && g !== 'Any (pure random)') ctx.push(g);
      }
      $('scformctx').textContent = ctx.join(' · ');
      $('scnote').value = '';
      $('sctie').hidden = true;
      $('sctie').innerHTML = '';
      $('scformrows').innerHTML = p.players.map(function (pl, idx) {
        return '<div class="sc-prow" data-scrow="' + idx + '" data-pid="' + esc(pl.id) + '">' +
          '<span class="sc-pname">' + esc(pl.name) + '</span>' +
          '<span class="sc-win-ico" aria-hidden="true">' + SVG.crown + '</span>' +
          '<input type="text" inputmode="numeric" pattern="-?[0-9]*" class="sc-vp" placeholder="VP" aria-label="' + esc(pl.name) + ' Victory Points">' +
          '</div>';
      }).join('');
    }

    function renderScoreboard() {
      var p = activeParty();
      renderPartySelect();
      renderPartyEditor();
      renderScoreSummary();
      App.storage.renderBackupUI();

      var pMatches = partyMatches(p.id).slice().sort(function (a, b) { return (b.time || 0) - (a.time || 0); });
      var st = computeStandings(p, pMatches);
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

      $('scloghead').hidden = !pMatches.length;
      if (!pMatches.length) {
        $('sclog').innerHTML = '<div class="sc-empty">' +
          '<b>No games logged for ' + esc(p.name) + ' yet.</b>' +
          '<span>Tap <strong>+ Log Game Result</strong> above after a match to track wins, running VP totals, and automatic turn order.</span>' +
          '</div>';
        return;
      }

      $('sclog').innerHTML = pMatches.map(function (m) {
        var metaParts = [];
        if (m.time) metaParts.push(Core.whenHtml(m.time));
        if (m.setName) metaParts.push(esc(m.setName));
        else if (m.seed && m.seed !== 'rulebook') metaParts.push(esc('Seed ' + m.seed));
        if (m.genre && m.genre !== 'Any (pure random)') metaParts.push(esc(m.genre));
        var sortedScores = (m.scores || []).slice().sort(function (a, b) {
          if (!!b.won !== !!a.won) return (b.won ? 1 : 0) - (a.won ? 1 : 0);
          var av = typeof a.vp === 'number' ? a.vp : -99999;
          var bv = typeof b.vp === 'number' ? b.vp : -99999;
          return bv - av;
        });
        var pills = sortedScores.map(function (sc) {
          var dispName = resolvePlayerName(p, sc.playerId, sc.name);
          var vpTxt = (typeof sc.vp === 'number' && !isNaN(sc.vp)) ? (' ' + sc.vp) : '';
          return '<span class="sc-pill' + (sc.won ? ' won' : '') + '">' + (sc.won ? SVG.crown : '') + esc(dispName) + esc(vpTxt) + '</span>';
        }).join('');
        return '<div class="sc-match">' +
          '<div class="sc-match-top"><div class="sc-match-meta">' + (metaParts.join(' · ') || 'Logged game') + '</div>' +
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
      App.sheets.openSheet('scoremodal');
      var sh = $('scoremodal').querySelector('.sheet');
      if (sh) sh.focus();
    }

    function closeScoreboard() {
      scEditing = false;
      scDeleteArmed = false;
      scLogging = false;
      App.sheets.closeSheet('scoremodal');
    }

    function createParty() {
      ensureParties();
      var numNext = S.parties.length + 1;
      var name = 'Party ' + numNext;
      while (S.parties.some(function (p) { return p.name === name; })) {
        numNext++;
        name = 'Party ' + numNext;
      }
      var pid = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      var np = {
        id: pid,
        name: name,
        players: [
          { id: Migrations.makePlayerId(pid + '_0'), name: 'Player 1' },
          { id: Migrations.makePlayerId(pid + '_1'), name: 'Player 2' }
        ]
      };
      syncPartySeatOrder(np);
      S.parties.push(np);
      S.activePartyId = np.id;
      syncPlayerNamesFromParty();
      scLogging = false;
      scEditing = true;
      scDeleteArmed = false;
      App.storage.save();
      renderScoreboard();
      renderLogForm();
      $('partyname').focus();
      $('partyname').select();
    }

    function saveLoggedGame() {
      var p = activeParty();
      var rows = [].slice.call($('scformrows').querySelectorAll('.sc-prow'));
      var scored = [];
      rows.forEach(function (r, idx) {
        var inp = r.querySelector('.sc-vp');
        var raw = inp ? inp.value.trim() : '';
        if (raw === '' || isNaN(Number(raw))) return;
        var pl = p.players[idx];
        if (!pl) return;
        scored.push({ playerId: pl.id, name: pl.name, vp: Number(raw) });
      });
      if (scored.length < 2) { App.ui.showToast('Enter VP for at least 2 players.'); return; }

      var outcome = resolveMatchOutcome(scored, scTieState);
      var entry = {
        id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
        partyId: p.id,
        time: Date.now(),
        seed: S.K.length ? S.cur : '',
        setName: S.K.length ? (S.setName || '') : '',
        genre: S.K.length ? App.engine.activeGenre() : '',
        note: ($('scnote').value || '').trim(),
        scores: outcome.scores,
        losers: outcome.losers
      };
      S.matches.unshift(entry);
      delete p.lastTurnPick;
      S.gamesSinceBackup++;
      scLogging = false;
      scTieState = { top: {}, bottom: {} };
      App.storage.save();
      renderScoreboard();
      renderLogForm();
      var winners = outcome.scores.filter(function (s) { return s.won; }).map(function (s) { return s.name; });
      App.ui.showToast('Saved! ' + winners.join(' & ') + (winners.length > 1 ? ' win!' : ' wins!'));
      App.ui.burstConfetti();
    }

    function commitPartyPlayerRename(inp) {
      var idx = +inp.getAttribute('data-pidx');
      var p = activeParty();
      if (!p || isNaN(idx) || idx < 0 || idx >= p.players.length) return;
      var nextName = (inp.value || '').trim() || ('Player ' + (idx + 1));
      inp.value = nextName;
      p.players[idx].name = nextName;
      syncPlayerNamesFromParty();
      App.storage.save();
      renderScoreboard();
      if (scLogging) renderLogForm();
    }

    function addPartyPlayer() {
      var p = activeParty();
      var inp = $('addplayerin');
      var nm = (inp.value || '').trim();
      if (!nm) return;
      if (p.players.length >= 8) { App.ui.showToast('Up to 8 players per party.'); return; }
      var newPl = { id: Migrations.makePlayerId(), name: nm };
      p.players.push(newPl);
      syncPartySeatOrder(p);
      inp.value = '';
      syncPlayerNamesFromParty();
      App.storage.save();
      renderScoreboard();
      if (scLogging) renderLogForm();
    }

    function deleteActiveParty() {
      if (S.parties.length <= 1) return;
      if (!scDeleteArmed) {
        scDeleteArmed = true;
        renderPartyEditor();
        return;
      }
      var p = activeParty();
      var delIdx = S.parties.indexOf(p);
      var delName = p.name;
      var removedMatches = S.matches.filter(function (m) { return m.partyId === p.id; });

      S.undoPack = null;
      S.lastDeletedMatch = null;
      S.lastDeletedParty = {
        party: Core.cloneSnap(p),
        idx: delIdx >= 0 ? delIdx : 0,
        matches: Core.cloneSnap(removedMatches),
        prevActiveId: p.id
      };

      S.parties = S.parties.filter(function (x) { return x.id !== p.id; });
      S.matches = S.matches.filter(function (m) { return m.partyId !== p.id; });
      S.activePartyId = S.parties[0].id;
      syncPlayerNamesFromParty();
      scEditing = false;
      scDeleteArmed = false;
      scLogging = false;
      App.storage.save();
      renderScoreboard();
      renderLogForm();
      App.ui.showUndo('Deleted ' + delName + '.');
    }

    function bindScoreboardEvents() {
      $('firstbtn').addEventListener('click', openFirstPlayer);
      $('fpgo').addEventListener('click', randomizeSeatingOrder);
      $('fppartysel').addEventListener('change', function () {
        S.activePartyId = $('fppartysel').value;
        syncPlayerNamesFromParty();
        renderScoreSummary();
        renderTurnOrder(false);
      });

      $('scorebar').addEventListener('click', function () { openScoreboard(false); });
      $('partysel').addEventListener('change', function () {
        S.activePartyId = $('partysel').value;
        syncPlayerNamesFromParty();
        scDeleteArmed = false;
        scLogging = false;
        App.storage.save();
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
        App.storage.save();
        renderPartySelect();
        renderScoreSummary();
      });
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
        var removed = p.players.splice(+rm.getAttribute('data-premove'), 1)[0];
        // Stamp the removed player's latest display name onto historical match snapshots
        if (removed && removed.id) {
          S.matches.forEach(function (m) {
            if (m.partyId !== p.id || !Array.isArray(m.scores)) return;
            m.scores.forEach(function (sc) {
              if (sc.playerId === removed.id) sc.name = removed.name;
            });
          });
        }
        syncPartySeatOrder(p);
        delete p.lastTurnPick;
        syncPlayerNamesFromParty();
        App.storage.save();
        renderScoreboard();
        if (scLogging) renderLogForm();
      });
      $('addplayerbtn').addEventListener('click', addPartyPlayer);
      $('addplayerin').addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); addPartyPlayer(); }
      });
      $('partydelete').addEventListener('click', deleteActiveParty);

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
      $('sctie').addEventListener('click', function (e) {
        var pill = e.target.closest ? e.target.closest('.sc-tie-pill') : null;
        if (!pill) return;
        var group = pill.getAttribute('data-tiegroup');
        var isSame = pill.getAttribute('data-tiesame') === '1';
        var pid = pill.getAttribute('data-tiepid') || '';
        if (group === 'both') {
          if (isSame) { scTieState.top = {}; scTieState.bottom = {}; }
          else if (scTieState.top[pid]) { delete scTieState.top[pid]; delete scTieState.bottom[pid]; }
          else { scTieState.top[pid] = 1; scTieState.bottom[pid] = 1; }
        } else if (group === 'top') {
          if (isSame) scTieState.top = {};
          else if (scTieState.top[pid]) delete scTieState.top[pid];
          else scTieState.top[pid] = 1;
        } else if (group === 'bottom') {
          if (isSame) scTieState.bottom = {};
          else if (scTieState.bottom[pid]) delete scTieState.bottom[pid];
          else scTieState.bottom[pid] = 1;
        }
        autoHighlightScoreWinners();
      });
      $('sclog').addEventListener('click', function (e) {
        var del = e.target.closest ? e.target.closest('[data-delmatch]') : null;
        if (!del) return;
        var id = del.getAttribute('data-delmatch');
        var idx = -1;
        for (var i = 0; i < S.matches.length; i++) if (S.matches[i].id === id) { idx = i; break; }
        if (idx < 0) return;
        S.undoPack = null;
        S.lastDeletedParty = null;
        var removed = S.matches.splice(idx, 1)[0];
        S.lastDeletedMatch = { idx: idx, match: removed };
        S.parties.forEach(function (pt) { if (removed && pt.id === removed.partyId) delete pt.lastTurnPick; });
        App.storage.save();
        renderScoreboard();
        App.ui.showUndo('Removed logged game.');
      });
    }

    App.scoreboard = Object.assign({}, PureScoreboard, {
      ensureParties: ensureParties,
      activeParty: activeParty,
      partyMatches: partyMatches,
      syncPlayerNamesFromParty: syncPlayerNamesFromParty,
      renderTurnOrder: renderTurnOrder,
      openFirstPlayer: openFirstPlayer,
      closeFirstPlayer: closeFirstPlayer,
      randomizeSeatingOrder: randomizeSeatingOrder,
      renderScoreSummary: renderScoreSummary,
      renderScoreboard: renderScoreboard,
      renderLogForm: renderLogForm,
      openScoreboard: openScoreboard,
      closeScoreboard: closeScoreboard,
      bindScoreboardEvents: bindScoreboardEvents
    });
  } else {
    App.scoreboard = PureScoreboard;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PureScoreboard;
  }
})(typeof window !== 'undefined' ? window : globalThis);
