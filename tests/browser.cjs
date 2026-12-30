// End-to-end, wall-clock play. Only public UI signals and real browser inputs.
const { chromium, webkit, firefox } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const site = pathToFileURL(path.resolve(__dirname, '../dist/index.html')).href;
const out = path.resolve(__dirname, '../test-results');
const name = process.argv[2] || 'chrome',
  strategy = process.argv[3] || 'gold';
const mobile = strategy === 'early',
  lang = mobile ? 'en' : 'ru';
fs.mkdirSync(out, { recursive: true });
async function verify() {
  const engine = { chrome: chromium, chromium, webkit, firefox }[name];
  const browser = await engine.launch({
    channel: name === 'chrome' ? 'chrome' : undefined,
    executablePath: process.env.TEST_BROWSER_PATH,
  });
  console.log(name, browser.version(), strategy);
  try {
    const viewport = mobile ? { width: 390, height: 844 } : { width: 1280, height: 720 };
    const page = await browser.newPage({
      viewport,
      offline: true,
      hasTouch: mobile,
      isMobile: mobile && name !== 'firefox',
    });
    const errors = [],
      http = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) http.push(r.url());
    });
    const $ = (s) => page.locator('#' + s);
    const snap = (s) => page.screenshot({ path: path.join(out, name + '-' + strategy + '-' + s + '.png') });
    const press = (k) => page.keyboard.press(k);
    const hit = async (id) => (mobile ? $(id).tap() : $(id).click());
    await page.goto(site);
    await page.waitForFunction(() => document.getElementById('start').innerText.length);
    assert(await $('survival').isDisabled());
    if (mobile) await hit('lang');
    await snap('menu');
    await hit('how');
    await snap('rules');
    await hit('yes');
    await hit('pause');
    await snap('pause');
    await hit('yes');
    await $('left').waitFor({ state: 'visible' });
    await page.waitForSelector('#left.ready');
    await snap('first');
    const start = Date.now();
    let armorPrompt = false;
    let strikes = 0,
      spent = false,
      lastShot = 0;
    while (Date.now() - start < 85000) {
      const [zone, power, done, hint] = await page.evaluate(
        (cls) => [
          document.querySelector('.zone.' + cls)?.id,
          !!document.querySelector('#pulse.live'),
          !!document.querySelector('#stage.ended'),
          document.querySelector('#message').textContent,
        ],
        mobile ? 'ready' : 'gold',
      );
      if (done) break;
      if (!armorPrompt && /Броня|Armor/.test(hint)) {
        armorPrompt = true;
        await snap('heavy');
      }
      if (mobile && power && !spent && !zone) {
        await page.touchscreen.tap(195, Math.round((await $('pulse').boundingBox()).y + 20));
        spent = (await $('message').innerText()).includes('Discharge');
        if (spent) await snap('pulse');
      } else if (zone) {
        const left = zone === 'left';
        if (mobile)
          await page.touchscreen.tap(
            left ? 74 : 310,
            Math.round((await page.locator('#' + zone + ' b').boundingBox()).y + 20),
          );
        else if (strikes % 4 === 2) await page.mouse.click(left ? 200 : 1080, 460);
        else await press(strikes % 2 ? (left ? 'a' : 'd') : left ? 'ArrowLeft' : 'ArrowRight');
        strikes++;
        await page.waitForTimeout(125);
      } else await page.waitForTimeout(15);
      if (strikes && strikes % 23 === 0 && lastShot !== strikes) {
        lastShot = strikes;
        await snap('hit' + strikes);
      }
    }
    const duration = (Date.now() - start) / 1000;
    await page.waitForTimeout(2040);
    await snap('departure');
    await $('headline').waitFor({ state: 'visible', timeout: 5500 });
    await snap('result');
    const title = await $('headline').innerText(),
      result = await $('copy').innerText();
    console.log({ duration, strikes, spent, title, result, errors, http });
    assert.equal(title, mobile ? 'The tram is rolling!' : 'Город снова сияет!');
    assert(result.includes('00:01:04'));
    assert(!mobile || spent);
    await hit('no');
    assert(await $('survival').isEnabled());
    const best = await $('topScore').innerText();
    await page.reload();
    await page.waitForSelector('#survival:enabled');
    assert.equal(await $('topScore').innerText(), best);
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    await hit('survival');
    await page.waitForSelector('#left.ready');
    await snap('depot');
    await press('a');
    await page.waitForSelector('#right.ready');
    await press('a');
    await snap('miss');
    await page.waitForSelector('#right.gold');
    await page.waitForTimeout(390);
    await snap('damage');
    await page.waitForSelector('#modal:not([hidden])', { timeout: 12000 });
    await snap('loss');
    assert.equal(await $('headline').innerText(), mobile ? 'Shift over' : 'Смена окончена');
    await press('Enter');
    await $('play').waitFor({ state: 'visible' });
    await press('p');
    await $('modal').waitFor({ state: 'visible' });
    await press('Escape');
    assert(await $('modal').isHidden());
    await page.reload();
    await page.waitForSelector('#survival:enabled');
    assert(Number(await $('endScore').innerText()) > 0);
    assert.equal(await $('topScore').innerText(), best);
    assert.deepEqual(http, []);
    assert.deepEqual(errors, []);
    console.log('PASS', name, strategy, 'offline, record, unlock, endless defeat, replay and pause');
  } finally {
    await browser.close();
  }
}
verify().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
