(function (root) {
  'use strict';

  var App = (root.DomApp = root.DomApp || {});
  var Core = App.core || (typeof require === 'function' ? require('./core.js') : null);

  var BACKUP_VERSION = 2;

  function makePlayerId(seedHint) {
    if (seedHint) return 'pl_' + seedHint;
    return 'pl_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  function sanitizeName(name, fallback) {
    var s = String(name == null ? '' : name).trim();
    return s || fallback || 'Player';
  }

  function normalizePartyV2(rawParty, idx) {
    var pid = (rawParty && rawParty.id) ? String(rawParty.id) : ('p' + Date.now().toString(36) + idx);
    var pname = sanitizeName(rawParty && rawParty.name, 'Party ' + (idx + 1));
    var rawPlayers = (rawParty && Array.isArray(rawParty.players) && rawParty.players.length)
      ? rawParty.players
      : ['Player 1', 'Player 2'];

    var players = [];
    var seenIds = Object.create(null);
    var nameToId = Object.create(null);
    var lowerToId = Object.create(null);

    rawPlayers.forEach(function (entry, pIdx) {
      var id = '';
      var name = '';
      if (entry && typeof entry === 'object') {
        name = sanitizeName(entry.name, 'Player ' + (pIdx + 1));
        id = entry.id ? String(entry.id) : ('pl_' + pid + '_' + pIdx);
      } else {
        name = sanitizeName(entry, 'Player ' + (pIdx + 1));
        id = 'pl_' + pid + '_' + pIdx;
      }
      while (seenIds[id]) id += '_' + pIdx;
      seenIds[id] = true;
      players.push({ id: id, name: name });
      if (!nameToId[name]) nameToId[name] = id;
      var low = name.toLowerCase();
      if (!lowerToId[low]) lowerToId[low] = id;
    });

    while (players.length < 2) {
      var n = players.length + 1;
      var fillId = 'pl_' + pid + '_' + (n - 1);
      while (seenIds[fillId]) fillId += '_x';
      seenIds[fillId] = true;
      players.push({ id: fillId, name: 'Player ' + n });
      if (!nameToId['Player ' + n]) nameToId['Player ' + n] = fillId;
      if (!lowerToId['player ' + n]) lowerToId['player ' + n] = fillId;
    }

    function mapToPlayerId(val) {
      if (val == null) return '';
      var s = String(val).trim();
      if (!s) return '';
      if (seenIds[s]) return s;
      if (nameToId[s]) return nameToId[s];
      var low = s.toLowerCase();
      if (lowerToId[low]) return lowerToId[low];
      return '';
    }

    var seatOrder = [];
    var seenSeat = Object.create(null);
    if (rawParty && Array.isArray(rawParty.seatOrder)) {
      rawParty.seatOrder.forEach(function (item) {
        var mapped = mapToPlayerId(item);
        if (mapped && !seenSeat[mapped]) {
          seenSeat[mapped] = true;
          seatOrder.push(mapped);
        }
      });
    }
    players.forEach(function (pl) {
      if (!seenSeat[pl.id]) {
        seenSeat[pl.id] = true;
        seatOrder.push(pl.id);
      }
    });

    var out = {
      id: pid,
      name: pname,
      players: players,
      seatOrder: seatOrder
    };

    if (rawParty && rawParty.lastTurnPick && typeof rawParty.lastTurnPick === 'object') {
      var firstId = mapToPlayerId(rawParty.lastTurnPick.first);
      if (firstId) {
        out.lastTurnPick = {
          matchId: String(rawParty.lastTurnPick.matchId || ''),
          first: firstId
        };
      }
    }

    return { party: out, mapToPlayerId: mapToPlayerId, seenIds: seenIds };
  }

  function legacyPlayerId(partyId, name) {
    return 'legacy_' + String(partyId || 'p') + '_' + String(name || 'player').trim().toLowerCase();
  }

  function migrateMatchV2(rawMatch, partyInfoById) {
    if (!rawMatch || typeof rawMatch !== 'object') return null;
    var pInfo = partyInfoById[rawMatch.partyId] || null;
    var idByScoreName = Object.create(null);

    function resolveId(candidateId, name) {
      if (candidateId && typeof candidateId === 'string') {
        if (!pInfo || pInfo.seenIds[candidateId] || candidateId.indexOf('legacy_') === 0 || candidateId.indexOf('pl_') === 0) {
          return candidateId;
        }
      }
      if (pInfo && name) {
        var found = pInfo.mapToPlayerId(name);
        if (found) return found;
      }
      return legacyPlayerId(rawMatch.partyId, name);
    }

    var scores = (Array.isArray(rawMatch.scores) ? rawMatch.scores : []).map(function (sc) {
      if (!sc || typeof sc !== 'object') return null;
      var nm = sanitizeName(sc.name, 'Player');
      var pid = resolveId(sc.playerId, nm);
      if (!idByScoreName[nm]) idByScoreName[nm] = pid;
      var entry = {
        playerId: pid,
        name: nm,
        vp: (typeof sc.vp === 'number' && !isNaN(sc.vp)) ? sc.vp : sc.vp,
        won: !!sc.won
      };
      if (sc.moreTurns) entry.moreTurns = true;
      return entry;
    }).filter(Boolean);

    var losers = null;
    if (Array.isArray(rawMatch.losers)) {
      losers = rawMatch.losers.map(function (entry) {
        var s = String(entry || '').trim();
        if (!s) return '';
        if (pInfo && pInfo.seenIds[s]) return s;
        if (s.indexOf('pl_') === 0 || s.indexOf('legacy_') === 0) return s;
        if (idByScoreName[s]) return idByScoreName[s];
        if (pInfo) {
          var mapped = pInfo.mapToPlayerId(s);
          if (mapped) return mapped;
        }
        return legacyPlayerId(rawMatch.partyId, s);
      }).filter(Boolean);
    }

    var out = Object.assign({}, rawMatch, { scores: scores });
    if (losers) out.losers = losers;
    return out;
  }

  function migrateHistoryAndSaved(d) {
    var canon = Core ? Core.canon : function (n) { return n === 'Harem' ? 'Farm' : n; };
    var newId = Core ? Core.newId : function () { return 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
    var histKey = Core ? Core.histKey : function (h) { return String(h.s || '') + '\0' + String(h.t || ''); };

    var nb = {};
    if (d.banned && typeof d.banned === 'object') {
      Object.keys(d.banned).forEach(function (n) { nb[canon(n)] = 1; });
    }
    d.banned = nb;

    var seen = Object.create(null);
    d.H = (Array.isArray(d.H) ? d.H : []).map(function (h) {
      if (!h || typeof h !== 'object') return null;
      var t = String(h.t || '').replace(/\bHarem\b/g, 'Farm');
      var out = { s: h.s, t: t, id: h.id || newId('h') };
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
      if (!h) return false;
      var k = histKey(h);
      if (seen[k]) return false;
      seen[k] = 1;
      return true;
    });

    d.S = (Array.isArray(d.S) ? d.S : []).map(function (h) {
      if (!h || typeof h !== 'object') return null;
      return { id: h.id || newId('s'), name: h.name || 'Saved kingdom', s: h.s, t: String(h.t || ''), snap: h.snap, time: h.time };
    }).filter(function (h) { return h && h.snap && h.snap.K; });
  }

  /**
   * Migrates either a full backup bundle ({ app, version, exportedAt, data })
   * or a raw localStorage payload to schema version 2 (stable player IDs).
   */
  function migratePayload(input) {
    if (!input || typeof input !== 'object') {
      throw new Error('Invalid payload');
    }
    var isBundle = !!(input.data && typeof input.data === 'object');
    var rawVersion = isBundle
      ? (typeof input.version === 'number' ? input.version : (typeof input.data.schemaVersion === 'number' ? input.data.schemaVersion : 1))
      : (typeof input.schemaVersion === 'number' ? input.schemaVersion : 1);
    var exportedAt = isBundle && input.exportedAt ? Number(input.exportedAt) : 0;
    var src = isBundle ? input.data : input;
    var d = Core ? Core.cloneSnap(src) : JSON.parse(JSON.stringify(src));

    migrateHistoryAndSaved(d);

    var partyInfoById = Object.create(null);
    if (Array.isArray(d.parties)) {
      d.parties = d.parties.map(function (rawP, idx) {
        var norm = normalizePartyV2(rawP, idx);
        partyInfoById[norm.party.id] = norm;
        return norm.party;
      });
    } else {
      d.parties = [];
    }

    if (Array.isArray(d.matches)) {
      d.matches = d.matches.map(function (m) {
        return migrateMatchV2(m, partyInfoById);
      }).filter(Boolean);
    } else {
      d.matches = [];
    }

    d.schemaVersion = BACKUP_VERSION;

    return {
      version: BACKUP_VERSION,
      migratedFrom: rawVersion,
      futureVersion: rawVersion > BACKUP_VERSION,
      exportedAt: exportedAt,
      data: d
    };
  }

  /**
   * Pure merge of an imported backup into current state.
   * Remaps player IDs cleanly across v1/v2 imports and carries over lastTurnPick.
   */
  function mergeBackupData(current, importedRaw) {
    var curMigrated = migratePayload(current).data;
    var impResult = migratePayload(importedRaw);
    var imp = impResult.data;

    var parties = curMigrated.parties.slice();
    var matches = curMigrated.matches.slice();
    var S = curMigrated.S.slice();
    var banned = Object.assign({}, curMigrated.banned);
    var activePartyId = curMigrated.activePartyId || (parties[0] ? parties[0].id : '');

    var addedParties = 0, addedMatches = 0, addedSaved = 0;
    var partyIdMap = Object.create(null);
    var playerIdMapsByParty = Object.create(null);
    var importedLastPicks = Object.create(null);

    if (Array.isArray(imp.parties) && imp.parties.length) {
      imp.parties.forEach(function (ip) {
        if (!ip || !ip.name) return;
        var hit = null;
        for (var i = 0; i < parties.length; i++) {
          if (parties[i].id === ip.id || parties[i].name.toLowerCase() === String(ip.name).toLowerCase()) {
            hit = parties[i];
            break;
          }
        }
        var pMap = Object.create(null);
        if (hit) {
          partyIdMap[ip.id] = hit.id;
          (ip.players || []).forEach(function (ipl) {
            if (!ipl || !ipl.name) return;
            var existing = null;
            for (var j = 0; j < hit.players.length; j++) {
              if (hit.players[j].id === ipl.id) { existing = hit.players[j]; break; }
            }
            if (!existing) {
              var low = ipl.name.toLowerCase();
              for (var k = 0; k < hit.players.length; k++) {
                if (hit.players[k].name.toLowerCase() === low) { existing = hit.players[k]; break; }
              }
            }
            if (existing) {
              pMap[ipl.id] = existing.id;
            } else if (hit.players.length < 8) {
              var newPlId = ipl.id;
              while (hit.players.some(function (x) { return x.id === newPlId; })) {
                newPlId = makePlayerId();
              }
              hit.players.push({ id: newPlId, name: ipl.name });
              if (!Array.isArray(hit.seatOrder)) hit.seatOrder = [];
              if (hit.seatOrder.indexOf(newPlId) < 0) hit.seatOrder.push(newPlId);
              pMap[ipl.id] = newPlId;
            }
          });
          playerIdMapsByParty[ip.id] = pMap;
          if (ip.lastTurnPick && ip.lastTurnPick.first) {
            var mappedFirst = pMap[ip.lastTurnPick.first] || ip.lastTurnPick.first;
            if (hit.players.some(function (pl) { return pl.id === mappedFirst; })) {
              importedLastPicks[hit.id] = {
                matchId: String(ip.lastTurnPick.matchId || ''),
                first: mappedFirst
              };
            }
          }
        } else {
          var np = Core ? Core.cloneSnap(ip) : JSON.parse(JSON.stringify(ip));
          if (!np.id) np.id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
          (np.players || []).forEach(function (pl) { pMap[pl.id] = pl.id; });
          parties.push(np);
          partyIdMap[ip.id] = np.id;
          playerIdMapsByParty[ip.id] = pMap;
          addedParties++;
        }
      });

      if (Array.isArray(imp.matches)) {
        var seenM = Object.create(null);
        matches.forEach(function (m) { if (m && m.id) seenM[m.id] = 1; });
        imp.matches.forEach(function (m) {
          if (!m || !m.scores || !m.scores.length) return;
          var mid = m.id || ('m' + (m.time || Date.now()) + '_' + Math.random().toString(36).slice(2, 5));
          if (seenM[mid]) return;
          seenM[mid] = 1;
          var mappedPid = partyIdMap[m.partyId] || activePartyId || (parties[0] ? parties[0].id : '');
          var pMap = playerIdMapsByParty[m.partyId] || Object.create(null);
          var remappedScores = m.scores.map(function (sc) {
            var copy = Object.assign({}, sc);
            if (copy.playerId && pMap[copy.playerId]) copy.playerId = pMap[copy.playerId];
            return copy;
          });
          var copyM = Object.assign({}, m, { id: mid, partyId: mappedPid, scores: remappedScores });
          if (Array.isArray(m.losers)) {
            copyM.losers = m.losers.map(function (lid) { return pMap[lid] || lid; });
          }
          matches.push(copyM);
          addedMatches++;
        });
        matches.sort(function (a, b) { return (b.time || 0) - (a.time || 0); });
      }

      // Apply imported lastTurnPick on merged parties if they had no pick or if the imported pick matches the latest round
      parties.forEach(function (pt) {
        var cand = importedLastPicks[pt.id];
        if (!cand) return;
        var pMatches = matches.filter(function (m) { return m.partyId === pt.id; });
        var latestId = pMatches.length ? (pMatches[0].id || String(pMatches[0].time || '')) : '';
        if (!pt.lastTurnPick || (cand.matchId === latestId && pt.lastTurnPick.matchId !== latestId)) {
          pt.lastTurnPick = cand;
        }
      });

      if (imp.activePartyId && partyIdMap[imp.activePartyId] && matches.length === addedMatches) {
        activePartyId = partyIdMap[imp.activePartyId];
      }
    }

    if (Array.isArray(imp.S)) {
      var seenS = Object.create(null);
      S.forEach(function (x) { if (x && x.id) seenS[x.id] = 1; });
      imp.S.forEach(function (x) {
        if (!x || !x.snap || !x.snap.K) return;
        var sid = x.id || (Core ? Core.newId('s') : ('s' + Date.now().toString(36)));
        if (seenS[sid]) return;
        seenS[sid] = 1;
        S.push(Object.assign({}, x, { id: sid }));
        addedSaved++;
      });
    }

    if (imp.banned && typeof imp.banned === 'object') {
      var canon = Core ? Core.canon : function (n) { return n === 'Harem' ? 'Farm' : n; };
      Object.keys(imp.banned).forEach(function (n) { banned[canon(n)] = 1; });
    }

    return {
      parties: parties,
      matches: matches,
      activePartyId: activePartyId || (parties[0] ? parties[0].id : ''),
      S: S,
      banned: banned,
      addedParties: addedParties,
      addedMatches: addedMatches,
      addedSaved: addedSaved,
      exportedAt: impResult.exportedAt,
      futureVersion: impResult.futureVersion
    };
  }

  var Migrations = {
    BACKUP_VERSION: BACKUP_VERSION,
    makePlayerId: makePlayerId,
    normalizePartyV2: normalizePartyV2,
    migratePayload: migratePayload,
    mergeBackupData: mergeBackupData
  };

  App.migrations = Migrations;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Migrations;
  }
})(typeof window !== 'undefined' ? window : globalThis);
