'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const Core = require('../js/core.js');
const Migrations = require('../js/migrations.js');
const { createEngineCore } = require('../js/engine.js');
const Scoreboard = require('../js/scoreboard.js');

// Load real DOM_DATA from data.js into a sandbox
function loadDomData() {
  const code = fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8');
  const ctx = { window: {} };
  vm.runInNewContext(code, ctx);
  return ctx.window.DOM_DATA;
}

const DD = loadDomData();
const Engine = createEngineCore(DD, Core);
const Indexes = Core.buildIndexes(DD);

/* ---- Core Helpers ---- */
test('esc() escapes all five HTML-sensitive characters', () => {
  assert.equal(Core.esc(`<a href="x" title='y'>a & b</a>`), '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;a &amp; b&lt;/a&gt;');
  assert.equal(Core.esc(null), '');
  assert.equal(Core.esc(undefined), '');
  assert.equal(Core.esc("O'Malley's Party"), 'O&#39;Malley&#39;s Party');
});

test('when() formats relative timestamps cleanly and falls back to short dates', () => {
  const base = new Date(2026, 11, 20, 15, 0, 0).getTime(); // Dec 20, 2026 3:00 PM
  assert.equal(Core.when(base - 15 * 1000, base), 'Just now');
  assert.equal(Core.when(base - 12 * 60 * 1000, base), '12m ago');
  assert.equal(Core.when(base - 5 * 60 * 60 * 1000, base), '5h ago');
  assert.equal(Core.when(new Date(2026, 11, 19, 10, 0, 0).getTime(), base), 'Yesterday');
  assert.equal(Core.when(new Date(2026, 11, 16, 12, 0, 0).getTime(), base), '4 days ago');

  const olderSameYear = Core.when(new Date(2026, 10, 1, 12, 0, 0).getTime(), base);
  assert.match(olderSameYear, /Nov\s+1/);
  assert.doesNotMatch(olderSameYear, /2026/);

  const prevYear = Core.when(new Date(2025, 10, 1, 12, 0, 0).getTime(), base);
  assert.match(prevYear, /2025/);
});

test('O(1) card and landscape lookup maps cover all DOM_DATA entries', () => {
  assert.equal(Object.keys(Indexes.cardByName).length, DD.cards.length);
  assert.equal(Object.keys(Indexes.landByName).length, DD.lands.length);
  assert.equal(Indexes.cardByName['Village'].set, 'Base');
  assert.equal(Indexes.cardByName[Core.canon('Harem')].name, 'Farm');
});

/* ---- Engine Core (issues, pool, attacks) ---- */
test('checkIssues() validates minSetsReq, cheap, and noattack without soft genre warnings', () => {
  const village = Indexes.cardByName['Village']; // $3 Base
  const chapel = Indexes.cardByName['Chapel'];   // $2 Base
  const market = Indexes.cardByName['Market'];   // $5 Base
  const witch = Indexes.cardByName['Witch'];     // $5 Base Attack
  const smithy = Indexes.cardByName['Smithy'];   // $4 Base
  const wharf = Indexes.cardByName['Wharf'];     // $5 Seaside

  assert.deepEqual(Engine.checkIssues([village, chapel, market], { cheap: true, noattack: true, minSetsReq: 1 }), []);

  const cheapWarn = Engine.checkIssues([market, smithy, wharf], { cheap: true });
  assert.equal(cheapWarn.length, 1);
  assert.match(cheapWarn[0], /Need 2\+ cheap cards/);

  const atkWarn = Engine.checkIssues([village, chapel, witch], { noattack: true });
  assert.equal(atkWarn.length, 1);
  assert.match(atkWarn[0], /No Attacks/);

  const setsWarn = Engine.checkIssues([village, chapel, market], { minSetsReq: 2 });
  assert.equal(setsWarn.length, 1);
  assert.match(setsWarn[0], /uses 1 expansion out of 2/);
});

