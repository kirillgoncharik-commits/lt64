const C = $('arena').getContext('2d', { alpha: false }),
  logo = $('title').getContext('2d'),
  rain = $('rain').getContext('2d');
const rnd = Math.round,
  ink = '#081424',
  white = '#fff4d5',
  amber = '#ffc460',
  mint = '#7ff6e4',
  coral = '#ff644f';
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let reduced = motionPreference.matches;
motionPreference.addEventListener?.('change', () => {
  reduced = motionPreference.matches;
});
// prettier-ignore
const pix={
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[30,1,1,14,16,16,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],':':[0,4,4,0,4,4,0],'+':[0,4,4,31,4,4,0],'-':[0,0,0,31,0,0,0],' ':[0,0,0,0,0,0,0]
};
function bitmap(ctx, s, x, y, w, h, colour, skew = 0, weight = 0, step = 6) {
  let pos = x;
  for (const ch of s) {
    const v = pix[ch];
    if (v)
      for (let row = 0; row < 7; row++)
        for (let col = 0; col < 5; col++)
          if (v[row] & (16 >> col)) {
            ctx.fillStyle = Array.isArray(colour) ? colour[row] : colour;
            ctx.fillRect(
              rnd(pos + col * w + (6 - row) * skew),
              rnd(y + row * h),
              Math.ceil(w) + weight,
              Math.ceil(h),
            );
          }
    pos += (ch === ' ' ? step * 0.56 : step) * w;
  }
}
function logoArt() {
  // Hand-lettered nine-row display face. Each row's bits encode seven pixels.
  // prettier-ignore
  const glyph={
  A:[62,127,99,99,127,127,99,99,99], D:[124,126,103,99,99,99,103,126,124],
  G:[62,127,99,96,111,103,99,127,62], H:[99,99,99,127,127,99,99,99,99],
  I:[126,126,24,24,24,24,24,126,126], L:[96,96,96,96,96,96,96,127,127],
  M:[99,119,127,107,107,99,99,99,99], N:[99,115,115,123,107,111,103,103,99],
  R:[126,127,99,99,126,124,110,103,99], S:[63,127,96,112,62,7,3,127,126],
  T:[127,127,28,28,28,28,28,28,28], 6:[62,126,96,126,127,99,99,127,62],
  4:[14,30,54,102,102,127,127,6,6]
 };
  function line(str, x, y, sx, sy, palette, tilt = 0) {
    for (let depth = 6; depth >= 0; depth--) {
      let cursor = x;
      for (const letter of str) {
        if (letter === ' ') {
          cursor += sx * 3;
          continue;
        }
        const left = cursor;
        glyph[letter].forEach((row, r) => {
          logo.fillStyle = depth > 4 ? '#050d20' : depth ? '#8b3026' : palette[r];
          for (let k = 0; k < 7; k++)
            if (row & (64 >> k)) {
              const start = left + (8 - r) * tilt + k * sx;
              logo.fillRect(
                rnd(start) + Math.ceil(depth / 3),
                y + r * sy + depth,
                rnd(start + sx) - rnd(start),
                sy,
              );
            }
        });
        cursor += (letter === 'I' ? 7 : 8) * sx;
      }
    }
  }
  logo.clearRect(0, 0, 352, 100);
  const cream = [
    '#fffdec',
    '#fff6da',
    '#fff6da',
    '#fff6da',
    '#fff6da',
    '#ffefd0',
    '#ffebc6',
    '#ffe1b2',
    '#ffc895',
  ];
  line('LAST TRAM', 1, 2, 3.93, 4, cream);
  rect(270, 5, 79, 38, '#74252c', logo);
  rect(268, 0, 79, 40, '#e84a36', logo);
  rect(268, 0, 79, 2, '#ff9466', logo);
  line('64', 278, 5, 4, 3, cream);
  line(
    'MIDNIGHT',
    0,
    49,
    5.43,
    5,
    ['#ffe595', '#ffcf68', '#ffbf50', '#ffaf40', '#ff9f3e', '#ff8839', '#ff7838', '#ff6839', '#f05232'],
    1.23,
  );
}
const rainR = randomStream(673),
  stars = Array.from({ length: 170 }, () => [rainR(), rainR(), rainR()]),
  cityLights = Array.from({ length: 96 }, () => [rainR(), rainR(), rainR()]);
