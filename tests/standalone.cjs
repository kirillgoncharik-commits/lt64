// Standalone script integration test. Node, no browser or network.
// Optional --render <out-dir> uses @napi-rs/canvas for captured frames.
const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict'),
  path = require('node:path');
const page = fs.readFileSync(path.resolve(__dirname, '../dist/index.html'), 'utf8');
const js = page.match(/<script>([\s\S]+?)<\/script>/)[1],
  out = process.argv[2] === '--render' ? process.argv[3] : '';
let render = !!out,
  cv = out ? require('@napi-rs/canvas') : null;
if (out) fs.mkdirSync(out, { recursive: true });
assert(!/<(link|img|script)[^>]+(src|href)=["']https?:/.test(page));
const noop = () => {},
  fake = { createRadialGradient: () => ({ addColorStop: noop }) },
  nodes = {},
  listeners = {},
  memory = {},
  pool = {};
let t = 0,
  raf,
  loaded = 0,
  errors = [];
class Elem {
  constructor(id) {
    Object.assign(this, {
      id,
      style: {},
      dataset: {},
      children: id === 'track' ? Array.from({ length: 6 }, () => ({ firstElementChild: { style: {} } })) : [],
      clientWidth: 1024,
      clientHeight: 660,
      offsetWidth: 52,
      tagName: 'BUTTON',
      classList: { add: noop, remove: noop, toggle: noop },
    });
    this.hidden = ['modal', 'play'].includes(id);
  }
  focus() {
    doc.activeElement = this;
  }
  setAttribute(k, v) {
    this[k] = v;
  }
  getContext() {
    const w = this.id === 'arena' ? 640 : 352,
      h = this.id === 'arena' ? 360 : 100;
    const real = cv ? (pool[this.id] = cv.createCanvas(w, h)).getContext('2d') : fake;
    return new Proxy(fake, {
      get(o, k) {
        if (k === 'canvas') return real.canvas || {};
        if (!render || !cv) return o[k] ?? noop;
        let r = real[k];
        return typeof r === 'function' ? r.bind(real) : r;
      },
      set(o, k, v) {
        if (render && cv) real[k] = v;
        return true;
      },
    });
  }
  querySelector(k) {
    return nodes[k];
  }
}
for (const m of page.matchAll(/ id="([\w-]+)"/g)) nodes[m[1]] = new Elem(m[1]);
for (const k of ['header', 'footer', 'muteInside']) nodes[k] = new Elem(k);
const labels = Array.from(page.matchAll(/data-t="([a-zA-Z]+)"/g), (m) => ({ dataset: { t: m[1] } }));
let portrait = false;
let doc = {
  getElementById: (k) => {
    assert(nodes[k], k);
    return nodes[k];
  },
  documentElement: {},
  body: {},
  querySelector: (k) => nodes[k],
  querySelectorAll: () => labels,
  addEventListener: (k, f) => (listeners[k] = f),
  fullscreenEnabled: true,
};
function Synth() {
  this.currentTime = 0.5;
  this.state = 'running';
  this.sampleRate = 22050;
  this.createBuffer = () => ({ getChannelData: () => new Float32Array(1024) });
  let ch = { linearRampToValueAtTime: noop, exponentialRampToValueAtTime: noop, setValueAtTime: noop };
  this.createGain =
    this.createOscillator =
    this.createBiquadFilter =
    this.createBufferSource =
    this.createDynamicsCompressor =
      () => ({
        connect: noop,
        disconnect: noop,
        start: noop,
        stop: noop,
        frequency: ch,
        gain: ch,
        Q: ch,
        ratio: ch,
        threshold: ch,
      });
}
const env = {
  Image: cv
    ? cv.Image
    : class {
        set src(url) {
          assert(url.startsWith('data:image/'));
          loaded++;
          this.onload();
        }
      },
  window: { AudioContext: Synth, addEventListener: (k, f) => (listeners[k] = f) },
  document: doc,
  performance: { now: () => t },
  localStorage: { setItem: (k, v) => (memory[k] = v), getItem: (k) => memory[k] },
  requestAnimationFrame: (f) => (raf = f),
  innerWidth: 1200,
  matchMedia: (q) => ({
    get matches() {
      return portrait && q.includes('portrait');
    },
  }),
  console: { ...console, error: (e) => errors.push(e) },
};
env.Math = Object.create(Math);
let rng = 0x987caf;
env.Math.random = () => {
  rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
  return rng / 4294967296;
};
const ctx = vm.createContext(env);
vm.runInContext(js, ctx);
let frame = (ms = 1000 / 60) => {
  t += ms;
  raf(t);
};
let key = (code, repeat = false) => listeners.keydown({ code, repeat, target: {}, preventDefault: noop });
let shoot = (k) => nodes[k].onpointerdown({ button: 0, preventDefault: noop });
let img = (k) => {
  if (cv) {
    render = true;
    frame();
    fs.writeFileSync(
      path.join(out, k + '.png'),
      pool[k === 'title' ? 'title' : 'arena'].toBuffer('image/png'),
    );
    render = false;
  }
};
const waitReady = async () => {
  for (let i = 0; i < 1500 && !raf && !errors.length; i++)
    await new Promise((resolve) => setTimeout(resolve, 5));
};
async function main() {
  await waitReady();
  assert.deepEqual(errors, []);
  assert(raf, 'init');
  assert(nodes.play.hidden);
  img('title');
  assert(labels.every((e) => e.textContent && e.textContent !== e.dataset.t));
  nodes.sound.onclick();
  assert.equal(nodes.speaker.href, '#i-off');
  nodes.lang.onclick();
  assert.equal(doc.documentElement.lang, 'en');
  assert.equal(labels.find((e) => e.dataset.t === 'start').textContent, 'Start shift');
  assert(labels.every((e) => e.textContent && e.textContent !== e.dataset.t));
  nodes.lang.onclick();
  nodes.sound.onclick();
  assert.equal(nodes.speaker.href, '#i-audio');
  nodes.how.onclick();
  assert(!nodes.modal.hidden);
  nodes.yes.onclick();
  assert(!nodes.play.hidden);
  img('count');
  for (let i = 0; i < 50; i++) frame(100);
  img('threat');
  listeners.blur();
  assert(!nodes.modal.hidden);
  const label = nodes.headline.textContent;
  for (let i = 0; i < 800; i++) frame(100);
  assert.equal(nodes.headline.textContent, label);
  nodes.yes.onclick();
  assert(nodes.modal.hidden);
  for (let i = 0; i < 100; i++) frame(100);
  assert(!nodes.modal.hidden);
  assert.equal(nodes.headline.textContent, 'Смена окончена');
  assert(nodes.survival.disabled);
  nodes.yes.onclick();
  key('Space', true);
  for (let i = 0; i < 19; i++) frame(100);
  shoot('pulse');
  assert(nodes.message.textContent.includes('окно'));
  nodes.pause.onclick();
  nodes.no.onclick();
  nodes.yes.onclick();
  nodes.yes.onclick();
  assert(nodes.modal.hidden);
  assert(!nodes.play.hidden);
  // Play through the public controls by observing the prompts on the buttons.
  let lamps = 0,
    attacks = 0;
  for (let k of ['left', 'right']) {
    let cl = nodes[k].classList;
    cl.toggle = (name, v) => {
      cl[name] = v;
    };
  }
  nodes.pulse.classList.toggle = (name, v) => {
    if (v) lamps++;
  };
  for (let i = 0; i < 4400 && nodes.modal.hidden; i++) {
    frame();
    for (let k of ['left', 'right'])
      if (nodes[k].classList.gold) {
        if (i % 2) shoot(k);
        else key(k === 'left' ? 'KeyA' : 'KeyD');
        attacks++;
      }
    if (i === 81) img('first');
    if (i === 1611) img('middle');
    if (i === 3163) img('last');
    if (i === 3900) img('departure');
    if (i === 3970) img('lights');
  }
  assert.equal(nodes.headline.textContent, 'Город снова сияет!');
  assert(lamps > 0);
  assert(nodes.copy.innerHTML.includes('6 / 6'));
  nodes.no.onclick();
  assert(!nodes.survival.disabled);
  nodes.survival.onclick();
  for (let i = 0; i < 30; i++) frame(100);
  img('endless');
  key('KeyP');
  assert(!nodes.modal.hidden);
  nodes.no.onclick();
  nodes.no.onclick();
  assert(nodes.play.hidden);
  assert.deepEqual(errors, []);
  // Reload the game bundle. Keep only the profile, as a browser reload would do.
  const oldRecord = JSON.parse(Object.values(memory)[0]).night;
  doc.activeElement = null;
  raf = null;
  portrait = true;
  vm.runInContext(js, ctx);
  await waitReady();
  assert(raf);
  assert.deepEqual(errors, []);
  assert.equal(nodes.topScore.textContent, String(oldRecord).padStart(6, '0'));
  assert(!nodes.survival.disabled);
  key('Enter');
  frame(10);
  assert.equal(nodes.phoneLife.textContent, '♥♥♥♥');
  assert.equal(nodes.phoneTime.textContent, '23:58:56');
  doc.hidden = true;
  listeners.visibilitychange();
  assert(!nodes.modal.hidden);
  doc.hidden = false;
  listeners.visibilitychange();
  assert(!nodes.modal.hidden);
  key('Escape');
  // Follow the earliest teal signal instead of waiting for gold.
  let earlyHits = 0,
    spent = false;
  for (let i = 0; i < 4400 && nodes.modal.hidden; i++) {
    frame();
    if (!spent && nodes.phonePower.textContent === '1 / 6') {
      key('Space');
      if (nodes.message.textContent.includes('Разряд!')) spent = true;
    }
    for (let k of ['left', 'right'])
      if (nodes[k].classList.ready && i % 10 === 0) {
        shoot(k);
        earlyHits++;
      }
  }
  assert(spent);
  assert(earlyHits > 30);
  assert.equal(nodes.headline.textContent, 'Трамвай ушёл в рейс!');
  assert.equal(nodes.phoneTime.textContent, '00:00:00');
  assert.equal(JSON.parse(Object.values(memory)[0]).night, oldRecord);
  nodes.no.onclick();
  nodes.lang.onclick();
  // Local file mode can restrict storage or audio. Both features are optional.
  env.localStorage = {
    getItem() {
      throw Error('blocked');
    },
    setItem() {
      throw Error('blocked');
    },
  };
  env.window.AudioContext = null;
  raf = null;
  vm.runInContext(js, ctx);
  await waitReady();
  assert(raf);
  assert(nodes.survival.disabled);
  assert.equal(nodes.topScore.textContent, '000000');
  assert(nodes.version.textContent.includes('закрытия'));
  nodes.start.onclick();
  for (let i = 0; i < 120; i++) frame(100);
  assert.equal(nodes.headline.textContent, 'Смена окончена');
  assert.deepEqual(errors, []);
  console.log(
    'Reload · records · portrait HUD · hidden tab · discharge · normal finale · blocked storage · missing audio',
    earlyHits,
  );
  console.log(
    'Ready · RU/EN · rules · countdown · input · pause · empty pulse · death · replay · full-power finale · endless unlocked · quit',
    attacks,
    JSON.stringify(memory),
  );
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