test('filterPool() respects selected expansions, bans, and No Attacks including Attack split piles', () => {
  const fullBase = Engine.filterPool(DD.cards, ['Base'], {}, false);
  const noAtkBase = Engine.filterPool(DD.cards, ['Base'], {}, true);
  assert.ok(fullBase.some((c) => c.name === 'Witch'));
  assert.ok(!noAtkBase.some((c) => c.name === 'Witch'));

  const bannedBase = Engine.filterPool(DD.cards, ['Base'], { Village: 1 }, false);
  assert.ok(!bannedBase.some((c) => c.name === 'Village'));

  // Split pile marked atk in SPLIT must be excluded under No Attacks
  const atkSplits = Object.keys(DD.SPLIT).filter((k) => DD.SPLIT[k].atk);
  assert.ok(atkSplits.length > 0);
  const allSets = Object.keys(DD.D);
  const noAtkAll = Engine.filterPool(DD.cards, allSets, {}, true);
  for (const name of atkSplits) {
    assert.ok(!noAtkAll.some((c) => c.name === name), `Attack split pile ${name} should be filtered out`);
  }
});

/* ---- Scoreboard & Turn Order Logic ---- */
test('resolveMatchOutcome() handles clear winner/loser, top ties, bottom ties, and all-tied games', () => {
  // Clear winner and loser
  const clear = Scoreboard.resolveMatchOutcome([
    { playerId: 'p1', name: 'Alice', vp: 42 },
    { playerId: 'p2', name: 'Bob', vp: 31 },
    { playerId: 'p3', name: 'Cara', vp: 24 }
  ]);
  assert.deepEqual(clear.scores.filter((s) => s.won).map((s) => s.playerId), ['p1']);
  assert.deepEqual(clear.losers, ['p3']);

  // Top tie: true tie -> both win
  const trueTopTie = Scoreboard.resolveMatchOutcome([
    { playerId: 'p1', name: 'Alice', vp: 40 },
    { playerId: 'p2', name: 'Bob', vp: 40 },
    { playerId: 'p3', name: 'Cara', vp: 25 }
  ], { top: {}, bottom: {} });
  assert.deepEqual(trueTopTie.scores.filter((s) => s.won).map((s) => s.playerId), ['p1', 'p2']);
  assert.deepEqual(trueTopTie.losers, ['p3']);

  // Top tiebreaker: Bob had more turns -> Alice wins alone
  const resolvedTopTie = Scoreboard.resolveMatchOutcome([
    { playerId: 'p1', name: 'Alice', vp: 40 },
    { playerId: 'p2', name: 'Bob', vp: 40 },
    { playerId: 'p3', name: 'Cara', vp: 25 }
  ], { top: { p2: 1 }, bottom: {} });
  assert.deepEqual(resolvedTopTie.scores.filter((s) => s.won).map((s) => s.playerId), ['p1']);
  assert.equal(resolvedTopTie.scores.find((s) => s.playerId === 'p2').moreTurns, true);

  // Bottom tiebreaker: Cara had more turns -> Cara is sole loser (goes first next round)
  const resolvedBotTie = Scoreboard.resolveMatchOutcome([
    { playerId: 'p1', name: 'Alice', vp: 45 },
    { playerId: 'p2', name: 'Bob', vp: 22 },
    { playerId: 'p3', name: 'Cara', vp: 22 }
  ], { top: {}, bottom: { p3: 1 } });
  assert.deepEqual(resolvedBotTie.losers, ['p3']);

  // All tied (sameGroup): p2 had more turns -> p1 wins, p2 is sole loser
  const allTied = Scoreboard.resolveMatchOutcome([
    { playerId: 'p1', name: 'Alice', vp: 30 },
    { playerId: 'p2', name: 'Bob', vp: 30 }
  ], { top: { p2: 1 }, bottom: { p2: 1 } });
  assert.deepEqual(allTied.scores.filter((s) => s.won).map((s) => s.playerId), ['p1']);
  assert.deepEqual(allTied.losers, ['p2']);
});

