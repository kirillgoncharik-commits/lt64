// Measure the actual Web Audio output of the game's synth without a sound device.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ offline: true });
    const synth = fs.readFileSync(path.resolve(__dirname, '../src/sound.js'), 'utf8');
    await page.addScriptTag({ content: synth + '\nconst prefs={audio:true};' });
    const levels = await page.evaluate(async () => {
      const rate = 44100;
      // Route the synthesizer into offline buffers for deterministic timing.
      window.AudioContext = class extends OfflineAudioContext {
        constructor() {
          super(1, rate * 2, rate);
        }
        get state() {
          return 'running';
        }
      };
      const levels = {};
      for (const event of [
        'count',
        'go',
        'warn',
        'miss',
        'strike',
        'armor',
        'perfect',
        'damage',
        'empty',
        'lamp',
        'pulse',
        'loss',
        'city',
        'tram',
        'boom',
        'music',
        'stopped',
        'muted',
      ]) {
        const track = new Soundtrack();
        track.unlock();
        prefs.audio = event !== 'muted';
        if (event === 'music') track.music({ clock: 56, pressure: 0.9 });
        else track.fx(['muted', 'stopped'].includes(event) ? 'city' : event);
        if (event === 'stopped') track.stop();
        const pcm = (await track.ctx.startRendering()).getChannelData(0);
        let max = 0;
        for (const sample of pcm) max = Math.max(max, Math.abs(sample));
        levels[event] = +max.toFixed(5);
      }
      return levels;
    });
    console.log(levels);
    for (const [name, peak] of Object.entries(levels)) {
      if (['muted', 'stopped'].includes(name)) assert.equal(peak, 0, name);
      else assert(peak > 0.001 && peak < 1, name);
    }
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
