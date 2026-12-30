// Original tracker-like score. The audio clock never drives the game clock.
class Soundtrack {
  constructor() {
    this.ctx = null;
    this.mix = null;
    this.notes = new Set();
    this.step = 0;
    this.next = 0;
  }
  unlock() {
    if (!prefs.audio) return;
    try {
      if (!this.ctx) {
        let AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const c = (this.ctx = new AC());
        this.mix = c.createGain();
        this.mix.gain.value = 0.43;
        const comp = c.createDynamicsCompressor();
        comp.threshold.value = -17;
        comp.ratio.value = 5;
        this.mix.connect(comp);
        comp.connect(c.destination);
        const buf = (this.noise = c.createBuffer(1, c.sampleRate * 0.55, c.sampleRate)),
          d = buf.getChannelData(0);
        for (let j = 0; j < d.length; j++) d[j] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    } catch {}
  }
  stop() {
    for (const n of this.notes) {
      try {
        n.stop();
      } catch {}
    }
    this.notes.clear();
    this.next = 0;
  }
  tone(freq, dur, amp, type = 'triangle', delay = 0, end = freq) {
    const c = this.ctx;
    if (!prefs.audio || !c || !this.mix) return;
    const t = c.currentTime + delay,
      g = c.createGain();
    const n = type === 'noise' ? c.createBufferSource() : c.createOscillator();
    if (type === 'noise') {
      n.buffer = this.noise;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      filter.Q.value = 0.8;
      n.connect(filter);
      filter.connect(g);
    } else {
      n.type = type;
      n.frequency.setValueAtTime(freq, t);
      n.frequency.exponentialRampToValueAtTime(end, t + dur);
      n.connect(g);
    }
    g.gain.setValueAtTime(0.00001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(this.mix);
    n.start(t);
    n.stop(t + dur + 0.02);
    this.notes.add(n);
    n.onended = () => {
      this.notes.delete(n);
      g.disconnect();
      n.disconnect();
    };
  }
  bell(delay = 0) {
    for (const [f, v] of [
      [780, 0.19],
      [1154, 0.095],
      [1590, 0.062],
      [2385, 0.023],
    ])
      this.tone(f, 0.89, v, 'sine', delay);
  }
  fx(name) {
    const f = (...a) => this.tone(...a);
    switch (name) {
      case 'go':
        f(240, 0.12, 0.28, 'square', 0, 590);
        this.bell(0.06);
        break;
      case 'tap':
        f(540, 0.085, 0.115, 'square', 0, 400);
        break;
      case 'count':
        f(490, 0.11, 0.16, 'square');
        break;
      case 'warn':
        f(740, 0.11, 0.22, 'triangle', 0, 370);
        f(1480, 0.06, 0.075, 'sine', 0, 740);
        f(1440, 0.066, 0.08, 'noise');
        break;
      case 'miss':
        f(1240, 0.14, 0.19, 'noise');
        f(170, 0.1, 0.1, 'triangle', 0, 70);
        break;
      case 'strike':
      case 'armor':
      case 'perfect':
        f(142, 0.152, 0.77, 'sine', 0.009, 34);
        f(1110, 0.096, 0.59, 'noise');
        f(5100, 0.046, 0.29, 'noise');
        if (name === 'perfect') {
          f(910, 0.14, 0.17, 'triangle', 0.017, 1380);
          f(140, 0.24, 0.54, 'triangle', 0, 33);
        }
        if (name === 'armor') {
          f(405, 0.18, 0.23, 'square', 0.03, 345);
          f(920, 0.21, 0.254, 'sine');
        }
        break;
      case 'damage':
        f(159, 0.39, 0.66, 'sawtooth', 0, 36);
        f(560, 0.24, 0.5, 'noise');
        break;
      case 'empty':
        f(120, 0.17, 0.135, 'square', 0, 80);
        break;
      case 'lamp':
        f(2400, 0.08, 0.31, 'noise');
        [493, 659, 988].forEach((n, i) => f(n, 0.27, 0.21, 'triangle', i * 0.055));
        break;
      case 'pulse':
        f(82, 0.74, 0.7, 'triangle', 0, 30);
        f(2450, 0.42, 0.42, 'noise');
        f(175, 0.45, 0.35, 'sawtooth', 0, 1500);
        this.bell(0.2);
        break;
      case 'loss':
        [220, 174, 138, 110].forEach((n, i) => f(n, 0.55, 0.28, 'triangle', i * 0.22));
        break;
      case 'city':
      case 'tram':
        this.bell();
        this.bell(0.37);
        [330, 392, 493, 587, 659, 784, 988, 1318].forEach((n, i) =>
          f(n, 0.47, 0.25, 'triangle', 0.72 + i * 0.115),
        );
        break;
      case 'boom':
        f(85, 0.42, 0.28, 'sine', 0, 46);
        f(2200, 0.37, 0.14, 'noise');
        break;
    }
  }
  music(g) {
    const c = this.ctx;
    if (!c || !prefs.audio || c.state !== 'running') return;
    if (this.next < c.currentTime - 0.22) this.next = c.currentTime;
    while (this.next < c.currentTime + 0.07) {
      const i = this.step++,
        j = i % 16,
        bar = Math.floor(i / 16) % 8,
        delay = Math.max(0, this.next - c.currentTime);
      const root = [40, 36, 43, 38, 40, 36, 45, 35][bar],
        minor = [0, 4, 6, 7].includes(bar),
        third = minor ? 3 : 4;
      const hz = (n) => 440 * 2 ** ((n - 69) / 12);
      const v = (...a) => this.tone(...a);
      if (j % 4 === 0 || (j === 11 && bar % 2)) v(138, 0.21, 0.46, 'sine', delay, 35);
      if (j % 8 === 4) {
        v(1770, 0.16, 0.23, 'noise', delay);
        v(186, 0.09, 0.14, 'triangle', delay, 80);
      }
      if (j % 2 === 0 || g.clock > 32)
        v(7350, j === 14 ? 0.14 : 0.061, j % 4 === 2 ? 0.13 : 0.058, 'noise', delay);
      if ([0, 2, 3, 6, 8, 10, 12, 14].includes(j)) {
        const n = hz(root + ([3, 10, 14].includes(j) ? 12 : j === 6 ? 7 : 0));
        v(n, 0.186, 0.24, 'triangle', delay);
        v(n, 0.131, 0.044, 'square', delay);
      }
      if (j % 8 === 0) for (const k of [12, 12 + third, 19]) v(hz(root + k), 0.73, 0.042, 'triangle', delay);
      if (j % 2 === 1 || g.clock >= 38) {
        const k = [0, 7, 12, 7, third, 7, 12, 14, 0, 7, third, 14, 12, 7, third, 7][j];
        const p = hz(root + 24 + k);
        v(p, 0.168, 0.041, 'square', delay);
        v(p, 0.208, 0.018, 'sine', delay + 0.164);
      }
      if (g.clock > 13 && [0, 3, 6, 9, 12].includes(j)) {
        const line = [12, 14, 15, 19, 17, 19, 15, 12, 7, 14][
          (i % 32 < 16 ? 0 : 5) + [0, 3, 6, 9, 12].indexOf(j)
        ];
        const n = hz(64 + line);
        v(n, 0.32, 0.087, 'triangle', delay);
        v(n * 1.004, 0.36, 0.056, 'triangle', delay + 0.004);
      }
      if (!g.rush && g.clock >= 52 && j % 4 === 0) v(1260, 0.058, 0.093, 'sine', delay);
      this.next += 15 / (113 + Math.floor(g.pressure * 5) * 4);
    }
  }
}
