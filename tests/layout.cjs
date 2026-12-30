// Offline browser smoke tests. Orientation changes use browser viewport emulation.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const name = process.argv[2] || 'chrome';
const pw = require('playwright');
const sizes = [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [768, 1024],
  [568, 320],
  [667, 375],
  [844, 390],
  [1024, 768],
  [1280, 720],
  [1440, 900],
];
const out = path.resolve(__dirname, '../test-results');
fs.mkdirSync(out, { recursive: true });
const url = pathToFileURL(path.resolve(__dirname, '../dist/index.html')).href;
async function check() {
  const browser = await pw[name === 'chrome' ? 'chromium' : name].launch({
    channel: name === 'chrome' ? 'chrome' : undefined,
    executablePath: process.env.TEST_BROWSER_PATH,
  });
  try {
    console.log(name, browser.version());
    const page = await browser.newPage({ hasTouch: true, offline: true, reducedMotion: 'reduce' });
    const failures = [],
      errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(8000);
    let size;
    async function audit(label, selectors, pairs) {
      const issues = await page.evaluate(
        ({ selectors, pairs }) => {
          const rect = (sel) => document.querySelector(sel).getBoundingClientRect();
          const failures = [];
          for (const sel of selectors) {
            const b = rect(sel);
            if (
              b.x < -0.5 ||
              b.y < -0.5 ||
              b.right > innerWidth + 0.5 ||
              b.bottom > innerHeight + 0.5 ||
              b.height <= 0
            )
              failures.push(sel + ' offscreen');
          }
          for (const [a, b] of pairs) {
            const x = rect(a),
              y = rect(b);
            if (
              x.height &&
              y.height &&
              x.right > y.left + 0.5 &&
              x.left < y.right - 0.5 &&
              x.top < y.bottom - 0.5 &&
              x.bottom > y.top + 0.5
            )
              failures.push(a + ' overlaps ' + b);
          }
          return failures;
        },
        { selectors, pairs },
      );
      if (issues.length) {
        failures.push({ size, label, issues });
        await page.screenshot({ path: path.join(out, name + '-' + size + '-' + label + '.png') });
      }
    }
    await page.goto(url);
    await page.waitForFunction(() => document.getElementById('start').innerText.length);
    const tap = (id) => page.locator('#' + id).tap();
    const press = (k) => page.keyboard.press(k);
    for (const [width, height] of sizes) {
      size = width + 'x' + height;
      await page.setViewportSize({ width, height });
      for (const locale of ['ru', 'en']) {
        await audit(
          'menu-' + locale,
          ['.brand', 'nav', '#menu', '#how', '#start', '#survival', '#unlockText', 'footer'],
          [
            ['.brand', 'nav'],
            ['header', '#menu'],
            ['#menu', 'footer'],
            ['#version', '#topScore'],
          ],
        );
        await tap('how');
        await audit(
          'rules-' + locale,
          ['#headline', '#copy', '#yes', '#no', '#close'],
          [
            ['#close', '#tag'],
            ['#close', '#headline'],
            ['#copy', '#yes'],
          ],
        );
        await tap('close');
        await tap('lang');
      }
    }
    assert.equal(await page.locator('#rain').isVisible(), false);
    await tap('sound');
    assert.equal(await page.locator('#speaker').getAttribute('href'), '#i-off');
    await press('Enter');
    await page.waitForSelector('#play:visible');
    for (const [width, height] of sizes) {
      size = width + 'x' + height;
      await page.setViewportSize({ width, height });
      const portrait = width < height;
      await audit(
        'play',
        [
          '#pause',
          '#left b',
          '#right b',
          '#pulse',
          ...(portrait ? ['#phonePower', '#phoneScore', '#phoneTime'] : []),
        ],
        [
          ['#left b', '#pulse'],
          ['#right b', '#pulse'],
          ['#phonePower', '#pause'],
          ['#phonePower', '#phoneTime'],
        ],
      );
    }
    console.log('layout', JSON.stringify(failures));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForSelector('#left.ready');
    await page.keyboard.down('a');
    await page.waitForFunction(() => document.getElementById('phoneScore').innerText === '000100');
    const score = await page.locator('#phoneScore').innerText();
    await page.waitForTimeout(200);
    await page.keyboard.down('a');
    await page.keyboard.up('a');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await page.waitForSelector('#modal:visible');
    const time = await page.locator('#phoneTime').innerText();
    await page.waitForTimeout(1300);
    assert.equal(await page.locator('#phoneTime').innerText(), time);
    assert.equal(await page.locator('#phoneScore').innerText(), score);
    await tap('muteInside');
    await press('Escape');
    await page.waitForSelector('#right.ready');
    await page.touchscreen.tap(295, 610);
    await page.waitForTimeout(340);
    await page.waitForSelector('#left.ready');
    await page.keyboard.press('ArrowLeft');
    // A repeated keydown or delayed compatibility click would break the combo.
    await page.waitForFunction(() => Number(document.getElementById('phoneScore').innerText) >= 324);
    assert.equal(await page.locator('#phoneScore').innerText(), '000324');
    await press('Space');
    await page.waitForSelector('#message:visible');
    assert.match(await page.locator('#message').innerText(), /окно/);
    await page.waitForSelector('#right.ready');
    await page.evaluate(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD', key: 'в', bubbles: true }));
    });
    await page.waitForFunction(() => document.getElementById('phoneScore').innerText === '000448');
    await press('m');
    await press('p');
    await tap('no');
    await tap('no');
    assert.equal(await page.locator('#speaker').getAttribute('href'), '#i-off');
    assert.deepEqual(errors, []);
    assert.deepEqual(failures, []);
    console.log(
      'PASS 11 viewports × RU/EN, rotation, pause, physical codes, repeat, touch, sound, reduced motion',
    );
  } finally {
    await browser.close();
  }
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