function rainFrame(t) {
  const cn = rain.canvas,
    w = Math.min(1600, innerWidth),
    h = rnd((w * cn.clientHeight) / Math.max(1, cn.clientWidth));
  if (!h || reduced) return;
  if (cn.width !== w || cn.height !== h) {
    cn.width = w;
    cn.height = h;
  }
  rain.clearRect(0, 0, w, h);
  for (const [u, v, z] of stars) {
    const speed = 300 + z * 210,
      x = (((u * w - t * speed * 0.11) % w) + w) % w,
      y = (v * h + t * speed) % h;
    rain.strokeStyle = 'rgba(187,222,255,' + (0.04 + z * 0.16) + ')';
    rain.lineWidth = 1;
    rain.beginPath();
    rain.moveTo(x, y);
    rain.lineTo(x - 1.8 - z, y + 8 + z * 14);
    rain.stroke();
  }
}
function rect(x, y, w, h, c, ctx = C) {
  ctx.fillStyle = c;
  ctx.fillRect(rnd(x), rnd(y), rnd(w), rnd(h));
}
function textAt(s, x, y, size = 10, col = white, align = 'center') {
  C.font = 'bold ' + size + 'px "SFMono-Regular",Menlo,Consolas,monospace';
  C.textAlign = align;
  C.textBaseline = 'middle';
  C.fillStyle = '#050d1a';
  C.fillText(s, rnd(x) + 1, rnd(y) + 1);
  C.fillStyle = col;
  C.fillText(s, rnd(x), rnd(y));
}
function sprite(name, index, x, y, scale = 1, side = 1, alpha = 1) {
  let f = Atlas[name],
    i = (Math.max(0, Math.floor(index)) % (f.length / 6)) * 6;
  const sh = name.startsWith('fx')
    ? 'fx'
    : ['car', 'lit', 'beam', 'wake', 'off', 'on'].includes(name)
      ? 'props'
      : 'characters';
  C.save();
  C.globalAlpha *= alpha;
  C.translate(rnd(x), rnd(y));
  C.scale(side, 1);
  C.drawImage(
    images[sh],
    f[i],
    f[i + 1],
    f[i + 2],
    f[i + 3],
    rnd(f[i + 4] * scale),
    rnd(f[i + 5] * scale),
    rnd(f[i + 2] * scale),
    rnd(f[i + 3] * scale),
  );
  C.restore();
}
function glow(x, y, r, c, opacity) {
  C.save();
  C.globalAlpha *= opacity;
  let fill = C.createRadialGradient(x, y, 0, x, y, r);
  fill.addColorStop(0, c);
  fill.addColorStop(1, c + '00');
  C.fillStyle = fill;
  C.fillRect(x - r, y - r, 2 * r, 2 * r);
  C.restore();
}
const FX = [],
  air = [],
  sparks = [];
let pose = null,
  impact = null,
  shake = 0,
  lastLamp = -9,
  burn = 0,
  flash = '',
  freeze = 0;