test('lastRoundLosers() and getTurnOrderState() preserve turn-order rules and clockwise rotation', () => {
  const party = {
    id: 'p_main',
    name: 'Friday Night',
    players: [
      { id: 'pl_a', name: 'Alice' },
      { id: 'pl_b', name: 'Bob' },
      { id: 'pl_c', name: 'Cara' },
      { id: 'pl_d', name: 'Dan' }
    ],
    seatOrder: ['pl_a', 'pl_b', 'pl_c', 'pl_d']
  };

  // New party -> random first player
  const newInfo = Scoreboard.lastRoundLosers(party, []);
  assert.equal(newInfo.isNew, true);
  assert.equal(newInfo.isTie, true);
  assert.equal(newInfo.candidates.length, 4);

  // Single loser -> deterministic first player, rotated clockwise from seatOrder
  const m1 = {
    id: 'm1',
    partyId: 'p_main',
    time: 1000,
    scores: [
      { playerId: 'pl_a', name: 'Alice', vp: 42, won: true },
      { playerId: 'pl_b', name: 'Bob', vp: 35, won: false },
      { playerId: 'pl_c', name: 'Cara', vp: 19, won: false },
      { playerId: 'pl_d', name: 'Dan', vp: 30, won: false }
    ],
    losers: ['pl_c']
  };
  const state1 = Scoreboard.getTurnOrderState(party, [m1], false);
  assert.equal(state1.firstId, 'pl_c');
  assert.equal(state1.first, 'Cara');
  assert.deepEqual(state1.orderIds, ['pl_c', 'pl_d', 'pl_a', 'pl_b']);
  assert.match(state1.info.reason, /Lowest score last round \(19 VP\)/);

  // Even with forceReroll=true, deterministic first player does not change
  const state1Reroll = Scoreboard.getTurnOrderState(party, [m1], true);
  assert.equal(state1Reroll.firstId, 'pl_c');

  // Bottom tie resolved by tie-breaker -> mentions tie-breaker reason
  const m2 = {
    id: 'm2',
    partyId: 'p_main',
    time: 2000,
    scores: [
      { playerId: 'pl_a', name: 'Alice', vp: 40, won: true },
      { playerId: 'pl_b', name: 'Bob', vp: 20, won: false },
      { playerId: 'pl_d', name: 'Dan', vp: 20, won: false, moreTurns: true }
    ],
    losers: ['pl_d']
  };
  const state2 = Scoreboard.getTurnOrderState(party, [m1, m2], false);
  assert.equal(state2.firstId, 'pl_d');
  assert.match(state2.info.reason, /tie-breaker/i);

  // Legacy match without losers[] falls back to lowest VP + moreTurns
  const legacyMatch = {
    id: 'm3',
    partyId: 'p_main',
    time: 3000,
    scores: [
      { playerId: 'pl_a', name: 'Alice', vp: 38, won: true },
      { playerId: 'pl_b', name: 'Bob', vp: 18, won: false, moreTurns: true },
      { playerId: 'pl_c', name: 'Cara', vp: 18, won: false }
    ]
  };
  const state3 = Scoreboard.getTurnOrderState(party, [legacyMatch], false);
  assert.equal(state3.firstId, 'pl_b');
  assert.match(state3.info.reason, /tie-breaker/i);

  // True bottom tie -> picks randomly only among tied losers and caches lastTurnPick
  const tiedMatch = {
    id: 'm4',
    partyId: 'p_main',
    time: 4000,
    scores: [
      { playerId: 'pl_a', name: 'Alice', vp: 50, won: true },
      { playerId: 'pl_b', name: 'Bob', vp: 21, won: false },
      { playerId: 'pl_c', name: 'Cara', vp: 21, won: false }
    ],
    losers: ['pl_b', 'pl_c']
  };
  const state4 = Scoreboard.getTurnOrderState(party, [tiedMatch], false, () => 0.9);
  assert.equal(state4.firstId, 'pl_c');
  assert.equal(state4.info.isTie, true);
  // Subsequent call without forceReroll preserves cached pick even if rng changes
  const state4Cached = Scoreboard.getTurnOrderState(party, [tiedMatch], false, () => 0.0);
  assert.equal(state4Cached.firstId, 'pl_c');
});

