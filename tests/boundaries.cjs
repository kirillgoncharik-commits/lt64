const assert = require('node:assert/strict');
const { Shift, storeRecord } = require('../src/engine.js');

// No test mutates combat state. All changes use the same elapsed-time and
// action calls as the browser. Copy telegraph timings before armor changes.
function trace(seed, style, fps, mode = 'night', limit = 64) {
  const waves = new Map(),
    damage = new Set(),
    finishes = [];
  let armor = 0,
    spent = 0,
    capped = false,
    seeded = seed;
  function random() {
    seeded = (Math.imul(seeded, 1664525) + 1013904223) >>> 0;
    return seeded / 2 ** 32;
  }
  const g = new Shift(mode, seed, (event, d) => {
    if (event === 'finish') finishes.push([g.clock, d.outcome]);
    if (event === 'damage' || event === 'parry') {
      assert(!damage.has(d.f.id));
      damage.add(d.f.id);
      assert(g.clock >= d.f.ready + 0.38);
      if (event === 'damage') assert.equal(g.combo, 0);
    }
    if (event === 'strike' && d.f.hp) {
      armor++;
      assert.equal(d.f.kind, 'heavy');
      assert(d.f.at - g.clock > 0.539);
      assert(!g.target(d.f.side));
      assert(!g.act(d.f.side));
    }
    if (event === 'pulse') assert(!g.foes.some((f) => g.visible(f)));
  });
  let next = 0;
  while (g.state === 'combat' && g.clock < limit) {
    for (const f of g.foes) {
      if (!waves.has(f.id)) waves.set(f.id, [f.id, f.side, f.kind, f.ready, f.at]);
    }
    if (style === 'random') {
      if (g.clock >= next) {
        g.act(random() < 0.5 ? 1 : -1);
        next = g.clock + 0.04 + random() * 0.25;
      }
    } else if (
      style === 'spend' &&
      g.charge > 20 &&
      g.visible(g.foes[0] || { start: Infinity }) &&
      g.clock >= g.lock
    ) {
      const { charge, hits, points } = g;
      assert(g.act(0));
      assert.equal(g.charge, charge - 20);
      assert.equal(g.hits, hits);
      assert(g.points >= points);
      assert(!g.act(0));
      spent++;
    } else {
      const f = g.foes.find(
        (f) => g.target(f.side) === f && (style === 'steady' ? g.clock - f.ready >= 0.27 : g.precise(f)),
      );
      if (f) {
        assert(g.act(f.side));
        if (g.charge === 120) capped = true;
      }
    }
    assert(g.charge >= 0 && g.charge <= 120);
    g.advance(Math.min(1 / fps, limit - g.clock));
  }
  if (mode === 'night' && limit === 64) {
    assert.equal(finishes.length, 1);
    if (style !== 'random') {
      assert.equal(g.life, 4, 'seed ' + seed + ' ' + style);
      assert.equal(g.clock, 64);
      assert.equal(g.misses, 0);
      assert(armor > 0 || spent > 0);
      if (style === 'gold') {
        assert(capped);
        assert.equal(g.charge, 120);
        assert.equal(g.state, 'city');
        assert.equal(g.hits, g.perfect);
      }
      if (style === 'spend') {
        assert(spent > 0);
        assert.equal(g.state, 'tram');
      }
    }
  }
  return { g, waves: [...waves.values()], finishes, armor };
}
let randomLoss = 0,
  armored = 0;
for (let seed = 1; seed <= 256; seed++) {
  const a = trace(seed, 'gold', 30);
  const b = trace(seed, 'steady', 60);
  const c = trace(seed, 'spend', 30);
  assert.deepEqual(a.waves, b.waves);
  assert.deepEqual(b.waves, c.waves);
  const free = { 1: 0, '-1': 0 };
  for (const [id, side, kind, ready, at] of a.waves) {
    assert(ready >= free[side], seed + ' lane overlap ' + id);
    free[side] = at + (kind === 'heavy' ? 0.54 : 0);
    assert(free[side] < 64);
    if (id <= 1) assert.equal(side, id === 0 ? -1 : 1);
  }
  armored += a.armor;
  if (trace(seed, 'random', 60).g.state === 'loss') randomLoss++;
}
assert(randomLoss > 240);
console.log({ seeds: 256, randomLoss, armored });
for (const fps of [24, 30, 60, 90, 120, 144]) {
  const { g, finishes } = trace(1634, 'gold', fps, 'night', 63.999999);
  assert.equal(g.state, 'combat');
  assert.equal(finishes.length, 0);
  g.advance(0.002);
  assert.deepEqual(finishes, [[64, 'city']]);
  const score = g.points;
  for (const d of [-1, 1, 0]) assert(!g.act(d));
  g.advance(10);
  assert.equal(g.points, score);
  assert.equal(finishes.length, 1);
}
const profile = {};
const night = trace(9, 'gold', 60).g;
storeRecord(profile, night);
const marathon = trace(1, 'gold', 30, 'endless', 210).g;
assert.equal(marathon.life, 4);
assert.equal(marathon.clock, 210);
assert.equal(marathon.state, 'combat');
marathon.advance(15);
assert.equal(marathon.state, 'loss');
storeRecord(profile, marathon);
assert.equal(profile.night, night.points);
assert.equal(profile.endless, marathon.points);
const first = new Shift('night', 45);
first.advance(1.4);
assert(first.act(-1));
assert.equal(first.combo, 1);
first.advance(0.2);
assert(!first.act(-1));
assert.equal(first.combo, 0);
assert.equal(first.misses, 1);
assert(!first.act(1));
assert.equal(first.misses, 1);
console.log('PASS midnight boundary, one finale, cooldown, pulse, lanes, seeded input and endless records');
