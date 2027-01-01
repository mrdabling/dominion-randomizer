(function (root) {
  'use strict';

  var App = (root.DomApp = root.DomApp || {});
  var Core = App.core;
  var Migrations = App.migrations;
  var S = App.state;
  var $ = Core.$;

  var SAVE_DEBOUNCE_MS = 250;
  var idbConn = null;
  var idbQueue = null;
  var saveTimer = 0;
  var saveDirty = false;

  /* ---- Persistent IndexedDB Mirror (single reusable connection) ---- */
  function openIdb(cb) {
    if (typeof window === 'undefined' || !window.indexedDB) { cb(null); return; }
    if (idbConn) { cb(idbConn); return; }
    if (idbQueue) { idbQueue.push(cb); return; }
    idbQueue = [cb];

    function flushQueue(db) {
      var q = idbQueue;
      idbQueue = null;
      if (!q) return;
      for (var i = 0; i < q.length; i++) {
        try { q[i](db); } catch (e) {}
      }
    }

    try {
      var req = indexedDB.open('dominion-randomizer-db', 1);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      };
      req.onsuccess = function () {
        var db = req.result;
        idbConn = db;
        S.idbReady = true;
        db.onclose = function () {
          if (idbConn === db) idbConn = null;
        };
        db.onversionchange = function () {
          if (idbConn === db) idbConn = null;
          try { db.close(); } catch (e) {}
        };
        flushQueue(db);
      };
      req.onerror = function () { flushQueue(null); };
      req.onblocked = function () { flushQueue(null); };
    } catch (e) {
      flushQueue(null);
    }
  }

  function idbWrite(raw, retried) {
    openIdb(function (db) {
      if (!db) return;
      try {
        var tx = db.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(raw, 'domrand2');
      } catch (e) {
        if (!retried) {
          idbConn = null;
          idbWrite(raw, true);
        }
      }
    });
  }

  function idbRead(cb, retried) {
    openIdb(function (db) {
      if (!db) { cb(null); return; }
      try {
        var tx = db.transaction('kv', 'readonly');
        var req = tx.objectStore('kv').get('domrand2');
        req.onsuccess = function () { cb(req.result || null); };
        req.onerror = function () { cb(null); };
      } catch (e) {
        if (!retried) {
          idbConn = null;
          idbRead(cb, true);
        } else {
          cb(null);
        }
      }
    });
  }

  function requestPersistentStorage() {
    if (!navigator.storage || !navigator.storage.persist) {
      S.storagePersisted = false;
      renderBackupUI();
      return;
    }
    navigator.storage.persisted().then(function (already) {
      if (already) { S.storagePersisted = true; renderBackupUI(); return; }
      return navigator.storage.persist().then(function (granted) {
        S.storagePersisted = !!granted;
        renderBackupUI();
      });
    }).catch(function () {
      S.storagePersisted = false;
      renderBackupUI();
    });
  }

  /* ---- Backup Status & Nudge UI ---- */
  function renderBackupUI() {
    var sum = $('backupsum'), info = $('backupinfo'), dot = $('backupdot'), scTxt = $('scbackuptxt');
    var scBar = document.querySelector('.sc-backup-bar');
    var scBtn = $('scbackupbtn');
    if (!sum || !info) return;

    var daysSince = S.lastBackupAt ? (Date.now() - S.lastBackupAt) / (24 * 60 * 60 * 1000) : 0;
    var lastRel = S.lastBackupAt ? Core.when(S.lastBackupAt) : 'never';
    var lastStr = S.lastBackupAt ? ('Last backup: ' + lastRel) : 'Last backup: never';
    var needBackup = S.gamesSinceBackup >= 3 || (!S.lastBackupAt && S.matches.length >= 3) || (!!S.lastBackupAt && S.matches.length > 0 && daysSince >= 30);

    if (dot) dot.classList.toggle('warn', needBackup);
    if (scBar) scBar.classList.toggle('nudge', needBackup);
    if (scBtn) scBtn.textContent = needBackup ? 'Export' : 'Backup';

    if (needBackup) {
      if (!S.lastBackupAt) {
        sum.textContent = 'Last backup: never (' + S.matches.length + (S.matches.length === 1 ? ' game' : ' games') + ') — Export';
      } else if (S.gamesSinceBackup > 0) {
        sum.textContent = S.gamesSinceBackup + (S.gamesSinceBackup === 1 ? ' game' : ' games') + ' since backup (' + lastRel + ') — Export';
      } else {
        sum.textContent = 'Last backup: ' + lastRel + ' — Export recommended';
      }
    } else if (S.gamesSinceBackup > 0) {
      sum.textContent = (S.storagePersisted ? 'Protected on device' : 'Saved on device') + ' · ' +
        S.gamesSinceBackup + (S.gamesSinceBackup === 1 ? ' new game since backup' : ' new games since backup');
    } else if (S.lastBackupAt) {
      sum.textContent = 'Backed up ' + lastRel;
    } else {
      sum.textContent = S.storagePersisted ? 'Protected on device (persistent storage)' : 'Protected on device + IndexedDB mirror';
    }

    var dur = S.storagePersisted === true
      ? 'Persistent storage granted + IndexedDB mirror active.'
      : 'Auto-saving to localStorage + IndexedDB mirror.';
    info.textContent = dur + ' ' + lastStr + (S.gamesSinceBackup > 0 ? (' (' + S.gamesSinceBackup + ' unsaved in file)') : '') + '.';
    if (S.lastBackupAt) info.title = 'Last backup: ' + Core.whenFull(S.lastBackupAt);
    else info.removeAttribute('title');

    if (scTxt) {
      if (needBackup) {
        scTxt.textContent = !S.lastBackupAt
          ? ('Last backup: never (' + S.matches.length + (S.matches.length === 1 ? ' game' : ' games') + ') — Export')
          : ('Last backup: ' + lastRel + (S.gamesSinceBackup > 0 ? (' · ' + S.gamesSinceBackup + ' unsaved') : '') + ' — Export');
      } else if (S.gamesSinceBackup > 0) {
        scTxt.textContent = S.gamesSinceBackup + (S.gamesSinceBackup === 1 ? ' game' : ' games') + ' since last iCloud/Files backup';
      } else if (S.lastBackupAt) {
        scTxt.textContent = 'Backed up ' + lastRel;
      } else {
        scTxt.textContent = 'Save a backup to iCloud Drive / Files';
      }
    }
  }

  /* ---- Payload Building, Debounced Save & Immediate Flush ---- */
  function buildPayload() {
    var st = App.engine.settings();
    App.scoreboard.ensureParties();
    return {
      schemaVersion: Migrations.BACKUP_VERSION,
      banned: S.banned,
      H: S.H,
      S: S.S,
      activeHist: S.activeHist,
      sets: st.sets,
      jpcount: $('jpcount').value,
      rcount: $('rcount').value,
      jpnote: $('jpnote').textContent,
      genre: st.genre,
      size: st.size,
      lcount: st.lcount,
      plat: st.plat,
      shel: st.shel,
      players: st.players,
      evenmix: st.evenmix,
      noattack: st.noattack,
      cheap: st.cheap,
      norecent: st.norecent,
      ksort: S.kSort,
      theme: S.themePref,
      playerNames: S.playerNames,
      parties: S.parties,
      activePartyId: S.activePartyId,
      matches: S.matches,
      lastBackupAt: S.lastBackupAt,
      gamesSinceBackup: S.gamesSinceBackup,
      kingdom: S.K.length ? App.engine.snapshot() : null
    };
  }

  function flushSave() {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = 0;
    }
    saveDirty = false;
    try {
      var raw = JSON.stringify(buildPayload());
      localStorage.setItem('domrand2', raw);
      idbWrite(raw);
      return true;
    } catch (e) {
      if ($('err')) $('err').textContent = 'Could not save in this browser.';
      return false;
    }
  }

  function save() {
    saveDirty = true;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSave, SAVE_DEBOUNCE_MS);
    return true;
  }

  function saveNow() {
    return flushSave();
  }

  function flushIfDirty() {
    if (saveDirty) flushSave();
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') flushIfDirty();
    });
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', flushIfDirty);
    window.addEventListener('beforeunload', flushIfDirty);
  }

  /* ---- Export & Import ---- */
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

  function exportBackup() {
    var d = new Date();
    var stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var filename = 'dominion-backup-' + stamp + '.json';
    var bundle = JSON.stringify({
      app: 'dominion-randomizer',
      version: Migrations.BACKUP_VERSION,
      exportedAt: Date.now(),
      data: buildPayload()
    }, null, 2);

    function markDone(msg) {
      S.lastBackupAt = Date.now();
      S.gamesSinceBackup = 0;
      flushSave();
      renderBackupUI();
      App.ui.showToast(msg || 'Backup saved.');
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

  function importBackupFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        App.scoreboard.ensureParties();
        var merged = Migrations.mergeBackupData({
          schemaVersion: Migrations.BACKUP_VERSION,
          parties: S.parties,
          matches: S.matches,
          activePartyId: S.activePartyId,
          S: S.S,
          H: S.H,
          banned: S.banned
        }, parsed);

        S.parties = merged.parties;
        S.matches = merged.matches;
        S.activePartyId = merged.activePartyId;
        S.S = merged.S;
        S.banned = merged.banned;
        S.bannedVer++;
        if (App.engine.invalidatePool) App.engine.invalidatePool();

        syncSaveSeq();
        App.scoreboard.ensureParties();
        App.scoreboard.syncPlayerNamesFromParty();
        S.lastBackupAt = Math.max(S.lastBackupAt || 0, merged.exportedAt || Date.now());
        S.gamesSinceBackup = 0;
        flushSave();

        App.ui.showH();
        App.ui.showS();
        App.ui.showBans();
        App.scoreboard.renderScoreboard();
        renderBackupUI();

        var bits = [];
        if (merged.addedParties) bits.push(merged.addedParties + (merged.addedParties === 1 ? ' party' : ' parties'));
        if (merged.addedMatches) bits.push(merged.addedMatches + (merged.addedMatches === 1 ? ' game' : ' games'));
        if (merged.addedSaved) bits.push(merged.addedSaved + ' saved');
        var msg = bits.length ? ('Imported ' + bits.join(', ') + '.') : 'Backup checked — everything already up to date.';
        if (merged.futureVersion) msg += ' (Created by a newer app version.)';
        App.ui.showToast(msg);
      } catch (e) {
        App.ui.showToast('Could not read that backup file.');
      }
    };
    reader.readAsText(file);
  }

  function syncSaveSeq() {
    var maxSeq = 0;
    S.S.forEach(function (h) {
      var m = String(h.name || '').match(/^Saved (\d+)$/);
      if (m) maxSeq = Math.max(maxSeq, parseInt(m[1], 10));
    });
    S.saveSeq = maxSeq + 1;
  }

  function applyLoadedData(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var migrated = Migrations.migratePayload(raw);
    var d = migrated.data;
    var DD = App.data;
    var G = App.engine.G;

    S.banned = d.banned || {};
    S.bannedVer++;
    if (App.engine.invalidatePool) App.engine.invalidatePool();
    S.H = d.H || [];
    S.S = d.S || [];
    S.activeHist = d.activeHist || null;
    syncSaveSeq();

    var maxSets = Object.keys(DD.D).length;
    if (d.sets) [].forEach.call(document.querySelectorAll('.sc'), function (c) { c.checked = d.sets.indexOf(c.value) >= 0; });
    if (d.jpcount) $('jpcount').value = String(Math.max(1, Math.min(maxSets, parseInt(d.jpcount, 10) || 1)));
    if (d.rcount) $('rcount').value = String(Math.max(1, Math.min(maxSets, parseInt(d.rcount, 10) || 1)));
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
    if (d.ksort === 'set' || d.ksort === 'cost') S.kSort = d.ksort;
    if (d.theme === 'auto' || d.theme === 'light' || d.theme === 'dark') S.themePref = d.theme;
    if (Array.isArray(d.playerNames) && d.playerNames.length >= 2) S.playerNames = d.playerNames;
    if (Array.isArray(d.parties)) S.parties = d.parties;
    if (d.activePartyId) S.activePartyId = d.activePartyId;
    if (Array.isArray(d.matches)) S.matches = d.matches;
    if (d.lastBackupAt) S.lastBackupAt = Number(d.lastBackupAt) || 0;
    if (d.gamesSinceBackup) S.gamesSinceBackup = Number(d.gamesSinceBackup) || 0;

    App.scoreboard.ensureParties();
    App.scoreboard.syncPlayerNamesFromParty();
    App.ui.showH();
    App.ui.showS();
    App.scoreboard.renderScoreSummary();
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

  App.storage = {
    openIdb: openIdb,
    idbWrite: idbWrite,
    idbRead: idbRead,
    requestPersistentStorage: requestPersistentStorage,
    renderBackupUI: renderBackupUI,
    buildPayload: buildPayload,
    save: save,
    saveNow: saveNow,
    flushSave: flushSave,
    exportBackup: exportBackup,
    importBackupFile: importBackupFile,
    applyLoadedData: applyLoadedData,
    load: load
  };
})(typeof window !== 'undefined' ? window : globalThis);