test('stable player IDs keep duplicate names separate and propagate renames automatically', () => {
  const party = {
    id: 'p_dup',
    name: 'Dupes',
    players: [
      { id: 'pl_1', name: 'Alex' },
      { id: 'pl_2', name: 'Alex' }
    ],
    seatOrder: ['pl_1', 'pl_2']
  };
  const matches = [{
    id: 'm1',
    partyId: 'p_dup',
    time: 1000,
    scores: [
      { playerId: 'pl_1', name: 'Alex', vp: 44, won: true },
      { playerId: 'pl_2', name: 'Alex', vp: 28, won: false }
    ],
    losers: ['pl_2']
  }];

  const stBefore = Scoreboard.computeStandings(party, matches);
  assert.equal(stBefore.rows.length, 2);
  assert.equal(stBefore.rows[0].id, 'pl_1');
  assert.equal(stBefore.rows[0].wins, 1);
  assert.equal(stBefore.rows[1].id, 'pl_2');
  assert.equal(stBefore.rows[1].wins, 0);

  // Rename pl_2 without touching match history or seatOrder
  party.players[1].name = 'Alexander';
  const stAfter = Scoreboard.computeStandings(party, matches);
  assert.equal(stAfter.rows.find((r) => r.id === 'pl_2').name, 'Alexander');
  const turnAfter = Scoreboard.getTurnOrderState(party, matches, false);
  assert.equal(turnAfter.first, 'Alexander');
});

/* ---- Schema v1 -> v2 Migration & Backup Merge ---- */
test('migratePayload() upgrades v1 name-keyed parties/matches/lastTurnPick to v2 player IDs idempotently', () => {
  const v1Bundle = {
    app: 'dominion-randomizer',
    version: 1,
    exportedAt: 1700000000000,
    data: {
      banned: { Harem: 1 },
      H: [{ s: 'abc', t: 'Harem, Village', time: 1000 }],
      S: [],
      parties: [{
        id: 'p_main',
        name: 'Main Party',
        players: ['Alice', 'Bob', 'Cara'],
        seatOrder: ['Cara', 'Alice', 'Bob'],
        lastTurnPick: { matchId: 'm1', first: 'Bob' }
      }],
      activePartyId: 'p_main',
      matches: [{
        id: 'm1',
        partyId: 'p_main',
        time: 1000,
        scores: [
          { name: 'Alice', vp: 40, won: true },
          { name: 'Bob', vp: 20, won: false },
          { name: 'Departed', vp: 30, won: false }
        ],
        losers: ['Bob']
      }]
    }
  };

  const res = Migrations.migratePayload(v1Bundle);
  assert.equal(res.version, 2);
  assert.equal(res.migratedFrom, 1);
  assert.equal(res.data.schemaVersion, 2);
  assert.equal(res.data.banned.Farm, 1);
  assert.equal(res.data.banned.Harem, undefined);
  assert.equal(res.data.H[0].t, 'Farm, Village');

  const p = res.data.parties[0];
  assert.equal(p.players.length, 3);
  const alice = p.players.find((x) => x.name === 'Alice');
  const bob = p.players.find((x) => x.name === 'Bob');
  const cara = p.players.find((x) => x.name === 'Cara');
  assert.ok(alice && bob && cara);
  assert.deepEqual(p.seatOrder, [cara.id, alice.id, bob.id]);
  assert.deepEqual(p.lastTurnPick, { matchId: 'm1', first: bob.id });

  const m = res.data.matches[0];
  assert.equal(m.scores[0].playerId, alice.id);
  assert.equal(m.scores[1].playerId, bob.id);
  assert.match(m.scores[2].playerId, /^legacy_p_main_/);
  assert.deepEqual(m.losers, [bob.id]);

  // Idempotent on second run
  const res2 = Migrations.migratePayload(res.data);
  assert.deepEqual(res2.data.parties, res.data.parties);
  assert.deepEqual(res2.data.matches, res.data.matches);
});