const BASE = 285;
function resetVisual() {
  FX.length = air.length = sparks.length = 0;
  shake = freeze = burn = 0;
  lastLamp = -9;
  pose = impact = null;
}
function effect(name, x, y, max = 0.21, scale = 2, dir = 1) {
  FX.push({ name, x, y, max, scale, dir, t: 0 });
}
function burst(x, y, side, n, color, force = 1) {
  if (reduced) return;
  for (let i = 0; i < n; i++) {
    let a = Math.random() * Math.PI * 2,
      s = (38 + Math.random() * 136) * force;
    sparks.push({
      x,
      y,
      vx: (Math.cos(a) + side * 0.43) * s,
      vy: (Math.sin(a) - 0.32) * s,
      life: 0.13 + Math.random() * 0.32,
      c: i % 3 ? color : white,
    });
  }
}
function launch(f, dist, boost = 1, attack = false) {
  air.push({ side: f.side, x: 320 + dist * f.side, kind: f.kind, t: 0, boost, attack });
}
function tickVisual(dt) {
  if (pose) pose.t += dt;
  if (impact && (impact.t += dt) > 0.42) impact = null;
  shake = Math.max(0, shake - 48 * dt);
  burn = Math.max(0, burn - 4.9 * dt);
  for (let list of [air, FX, sparks])
    for (let i = list.length - 1; i >= 0; i--) {
      let e = list[i];
      if (list === sparks) {
        e.x += dt * e.vx;
        e.y += dt * e.vy;
        e.vy += dt * 415;
        e.life -= dt;
        if (e.life < 0) list.splice(i, 1);
      } else {
        e.t += dt;
        if (e.t > (e.max || 0.68)) list.splice(i, 1);
      }
    }
}
function drawCar(t, depart) {
  const sc = 1.48,
    xx = rnd(320 - (257 * sc) / 2 + depart),
    yy = 210;
  // Wire/pantograph, carriage, lit windows from the original prop sheet.
  rect(0, yy - 80 * sc, 640, 1, '#101b27');
  rect(0, yy - 80 * sc + 1, 640, 1, '#4e6272');
  sprite('car', 0, xx, yy, sc);
  // Boundaries lie in the gaps BETWEEN panes, in prop-sheet coordinates.
  const cuts = [6, 46, 87, 126, 170, 207, 251];
  for (let i = 0; i < g.windows; i++) {
    const u = xx + cuts[i] * sc,
      w = (cuts[i + 1] - cuts[i]) * sc;
    C.save();
    C.beginPath();
    C.rect(rnd(u), yy - 65 * sc, rnd(w) + 1, 45 * sc);
    C.clip();
    sprite('lit', 0, xx, yy, sc);
    C.restore();
    glow(u + w / 2, yy - 35 * sc, 31, amber, 0.32);
  }
  if (g.windows > 0 || depart > 0) {
    rect(xx + 252 * sc, yy - 24 * sc, 5, 4, '#ffeba4');
    glow(xx + 254 * sc, yy - 22 * sc, 24, amber, 0.5);
    if (depart > 0) {
      sprite('beam', 0, xx + 254 * sc, yy, sc, 1, 0.7);
      sprite('wake', 0, xx, yy, sc);
    }
  }
  const dt = g.clock - lastLamp;
  if (dt < 0.55 && g.windows > 0 && g.state === 'combat') {
    const x = xx + ((cuts[g.windows - 1] + cuts[g.windows]) / 2) * sc;
    glow(x, yy - 36 * sc, 46, amber, 0.64 * (1 - dt / 0.55));
    if (!reduced) sprite('fxCharge', Math.min(2, dt * 7), x, yy - 36 * sc, 1.3, 1, 1 - dt / 0.55);
  }
}
function world(t) {
  const ended = g.state !== 'combat',
    departed = ended && g.state !== 'loss',
    lit = g.windows;
  const outside = !g.rush || g.clock > 64,
    room = outside ? 'b' : 'a';
  C.drawImage(images[room + 'bg'], 0, 0);
  if (outside) {
    for (const [u, v, z] of stars.slice(0, 56)) {
      const x = rnd(48 + u * 534),
        y = rnd(42 + v * 90);
      if (y > 136 - x / 11) continue;
      C.globalAlpha = 0.28 + z * 0.7;
      rect(x, y, 1, 1, white);
    }
    C.globalAlpha = 1;
    if (g.state === 'city') {
      for (const [x, y] of [
        [213, 197],
        [320, 165],
        [408, 145],
        [501, 120],
        [556, 153],
      ])
        glow(x, y, 68, '#ffb04c', 0.23);
    }
    for (let i = 0; i < lit * 16; i++) {
      const [u, v, z] = cityLights[i],
        x = 170 + 412 * u,
        y = 205 - (x - 157) * 0.24 * v;
      C.globalAlpha = 0.63 + z * 0.37;
      rect(x, y, 1 + z, 1 + z, amber);
      if (i % 4 === 0) glow(x, y, 9, amber, 0.47);
    }
    C.globalAlpha = 1;
    if (g.state === 'city') fireworks(reduced ? 1.8 : endAge);
  }
  if (!outside) C.drawImage(images.aarch, 0, 0);
  C.drawImage(images[room + 'dark'], 0, 0);
  // Three independently switched pendant lights, plus two track contactors.
  for (let i = 0; i < 3; i++)
    if (lit >= 1 + 2 * i) {
      const x = [0, 220, 420][i],
        w = i === 1 ? 200 : 220;
      C.drawImage(images[room + 'light'], x, 0, w, 360, x, 0, w, 360);
    }
  // Raised rail bed and wet paving stones.
  rect(0, 207, 640, 13, '#111e2c');
  rect(0, 209, 640, 2, '#9e9681');
  rect(0, 212, 640, 1, '#3e5267');
  rect(0, 217, 640, 144, '#18293b');
  for (let j = 0; j < 5; j++) {
    const y = 218 + j * 18;
    rect(0, y, 640, 1, '#364658');
    rect(0, y + 1, 640, 1, '#101c2d');
    for (let i = -1; i < 11; i++) rect(i * 71 + (j % 2) * 35, y + 2, 1, 16, '#101f30');
  }
  for (const [u, v, z] of stars) {
    const q = u * 640;
    rect(
      q,
      220 + v * 82,
      z * 19 + 2,
      1,
      Math.abs(q - 320) < 200 && lit && z > 0.66 ? '#dc965b62' : '#62819738',
    );
  }
  const departure = departed
    ? reduced
      ? endAge < 1.25
        ? 0
        : 680
      : Math.pow(Math.max(0, endAge - 0.42), 2) * 121
    : 0;
  drawCar(t, departure);
  for (const x of [27, 613])
    sprite(lit >= (x === 27 ? 2 : 4) ? 'on' : 'off', 0, x, 236, 1.28, x < 320 ? 1 : -1);
  C.drawImage(images[room + 'floor'], 0, 0);
  C.drawImage(images[room + 'track'], 0, 0);
  rect(0, 300, 640, 2, '#657181');
  for (let x = 1; x < 640; x += 21) rect(x, 300, 14, 2, '#cf9856');
  rect(0, 310, 640, 50, '#051122e8');
  for (const d of [-1, 1]) {
    const f = g.target(d),
      col = f ? (g.precise(f) ? amber : mint) : '#698394';
    rect(320 + 121 * d - 10, 288, 21, 2, col);
    rect(320 + 121 * d - 5, 291, 11, 1, col);
    if (f) glow(320 + 121 * d, 285, 24, col, 0.24);
  }
}
function fireworks(age) {
  const colors = ['#fff098', '#ff8168', '#85ffeb', '#ef99ff', '#ffbf65'];
  for (let j = 0; j < 9; j++) {
    const t = age - 0.22 - j * 0.33;
    if (t < 0 || t > 1.28) continue;
    const x = 90 + ((j * 137) % 466),
      y = 81 + ((j * 193) % 60);
    glow(x, y, 54, colors[j % 5], 0.29 * clamp(1 - t));
    for (let k = 0; k < 29; k++) {
      const a = (k * 6.283) / 29,
        r = 58 * (1 - Math.exp(-t * 3.8)) * (k % 2 ? 1 : 0.72);
      const dx = Math.cos(a) * r,
        dy = Math.sin(a) * r;
      C.globalAlpha = clamp(1.4 - t * 1.2);
      rect(x + dx, y + dy + t * t * 19, 2, 2, colors[j % 5]);
      C.globalAlpha *= 0.65;
      rect(x + dx * 0.89, y + dy * 0.89 + t * t * 16, 2, 1, white);
      C.globalAlpha *= 0.55;
      rect(x + dx * 0.75, y + dy * 0.75 + t * t * 14, 1, 1, colors[j % 5]);
    }
  }
  C.globalAlpha = 1;
}
function shadow(x, w, h = 4) {
  C.fillStyle = '#030b16ae';
  C.beginPath();
  C.ellipse(rnd(x), BASE + 1, w, h, 0, 0, Math.PI * 2);
  C.fill();
}
function foe(f) {
  const x = 320 + f.side * g.distance(f),
    t = g.clock,
    tt = f.at - t,
    warning = t >= f.ready;
  const kind = f.kind,
    dt = t - f.last;
  const key = dt < 0.13 ? 'Hurt' : warning ? 'Ready' : 'Walk';
  const index =
    key === 'Hurt'
      ? dt * 21
      : key === 'Walk'
        ? (t - f.start) * (kind === 'heavy' ? 7 : 11)
        : clamp(1 - tt / f.wind, 0, 0.99) * (Atlas[kind + key].length / 6);
  shadow(x, kind === 'heavy' ? 43 : 32);
  sprite(kind + key, index, x, BASE, 2, -f.side);
  const isReady = g.target(f.side) === f;
  let y = BASE - (kind === 'reach' ? 130 : kind === 'heavy' ? 116 : 107),
    a = clamp(tt / f.wind);
  if (isReady) {
    const gold = g.precise(f),
      col = gold ? amber : mint;
    const w = gold ? 40 : 34;
    if (!reduced) y -= gold ? 4 + 3 * Math.sin(28 * tt) : 3 * Math.sin(Math.PI * a);
    rect(x - w / 2 - 2, y - 17, w + 4, 23, ink);
    rect(x - w / 2, y - 15, w, 19, col);
    rect(x - 6, y + 4, 12, 3, col);
    rect(x - 3, y + 7, 6, 2, col);
    if (gold) {
      for (const d of [-1, 1])
        for (let j = -4; j <= 4; j++) rect(x + d * (25 + Math.abs(j)), y - 6 + j * 2, 4, 2, col);
      rect(x - w / 2 + 3, y - 17, w - 6, 2, white);
    }
    C.fillStyle = ink;
    C.font = '900 16px monospace';
    C.textBaseline = 'middle';
    C.textAlign = 'center';
    C.fillText(f.hp > 1 ? '×2' : gold ? '!' : f.side < 0 ? 'A' : 'D', rnd(x), rnd(y - 4));
    // A draining fuse under the prompt displays exactly when the attack will land.
    rect(x - 18, BASE + 5, 36, 4, ink);
    rect(x - 17, BASE + 6, 34 * a, 2, col);
  } else if (f.hp === 2) {
    rect(x - 14, y - 8, 28, 17, ink);
    textAt('×2', x, y + 1, 13, amber);
    rect(x - 11, y + 10, 10, 3, amber);
    rect(x + 1, y + 10, 10, 3, amber);
  }
}
function artists(t) {
  for (const f of [...g.foes].reverse()) if (g.visible(f)) foe(f);
  for (const o of air) {
    let d = o.t - (o.attack ? 0.14 : 0);
    if (d < 0) {
      sprite(o.kind + 'Attack', o.t * 10, o.x, BASE, 2, -o.side);
      continue;
    }
    const x = o.x + o.side * (d * (reduced ? 55 : 318) * o.boost),
      dy = reduced ? 0 : Math.max(0, 218 * d - 440 * d * d);
    shadow(x, 26);
    sprite(
      o.kind + (d < 0.115 ? 'Hurt' : 'Down'),
      d < 0.115 ? d * 22 : Math.min(2, (d - 0.115) * 10),
      x,
      BASE - dy,
      2,
      -o.side,
      clamp((0.63 - d) * 5),
    );
  }
  let x = 320,
    key = 'idle',
    idx = t * 6,
    face = g.face;
  if (g.state === 'loss') {
    key = 'down';
    idx = Math.min(3, endAge * 10);
  } else if (g.state !== 'combat') {
    key = 'idle';
    face = 1;
  } else if (pose && pose.t < pose.life) {
    const k = pose.t / pose.life;
    key = pose.key;
    idx = (Math.min(0.999, k) * Atlas[key].length) / 6;
    x += (pose.step || 0) * (k < 0.2 ? k * 5 : k < 0.49 ? 1 : 1 - (k - 0.49) / 0.51) * face;
  } else if (g.foes[0]?.ready - g.clock < 0.23) {
    key = 'guard';
    idx = t * 5;
    face = g.foes[0].side;
  }
  shadow(x, 37);
  sprite(
    key,
    idx,
    x,
    BASE,
    2,
    face,
    g.state === 'combat' && g.protection > g.clock && !reduced && Math.floor(g.clock * 12) % 2 ? 0.59 : 1,
  );
  for (const e of FX)
    sprite(e.name, Math.min(2, (e.t / e.max) * 3), e.x, e.y, e.scale, e.dir, clamp((1 - e.t / e.max) * 2));
  for (const e of sparks) rect(e.x, e.y, 2, 2, e.c);
  if (impact) {
    const { x, dir, t, perfect, miss, amount } = impact;
    const label = miss ? T('miss') : amount ? '+' + amount : '';
    if (label) {
      const px = clamp(x + dir * 45, 40, 600),
        py = 194 - (reduced ? 0 : 28 * t),
        w = label.length * 9 + 10;
      C.globalAlpha = clamp(6 * (0.42 - t));
      rect(px - w / 2, py - 10, w, 19, ink);
      textAt(label, px, py, 14, miss ? coral : perfect ? amber : mint);
      C.globalAlpha = 1;
    }
  }
  if (pose?.key === 'power' && pose.t < 0.4 && !reduced) {
    C.strokeStyle = mint;
    C.globalAlpha = 1 - pose.t / 0.4;
    C.lineWidth = 3;
    C.beginPath();
    C.ellipse(320, 233, pose.t * 1160, pose.t * 360, 0, 0, Math.PI * 2);
    C.stroke();
    C.globalAlpha = 1;
  }
}
function heart(x, y, on) {
  const c = on ? coral : '#425772';
  for (const [i, r] of [54, 127, 127, 127, 62, 28, 8].entries())
    for (let n = 0; n < 7; n++) if (r & (64 >> n)) rect(x + n * 2, y + i * 2, 2, 2, c);
  if (on) rect(x + 2, y + 2, 4, 2, '#ffc5a6');
}
const pad = (n) => String(n).padStart(2, '0');
function timecode(sec) {
  let v = Math.floor(sec + 1e-7) % 86400;
  return pad(Math.floor(v / 3600)) + ':' + pad(Math.floor(v / 60) % 60) + ':' + pad(v % 60);
}
const phone = matchMedia('(orientation: portrait)');
function setText(id, value) {
  const e = $(id);
  if (e.textContent !== value) e.textContent = value;
}
function smallHud(clock) {
  setText('phoneLife', '♥'.repeat(g.life) + '♡'.repeat(4 - g.life));
  setText('phoneScore', String(g.points).padStart(6, '0'));
  setText('phoneTime', clock);
  setText('phoneLeft', g.rush ? T('endShort') : Math.max(0, Math.ceil(64 - g.clock - 1e-8)) + ' ' + T('sec'));
  setText('phonePower', g.windows + ' / 6');
  setText('phoneCells', (g.windows === 6 ? CELL : g.charge % CELL) + ' / ' + CELL);
  const meter = $('track');
  if (meter.dataset.charge !== String(g.charge)) {
    meter.dataset.charge = String(g.charge);
    for (let i = 0; i < 6; i++) {
      const fill = clamp(g.charge - i * CELL, 0, CELL);
      meter.children[i].firstElementChild.style.width = (100 * fill) / CELL + '%';
    }
  }
  $('phoneTime').style.color = !g.rush && g.clock >= 52 ? amber : white;
}
function hud() {
  rect(0, 0, 640, 47, '#061221ee');
  rect(0, 46, 640, 1, '#557186');
  rect(0, 47, 640, 2, '#050d19');
  textAt('MIRA', 17, 13, 10, white, 'left');
  for (let i = 0; i < 4; i++) heart(17 + i * 20, 22, i < g.life);
  textAt(T('points'), 112, 13, 10, '#b3cddd', 'left');
  textAt(String(g.points).padStart(6, '0'), 111, 30, 15, white, 'left');
  const clock = timecode((g.rush ? 0 : 86336) + g.clock),
    critical = !g.rush && g.clock >= 52;
  // Keep portrait values ready even if the device rotates during a pause.
  smallHud(clock);
  bitmap(C, clock, 250, 10, 3, 3, critical ? amber : white);
  textAt(
    g.rush ? T('endShort') : T('before') + ' ' + Math.max(0, Math.ceil(64 - g.clock - 1e-8)) + ' ' + T('sec'),
    320,
    38,
    9,
    critical ? amber : mint,
  );
  textAt(T('charge') + '  ' + g.windows + '/6', 439, 13, 10, white, 'left');
  if (g.windows < 6) textAt((g.charge % CELL) + '/' + CELL, 568, 13, 10, mint, 'right');
  for (let i = 0; i < 6; i++) {
    let q = clamp((g.charge - i * CELL) / CELL);
    rect(439 + 22 * i, 22, 19, 13, '#596675');
    rect(440 + 22 * i, 23, 17, 11, '#1a2e41');
    if (q > 0) {
      rect(440 + 22 * i, 23, 17 * q, 11, q === 1 ? amber : mint);
      rect(440 + 22 * i, 23, 17 * q, 2, '#fff6d8');
    }
  }
  if (g.combo >= 2 && g.state === 'combat' && !$('message').textContent) {
    const m = '×' + g.combo;
    textAt(m, 320, 69, 21, amber);
    textAt(T('combo'), 320, 84, 10, white);
  }
}
function drawFrame(t) {
  C.imageSmoothingEnabled = false;
  C.save();
  C.fillStyle = ink;
  C.fillRect(0, 0, 640, 360);
  if (shake > 0 && !reduced)
    C.translate(rnd(Math.sin(t * 313) * shake), rnd(Math.sin(t * 527) * shake * 0.65));
  world(t);
  artists(t);
  if (burn > 0 && !reduced) {
    C.globalAlpha = burn * 0.26;
    rect(0, 0, 640, 360, flash);
    C.globalAlpha = 1;
  }
  C.restore();
  hud();
  if (screen === 'count') {
    rect(0, 48, 640, 260, '#03112690');
    textAt(T('ready'), 320, 117, phone.matches ? 18 : 14, white);
    const n = Math.ceil(countdown / 0.55);
    bitmap(C, String(n), 296, 140, 9, 9, amber);
    textAt(T('startTip'), 320, 237, phone.matches ? 16 : 13, mint);
  }
}
