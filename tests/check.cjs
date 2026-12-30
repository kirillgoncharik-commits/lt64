const assert = require('node:assert/strict');
const { Shift, storeRecord } = require('../src/engine.js');
function play(seed, reaction, mode = 'night', pulse = false, stop = 65) {
  let events = [],
    g = new Shift(mode, seed, (name, e) => events.push([name, e.outcome]));
  let next = 0;
  for (let i = 0; i < stop * 60 && g.state === 'combat'; i++) {
    if (i >= next) {
      if (pulse && g.windows >= 1 && g.foes.some((f) => g.visible(f) && g.distance(f) < 160)) g.act(0);
      else if (reaction === 'spam') {
        g.act(i % 2 ? 1 : -1);
        next = i + 5;
      } else if (reaction !== null) {
        const f = g.foes.find((f) => g.target(f.side) === f && g.clock >= f.ready + reaction);
        if (f && g.act(f.side)) next = i + 10;
      }
    }
    g.advance(1 / 60);
  }
  if (!g.rush || g.state !== 'combat') assert.equal(events.filter((e) => e[0] === 'finish').length, 1);
  return g;
}
function gold(seed) {
  const g = new Shift('night', seed);
  for (let i = 0; i < 3841; i++) {
    const f = g.foes.find((f) => g.target(f.side) === f && g.precise(f));
    if (f) g.act(f.side);
    g.advance(1 / 60);
  }
  return g;
}
let p = {};
let ordinary = play(12, 0.09),
  perfect = gold(1),
  no = play(14, null),
  marathon = play(15, 0.18, 'endless', false, 150);
for (const g of [ordinary, perfect, no, marathon])
  console.log(g.mode, g.state, g.clock, g.hits, g.perfect, g.charge, g.life, g.points);
assert.equal(no.state, 'loss');
assert.equal(no.life, 0);
assert.equal(ordinary.state, 'tram');
assert.equal(perfect.state, 'city');
assert.equal(marathon.state, 'combat');
assert(marathon.clock > 149);
assert.equal(storeRecord(p, no), false);
assert(!p.unlocked);
assert(storeRecord(p, perfect));
assert(p.unlocked);
assert(!storeRecord(p, ordinary));
assert.equal(p.night, perfect.points);
assert(storeRecord(p, marathon));
assert.equal(p.endless, marathon.points);
let z = new Shift();
assert(!z.act(0));
assert.equal(z.charge, 0);
z.advance(0.7);
assert(!z.act(1));
assert.equal(z.misses, 1);
assert(!z.act(1));
assert.equal(z.misses, 1);
let q = new Shift();
while (q.windows === 0) {
  q.advance(0.01);
  let f = q.foes.find((f) => q.target(f.side));
  if (f) q.act(f.side);
}
q.advance(0.13);
const amount = q.charge;
assert(q.act(0));
assert.equal(q.charge, amount - 20);
assert(!q.act(0));
assert.equal(q.pulses, 1);
let once = perfect.points;
perfect.advance(6);
assert(!perfect.act(-1));
assert.equal(perfect.points, once);
assert.equal(perfect.clock, 64);
let counts = {};
for (let r of [null, 'spam', 0.1, 0.25, 0.34, 0.42, 0.48, 'perfect']) {
  let result = { lost: 0, full: 0, normal: 0, unhurt: 0 };
  for (let seed = 1; seed <= 120; seed++) {
    const g = r === 'perfect' ? gold(seed) : play(seed, r);
    if (g.life === 4) result.unhurt++;
    if (g.state === 'loss') result.lost++;
    else if (g.state === 'tram') result.normal++;
    else if (g.state === 'city') result.full++;
    assert(g.charge >= 0 && g.charge <= 120);
    if (g.state !== 'loss') assert.equal(g.clock, 64);
  }
  counts[r] = result;
}
console.table(counts);
assert.equal(counts.perfect.full, 120);
assert.equal(counts.perfect.unhurt, 120);
assert.equal(counts.spam.lost, 120);
assert.equal(counts.null.lost, 120);
console.log('✅ tests passed');