test('mergeBackupData() remaps player IDs across v1/v2 imports and carries over lastTurnPick', () => {
  const current = {
    schemaVersion: 2,
    parties: [{
      id: 'p_main',
      name: 'Main Party',
      players: [
        { id: 'pl_local_a', name: 'Alice' },
        { id: 'pl_local_b', name: 'Bob' }
      ],
      seatOrder: ['pl_local_a', 'pl_local_b']
    }],
    activePartyId: 'p_main',
    matches: [],
    S: [],
    H: [],
    banned: {}
  };

  // Import a v1 backup with the same party name plus a second party with lastTurnPick
  const importedV1 = {
    app: 'dominion-randomizer',
    version: 1,
    exportedAt: 1710000000000,
    data: {
      parties: [
        {
          id: 'p_main',
          name: 'Main Party',
          players: ['Alice', 'Bob', 'Cara'],
          seatOrder: ['Bob', 'Cara', 'Alice'],
          lastTurnPick: { matchId: 'm_imp_1', first: 'Bob' }
        },
        {
          id: 'p_work',
          name: 'Work Crew',
          players: ['Dan', 'Eve'],
          seatOrder: ['Eve', 'Dan'],
          lastTurnPick: { matchId: 'm_work_1', first: 'Eve' }
        }
      ],
      matches: [
        {
          id: 'm_imp_1',
          partyId: 'p_main',
          time: 5000,
          scores: [
            { name: 'Alice', vp: 35, won: true },
            { name: 'Bob', vp: 18, won: false }
          ],
          losers: ['Bob']
        }
      ]
    }
  };

  const merged = Migrations.mergeBackupData(current, importedV1);
  assert.equal(merged.addedParties, 1);
  assert.equal(merged.addedMatches, 1);

  const mainParty = merged.parties.find((p) => p.id === 'p_main');
  assert.equal(mainParty.players.length, 3); // Alice, Bob (deduped), Cara (added)
  assert.equal(mainParty.lastTurnPick.matchId, 'm_imp_1');
  assert.equal(mainParty.lastTurnPick.first, 'pl_local_b'); // remapped to existing Bob ID!

  const impMatch = merged.matches.find((m) => m.id === 'm_imp_1');
  assert.equal(impMatch.scores[0].playerId, 'pl_local_a');
  assert.equal(impMatch.scores[1].playerId, 'pl_local_b');
  assert.deepEqual(impMatch.losers, ['pl_local_b']);

  const workParty = merged.parties.find((p) => p.id === 'p_work');
  assert.ok(workParty);
  const eve = workParty.players.find((x) => x.name === 'Eve');
  assert.deepEqual(workParty.lastTurnPick, { matchId: 'm_work_1', first: eve.id });
});

test('isChangedFromBase() and hasBaseChanges() track rerolled cards, landscapes, and retargeted traits', () => {
  const village = { name: 'Village' };
  const chapel = { name: 'Chapel' };
  const moat = { name: 'Moat' };
  const alms = { name: 'Alms', kind: 'Event' };
  const borrow = { name: 'Borrow', kind: 'Event' };
  const traitOrig = { name: 'Cursed', kind: 'Trait', note: 'on Village' };
  const traitMoved = { name: 'Cursed', kind: 'Trait', note: 'on Moat' };

  const baseK = ['Village', 'Chapel'];
  const baseLS = [Core.landBaseKey(alms), Core.landBaseKey(traitOrig)];

  assert.equal(Core.isChangedFromBase(village, false, baseK, baseLS), false);
  assert.equal(Core.isChangedFromBase(moat, false, baseK, baseLS), true);
  assert.equal(Core.isChangedFromBase(alms, true, baseK, baseLS), false);
  assert.equal(Core.isChangedFromBase(borrow, true, baseK, baseLS), true);
  assert.equal(Core.isChangedFromBase(traitOrig, true, baseK, baseLS), false);
  assert.equal(Core.isChangedFromBase(traitMoved, true, baseK, baseLS), true);

  assert.equal(Core.hasBaseChanges([village, chapel], [alms, traitOrig], baseK, baseLS), false);
  assert.equal(Core.hasBaseChanges([moat, chapel], [alms, traitOrig], baseK, baseLS), true);
  assert.equal(Core.hasBaseChanges([village, chapel], [alms, traitMoved], baseK, baseLS), true);

  // Backward compatibility: empty base arrays never flag cards as changed
  assert.equal(Core.isChangedFromBase(moat, false, [], []), false);
  assert.equal(Core.hasBaseChanges([moat, chapel], [borrow], [], []), false);
});

