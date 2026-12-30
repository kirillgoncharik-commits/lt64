// All times are in seconds of active play. Renderer and audio are observers.
const GAME_ID = 'last-tram-64-midnight',
  VERSION = '0.2.0',
  CELL = 20,
  LIMIT = 64;
const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(n, hi));
function randomStream(seed) {
  let v = seed >>> 0 || 9;
  return () => {
    v ^= v << 13;
    v ^= v >>> 17;
    v ^= v << 5;
    return (v >>> 0) / 4294967296;
  };
}
const FOLLOW_UP = 0.54;
const TYPES = {
  runner: { body: 1, range: 71, edge: 44 },
  reach: { body: 1, range: 103, edge: 90 },
  heavy: { body: 2, range: 82, edge: 56 },
};
class Shift {
  constructor(mode = 'night', seed = 1, notify = () => {}) {
    Object.assign(this, {
      mode,
      seed,
      notify,
      clock: 0,
      clockError: 0,
      foes: [],
      life: 4,
      combo: 0,
      maxCombo: 0,
      charge: 0,
      points: 0,
      hits: 0,
      perfect: 0,
      kills: 0,
      misses: 0,
      pulses: 0,
      face: -1,
      lock: 0,
      protection: 0,
      state: 'combat',
      next: 2.15,
      prev: 0,
      chain: 0,
      index: 0,
      prevt: '',
      rng: randomStream(seed),
      laneFree: { '-1': 0, 1: 0 },
    });
    this.plan();
  }
  get windows() {
    return Math.floor(this.charge / CELL);
  }
  get rush() {
    return this.mode === 'endless';
  }
  get pressure() {
    return clamp(this.clock / 64);
  }
  plan() {
    while (this.next < this.clock + 2.4 && (this.rush || this.next <= 63.9)) {
      let at = this.next;
      const r = clamp(at / 64),
        id = this.index++,
        roll = this.rng();
      let kind = 'runner';
      if (id === 6 || (at >= 11 && roll < 0.24)) kind = 'reach';
      if (
        at >= 19 &&
        this.prevt !== 'heavy' &&
        (roll > 0.79 || (this.prevt === 'reach' && roll > 0.69) || at < 20.25)
      )
        kind = 'heavy';
      const extra = this.rush ? clamp((at - LIMIT) / 80) : 0;
      let wind =
        (id < 2 ? 1 : id < 4 ? 0.85 : 0.74 - 0.29 * r) -
        (kind === 'reach' ? 0.065 : 0) +
        (kind === 'heavy' ? 0.15 : 0);
      let travel = (kind === 'reach' ? 0.81 : kind === 'heavy' ? 1.34 : 1.13) * (1 - 0.19 * extra);
      let side = id < 4 ? [-1, 1, -1, 1][id] : this.chain >= 2 ? -this.prev : this.rng() < 0.49 ? 1 : -1;
      // Reserve the lane through the latest possible armor follow-up. Planning
      // depends only on the seed, including after a discharge removes a wave.
      if (at - wind < this.laneFree[side] && this.laneFree[-side] < this.laneFree[side]) side = -side;
      at = this.next = Math.max(at, this.laneFree[side] + wind + 0.01);
      if (!this.rush && at > 63.9) break;
      // Even a last-frame hit on armor must leave a full second beat before midnight.
      if (!this.rush && kind === 'heavy' && at + FOLLOW_UP >= LIMIT) {
        kind = 'runner';
        wind -= 0.15;
        travel = 1.13;
      }
      this.laneFree[side] = at + (kind === 'heavy' ? FOLLOW_UP : 0);
      this.chain = side === this.prev ? this.chain + 1 : 1;
      this.prev = side;
      this.prevt = kind;
      this.foes.push({
        id,
        kind,
        side,
        at,
        start: at - wind - travel,
        wind,
        travel,
        hp: TYPES[kind].body,
        ready: at - wind,
        perfectAt: at - (id < 3 ? 0.35 : 0.235 - 0.062 * r),
        last: -10,
        range: TYPES[kind].range,
      });
      const spice = this.rng();
      const gap =
        id < 2
          ? 1.78
          : id < 5
            ? 1.4
            : at < 18
              ? 1.1
              : at < 32
                ? 0.88
                : at < 46
                  ? 0.72
                  : at < 52
                    ? 0.64
                    : 0.51 - 0.12 * extra;
      // Late armor hits can move their deadline by 540 ms. Keep enough
      // room to finish the second hit before the next golden beat.
      this.next += gap * (0.89 + spice * 0.22) + (kind === 'heavy' ? 0.34 : 0) + (id % 12 === 11 ? 0.36 : 0);
    }
  }
  visible(f) {
    return this.clock >= f.start && this.distance(f) < 320 + TYPES[f.kind].edge;
  }
  distance(f) {
    const t = this.clock;
    if (t < f.ready && f.last < 0)
      return f.range + 22 + (390 - f.range - 22) * clamp((f.ready - t) / f.travel);
    return f.range + 22 * clamp((f.at - t) / f.wind) + Math.max(0, 1 - (t - f.last) / 0.24) * 19;
  }
  target(side) {
    const t = this.clock;
    if (t < this.lock) return;
    return this.foes.find((f) => f.side === side && t >= f.ready);
  }
  precise(f) {
    return this.clock >= f.perfectAt;
  }
  act(side) {
    if (this.state !== 'combat') return false;
    // An empty request is feedback only. Never hide it behind a strike lock.
    if (!side && this.windows < 1) {
      this.notify('empty', {});
      return false;
    }
    if (this.clock < this.lock) return false;
    const t = this.clock;
    if (!side) {
      const blown = this.foes.filter((f) => this.visible(f));
      this.charge -= CELL;
      this.lock = t + 0.21;
      this.pulses++;
      this.foes = this.foes.filter((f) => !blown.includes(f));
      this.kills += blown.length;
      this.points += blown.length * 35;
      this.notify('pulse', { blown });
      return true;
    }
    this.face = side;
    const f = this.target(side);
    if (!f) {
      this.combo = 0;
      this.lock = t + 0.28;
      this.misses++;
      this.notify('miss', { side });
      return false;
    }
    const perfect = this.precise(f),
      old = this.windows,
      before = this.charge,
      dist = this.distance(f);
    this.lock = t + 0.122;
    this.hits++;
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.charge = Math.min(CELL * 6, this.charge + (perfect ? 2 : 1));
    if (perfect) this.perfect++;
    this.points += (perfect ? 160 : 100) + Math.min(20, this.combo - 1) * 8;
    f.hp--;
    f.last = t;
    if (f.hp === 0) {
      this.kills++;
      this.foes.splice(this.foes.indexOf(f), 1);
    } else {
      // A late first strike on armor must still leave a readable second beat.
      f.at = Math.max(f.at, t + FOLLOW_UP);
      f.perfectAt = f.at - 0.18;
      f.ready = this.lock;
      f.wind = f.at - f.ready;
      f.cued = false;
    }
    this.notify('strike', { f, dist, side, perfect, lamp: this.windows > old, amount: this.charge - before });
    return true;
  }
  advance(seconds) {
    if (this.state !== 'combat' || seconds <= 0 || !Number.isFinite(seconds)) return;
    // Compensate rounding when e.g. 3840 successive frames add 1/60 s.
    const delta = seconds - this.clockError,
      sum = this.clock + delta;
    this.clockError = sum - this.clock - delta;
    const end = this.rush ? sum : Math.min(LIMIT, sum);
    while (this.clock < end && this.state === 'combat') {
      this.clock = Math.min(end, this.clock + 1 / 60, this.foes[0]?.at ?? Infinity);
      this.plan();
      if (!this.rush && this.clock >= LIMIT) {
        this.clock = LIMIT;
        this.points += this.windows * 400 + this.life * 250;
        this.finish(this.windows === 6 ? 'city' : 'tram');
        return;
      }
      for (const f of [...this.foes]) {
        if (f.at > this.clock || this.state !== 'combat') continue;
        this.foes.splice(this.foes.indexOf(f), 1);
        const hurt = this.clock >= this.protection;
        if (hurt) {
          this.face = f.side;
          this.combo = 0;
          this.life--;
          this.lock = this.clock + 0.19;
          this.protection = this.clock + 0.72;
        }
        this.notify(hurt ? 'damage' : 'parry', { f, side: f.side });
        if (!this.life) this.finish('loss');
      }
    }
  }
  finish(outcome) {
    if (this.state !== 'combat') return;
    this.state = outcome;
    this.foes = [];
    this.notify('finish', { outcome });
  }
}
function storeRecord(profile, g) {
  const k = g.mode;
  const best = profile[k] || 0;
  profile[k] = Math.max(best, g.points);
  if (g.state === 'tram' || g.state === 'city') profile.unlocked = true;
  return g.points > best;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { Shift, storeRecord };
