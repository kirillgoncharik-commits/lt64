const $ = (name) => document.getElementById(name);
const copy = {
  date: ['Адриатика  ·  31 декабря 1986', 'Adriatic coast  ·  Dec 31, 1986'],
  intro: [
    '64 секунды до полуночи.\nЗащити трамвай и верни городу свет.',
    '64 seconds to midnight.\nDefend the tram and light up the city.',
  ],
  start: ['Начать смену', 'Start shift'],
  how: ['Как играть', 'How to play'],
  infinite: ['Бесконечная смена', 'Endless shift'],
  locked: ['После первой победы', 'Win a shift to unlock'],
  best: ['Рекорд', 'High score'],
  points: ['ОЧКИ', 'SCORE'],
  combo: ['СЕРИЯ', 'COMBO'],
  before: ['ОСТАЛОСЬ', 'TIME LEFT'],
  sec: ['С', 'S'],
  charge: ['ЗАРЯД', 'CHARGE'],
  left: ['Удар слева', 'Strike left'],
  right: ['Удар справа', 'Strike right'],
  pulse: ['Разряд', 'Discharge'],
  space: ['Пробел', 'Space'],
  pause: ['Пауза', 'Pause'],
  endShort: ['БЕЗ КОНЦА', 'ENDLESS'],
  ready: ['МИРА, ПРИГОТОВЬСЯ', 'GET READY, MIRA'],
  startTip: ['Бей со стороны метки над врагом!', 'Strike on the side with a signal!'],
  guide: ['Жди метку над противником', 'Watch for the marker over the enemy'],
  clock: ['ЧАСЫ', 'CLOCK'],
  miss: ['Промах', 'Miss'],
  second: ['Ещё удар!', 'Strike again!'],
  lastWave: ['Последние 12 секунд!', 'Final 12 seconds!'],
  nowL: ['Бей слева!', 'Strike left!'],
  nowR: ['Бей справа!', 'Strike right!'],
  gold: ['Золотая метка даёт двойной заряд', 'Gold marker gives double charge'],
  double: ['Броня ×2! Бей по каждой метке', 'Armor ×2! Strike on each signal'],
  staff: ['Берегись длинного замаха', 'Watch the long reach'],
  powered: ['Одно окно даёт разряд', 'One lit window powers a discharge'],
  spent: ['Разряд!  −1 окно', 'Discharge!  −1 window'],
  low: ['Нужно одно полное окно', 'Light one window first'],
  over: ['Выстоять до полуночи', 'Hold out until midnight'],
  congrats: ['С Новым годом!', 'Happy New Year!'],
  soundOn: ['Включить звук', 'Enable sound'],
  soundOff: ['Выключить звук', 'Mute sound'],
  full: ['На весь экран', 'Fullscreen'],
  exitFull: ['Свернуть', 'Exit fullscreen'],
  close: ['Закрыть', 'Close'],
  back: ['В меню', 'Main menu'],
  resume: ['Продолжить', 'Resume'],
  again: ['Ещё раз', 'Try again'],
  paused: ['Смена на паузе', 'Shift paused'],
  pauseText: [
    'Время остановлено. Продолжи с того же момента или вернись в меню.',
    'The clock is stopped. Resume the fight or return to the menu.',
  ],
  quit: ['Закончить текущий забег?', 'Leave the current run?'],
  quitTxt: [
    'Вернувшись в меню, ты начнёшь следующую смену с нуля.',
    'Returning to the menu ends this attempt.',
  ],
  cancel: ['Остаться', 'Stay'],
  loss: ['Смена окончена', 'Shift over'],
  city: ['Город снова сияет!', 'The city shines again!'],
  tram: ['Трамвай ушёл в рейс!', 'The tram is rolling!'],
  cityTxt: [
    'Все шесть окон горят. Город встречает 1987 год при свете.',
    'All six windows are lit. The city welcomes 1987 in the light.',
  ],
  tramTxt: [
    'Мира защитила трамвай. Зажги все шесть окон к полуночи, чтобы увидеть салют.',
    'Mira saved the tram. Light all six windows by midnight to see the fireworks.',
  ],
  lossTxt: [
    'Враг с меткой ×2 требует двух нажатий. Разряд освобождает обе стороны.',
    'Enemies marked ×2 need two strikes. Discharge clears both sides.',
  ],
  late: [
    'Ранний удар безопаснее. Дождись бирюзовой метки и нажми один раз.',
    'Strike early for safety. Wait for the blue marker, then tap once.',
  ],
  result: ['Очки', 'Score'],
  longest: ['Лучшая серия', 'Best combo'],
  lights: ['Окна', 'Windows'],
  time: ['Время', 'Time'],
  record: ['Новый рекорд', 'New high score'],
  free: ['Открыта бесконечная смена', 'Endless shift unlocked'],
  rule1: [
    'Бей со стороны метки. Нажми <strong>A или D</strong>, стрелку или коснись нужной половины экрана. Промах сбросит серию.',
    'Strike on the marked side. Press <strong>A or D</strong>, use the arrow keys or tap that half of the screen. A miss breaks your combo.',
  ],
  rule2: [
    'Бирюзовая метка даёт <strong>1 заряд</strong>, золотая даёт <strong>2</strong>. Для брони ×2 нажми дважды. У Миры четыре жизни.',
    'A teal marker gives <strong>1 charge</strong>, gold gives <strong>2</strong>. Strike twice to break ×2 armor. Mira has four lives.',
  ],
  rule3: [
    '<strong>Пробел или молния</strong> сметает всех врагов за одно окно. Для него нужно 20 единиц заряда.',
    '<strong>Space or the bolt</strong> clears the screen for one lit window. Each window holds 20 charge.',
  ],
  rule4: [
    'Выстой <strong>64 секунды</strong>, чтобы отправить трамвай. Сохрани все шесть окон к полуночи, и над городом вспыхнет салют.',
    'Survive for <strong>64 seconds</strong> to send the tram out. Keep all six windows lit until midnight for fireworks.',
  ],
  noStore: ['Рекорды доступны до закрытия игры', 'Scores are available for this session only'],
};
const storeKey = GAME_ID + ':1';
let prefs = { night: 0, endless: 0, unlocked: false, lang: 0, audio: true },
  canStore = true;
try {
  const p = JSON.parse(localStorage.getItem(storeKey) || '{}') || {};
  for (let k of ['night', 'endless']) if (Number.isSafeInteger(p[k]) && p[k] > 0) prefs[k] = p[k];
  prefs.lang = Number(p.lang === 1);
  prefs.audio = p.audio !== false;
  prefs.unlocked = p.unlocked === true;
} catch {
  canStore = false;
}
function persist() {
  try {
    localStorage.setItem(storeKey, JSON.stringify(prefs));
  } catch {
    canStore = false;
  }
}
function T(id) {
  return copy[id]?.[prefs.lang] || id;
}
function attr(id, label) {
  $(id).setAttribute('aria-label', T(label));
  $(id).title = T(label);
}
function updateStrings() {
  document.documentElement.lang = prefs.lang ? 'en' : 'ru';
  document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = T(el.dataset.t)));
  $('lang').textContent = prefs.lang ? 'RU' : 'EN';
  $('lang').setAttribute('aria-label', prefs.lang ? 'Русский' : 'English');
  $('speaker').setAttribute('href', prefs.audio ? '#i-audio' : '#i-off');
  attr('sound', prefs.audio ? 'soundOff' : 'soundOn');
  attr('full', document.fullscreenElement ? 'exitFull' : 'full');
  attr('close', 'close');
  attr('pause', 'pause');
  attr('arena', 'over');
  $('survival').disabled = !prefs.unlocked;
  $('unlockText').hidden = prefs.unlocked;
  $('lockIcon').setAttribute('href', prefs.unlocked ? '#i-play' : '#i-lock');
  $('topScore').textContent = String(prefs.night).padStart(6, '0');
  $('endBest').hidden = !prefs.unlocked;
  $('endScore').textContent = String(prefs.endless).padStart(6, '0');
  $('version').classList.toggle('warning', !canStore);
  $('version').textContent = canStore ? 'v' + VERSION : T('noStore');
}
let screen = 'boot',
  previous = '',
  mode = 'night',
  g = null,
  countdown = 0,
  endAge = 0,
  elapsed = 0,
  wasBest = false,
  newly = false,
  seen = new Set(),
  hintUntil = 0;
const audio = new Soundtrack();
const images = {};
function prep() {
  const entries = Object.entries(artData).map(
    ([key, url]) =>
      new Promise((ok, no) => {
        let img = (images[key] = new Image());
        img.onload = ok;
        img.onerror = no;
        img.src = url;
      }),
  );
  return Promise.all(entries);
}
function hint(id, life = 1.2) {
  $('message').textContent = id ? T(id) : '';
  hintUntil = elapsed + life;
}
function tipOnce(id, life = 1.4) {
  if (!seen.has(id)) {
    seen.add(id);
    hint(id, life);
  }
}
let callback = null,
  backAction = null;
function showDialog(label, head, body, act, action, other, otherAction, closing = otherAction) {
  $('modal').hidden = false;
  $('tag').textContent = label;
  $('headline').textContent = head;
  $('copy').innerHTML = body;
  $('yes').textContent = act;
  $('no').textContent = other;
  $('yes').onclick = action;
  $('no').onclick = otherAction;
  $('close').onclick = closing;
  callback = action;
  backAction = closing;
  $('menu').inert =
    $('play').inert =
    $('game').querySelector('header').inert =
    $('game').querySelector('footer').inert =
      true;
  $('yes').focus({ preventScroll: true });
  $('modal').scrollTop = 0;
  $('copy').scrollTop = 0;
}
function hideDialog() {
  $('modal').hidden = true;
  $('menu').inert =
    $('play').inert =
    $('game').querySelector('header').inert =
    $('game').querySelector('footer').inert =
      false;
  callback = backAction = null;
}
function home() {
  audio.stop();
  hideDialog();
  screen = 'home';
  g = null;
  resetVisual();
  hint(null);
  $('game').className = 'home';
  $('play').hidden = true;
  $('menu').hidden = false;
  for (let e of [$('cover'), $('rain'), document.querySelector('header'), document.querySelector('footer')])
    e.hidden = false;
  updateStrings();
  rainFrame(elapsed);
}
function rules() {
  audio.unlock();
  audio.fx('tap');
  screen = 'rules';
  showDialog(
    'LAST TRAM 64 MIDNIGHT',
    T('how'),
    '<ul>' + [1, 2, 3, 4].map((n) => '<li>' + T('rule' + n) + '</li>').join('') + '</ul>',
    T('start'),
    () => begin('night'),
    T('back'),
    home,
  );
}
function begin(which) {
  if (which === 'endless' && !prefs.unlocked) return;
  mode = which;
  hideDialog();
  resetVisual();
  $('game').className = 'running';
  $('play').hidden = false;
  $('menu').hidden = true;
  for (let e of [$('cover'), $('rain'), document.querySelector('header'), document.querySelector('footer')])
    e.hidden = true;
  $('stage').classList.remove('ended');
  g = new Shift(mode, Math.floor(Math.random() * 4294967295), react);
  $('phoneClockLabel').textContent = T(g.rush ? 'time' : 'clock').toUpperCase();
  countdown = 1.65;
  endAge = 0;
  screen = 'count';
  elapsed = 0;
  seen = new Set();
  hint(null);
  newly = wasBest = false;
  lastFrame = performance.now();
  audio.unlock();
  audio.stop();
  audio.step = 0;
  audio.fx('count');
  uiSignals();
  drawFrame(elapsed);
}
function pause() {
  if (!['count', 'fight', 'finale'].includes(screen)) return;
  previous = screen;
  audio.stop();
  screen = 'paused';
  pausedDialog();
}
function pausedDialog() {
  const music =
    '<button id="muteInside" style="color:var(--amber);min-height:36px">' +
    T(prefs.audio ? 'soundOff' : 'soundOn') +
    '</button>';
  showDialog(
    'LAST TRAM 64 MIDNIGHT',
    T('paused'),
    '<p>' + T('pauseText') + '</p>' + music,
    T('resume'),
    resume,
    T('back'),
    askExit,
    resume,
  );
  $('muteInside').onclick = () => {
    toggleAudio();
    audio.stop();
    pausedDialog();
  };
}
function resume() {
  hideDialog();
  screen = previous;
  lastFrame = performance.now();
  audio.unlock();
  audio.fx('tap');
}
function askExit() {
  showDialog(
    T('paused'),
    T('quit'),
    '<p>' + T('quitTxt') + '</p>',
    T('cancel'),
    pausedDialog,
    T('back'),
    home,
    pausedDialog,
  );
}
function results() {
  screen = 'result';
  let status = g.state,
    reason = status === 'loss' ? (g.clock < 15 ? 'late' : 'lossTxt') : status + 'Txt';
  const cells = [
    ['result', g.points],
    ['time', timecode(g.clock)],
    ['longest', g.maxCombo],
    ['lights', g.windows + ' / 6'],
  ];
  if (g.rush) cells.push(['best', prefs.endless]);
  const info = [wasBest ? T('record') : '', newly ? T('free') : ''].filter(Boolean);
  const msg =
    '<p>' +
    T(reason) +
    '</p>' +
    cells.map(([l, v]) => '<div class="row"><span>' + T(l) + '</span><b>' + v + '</b></div>').join('') +
    (info.length ? '<p class="fine">' + info.join(' · ') + '</p>' : '');
  showDialog(
    g.rush ? T('infinite') : status === 'loss' ? timecode(86336 + g.clock) : '01.01.1987  ·  00:00:00',
    T(status),
    msg,
    T('again'),
    () => begin(mode),
    T('back'),
    home,
  );
}
function react(name, d) {
  const dir = d.side || g.face,
    x = 320 + dir * (d.dist || 71);
  if (name === 'strike') {
    const key = d.f.hp
      ? 'cross'
      : d.f.kind === 'heavy' || g.combo % 3 === 0
        ? 'kick'
        : g.combo % 2 === 0
          ? 'cross'
          : 'jab';
    const reach = { jab: 78, cross: 88, kick: 104 }[key];
    pose = { t: 0.026, key, life: 0.213, step: clamp(d.dist - reach + 10, -4, 68) };
    if (!d.f.hp) launch(d.f, d.dist, d.perfect ? 1.28 : 0.85);
    effect(
      d.f.hp ? 'fxArmor' : d.perfect ? 'fxBig' : 'fxHit',
      x - dir * 17,
      BASE - 51,
      0.17,
      d.perfect ? 2.3 : 2,
      dir,
    );
    burst(x - dir * 13, BASE - 48, dir, d.perfect ? 17 : 9, d.perfect ? amber : mint);
    shake = d.perfect ? 3 : 1.2;
    freeze = d.perfect ? 0.042 : 0.021;
    audio.fx(d.f.hp ? 'armor' : d.perfect ? 'perfect' : 'strike');
    impact = { t: 0, x, dir, perfect: d.perfect, armor: !!d.f.hp, amount: d.amount };
    if (d.lamp) {
      audio.fx('lamp');
      lastLamp = g.clock;
      tipOnce('powered', 1.25);
    } else if (d.f.kind === 'heavy' && !d.f.hp && $('message').textContent === T('second')) hint(null);
    else if (g.hits === 2) tipOnce('gold', 1.55);
    else if (g.hits < 3) hint(null);
  } else if (name === 'miss') {
    pose = { t: 0, key: 'jab', life: 0.26, step: 9 };
    effect('fxMiss', 320 + dir * 91, BASE - 52, 0.17, 1.65, dir);
    audio.fx('miss');
    impact = { t: 0, x: 320 + dir * 94, dir, miss: true };
  } else if (name === 'damage' || name === 'parry') {
    launch(d.f, d.f.range, 0.68, true);
    if (name === 'damage') {
      pose = { t: 0, key: 'hurt', life: 0.29, step: -13 };
      effect('fxHurt', 320 + dir * 20, BASE - 50, 0.2, 1.9, -dir);
      impact = null;
      burn = 0.8;
      flash = coral;
      shake = 4;
      audio.fx('damage');
    } else effect('fxArmor', 320 + dir * 34, BASE - 51);
  } else if (name === 'empty') {
    hint('low', 0.65);
    audio.fx('empty');
  } else if (name === 'pulse') {
    impact = null;
    lastLamp = -9;
    for (const f of d.blown) {
      launch(f, g.distance(f), 1.62);
      burst(320 + g.distance(f) * f.side, 242, f.side, 16, mint);
    }
    pose = { key: 'power', step: 4, t: 0, life: 0.38 };
    flash = mint;
    burn = 0.94;
    shake = 5;
    effect('fxPulse', 320, BASE - 48, 0.32, 4);
    audio.fx('pulse');
    hint('spent', 0.9);
  } else if (name === 'finish') {
    audio.stop();
    screen = 'finale';
    endAge = 0;
    hint(null);
    $('stage').classList.add('ended');
    pose = impact = null;
    newly = !prefs.unlocked && g.state !== 'loss';
    wasBest = storeRecord(prefs, g);
    persist();
    audio.fx(d.outcome);
    if (d.outcome !== 'loss') hint('congrats', 3.0);
  }
}
function uiSignals() {
  if (!g) return;
  if (screen === 'fight' && !g.rush && g.clock >= 52) tipOnce('lastWave', 1);
  for (const side of [-1, 1]) {
    const el = side === -1 ? $('left') : $('right'),
      f = g.target(side);
    el.classList.toggle('ready', !!f);
    el.classList.toggle('gold', !!f && g.precise(f));
    if (screen === 'fight' && f && g.clock < 5) tipOnce(side === -1 ? 'nowL' : 'nowR', 0.72);
  }
  $('pulse').classList.toggle('live', g.windows >= 1);
  if (screen === 'fight')
    for (const f of g.foes) {
      if (!f.cued && g.target(f.side) === f) {
        f.cued = true;
        audio.fx('warn');
        if (f.kind === 'heavy') tipOnce(f.hp === 2 ? 'double' : 'second', f.wind);
        if (f.kind === 'reach') tipOnce('staff', f.wind);
      }
    }
}
function input(side) {
  if (screen !== 'fight') return;
  audio.unlock();
  g.act(side);
  uiSignals();
}
function toggleAudio() {
  prefs.audio = !prefs.audio;
  persist();
  updateStrings();
  if (prefs.audio) {
    audio.unlock();
    if (screen !== 'paused') audio.fx('tap');
  } else audio.stop();
}
function attach() {
  $('start').onclick = () => begin('night');
  $('how').onclick = rules;
  $('survival').onclick = () => begin('endless');
  $('sound').onclick = toggleAudio;
  // Mouse interaction with a settings control must not steal the Enter shortcut.
  for (const id of ['sound', 'lang', 'full'])
    $(id).addEventListener?.('click', (e) => {
      if (e.detail > 0) $(id).blur();
    });
  $('lang').onclick = () => {
    prefs.lang = 1 - prefs.lang;
    updateStrings();
    persist();
  };
  $('pause').onclick = pause;
  if (!document.fullscreenEnabled) $('full').hidden = true;
  $('full').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      $('full').hidden = true;
    }
  };
  document.addEventListener('fullscreenchange', updateStrings);
  for (const [id, dir] of [
    ['left', -1],
    ['right', 1],
    ['pulse', 0],
  ]) {
    const e = $(id);
    e.onpointerdown = (p) => {
      if (p.button !== 0) return;
      p.preventDefault();
      input(dir);
    };
    // Keyboard / assistive activation has no pointer type or click count.
    e.onclick = (p) => {
      if (p.detail === 0 && !p.pointerType) input(dir);
    };
  }
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.repeat) {
      if (
        [
          'ArrowLeft',
          'ArrowRight',
          'Space',
          'Enter',
          'NumpadEnter',
          'KeyP',
          'Escape',
          'KeyA',
          'KeyD',
          'KeyM',
        ].includes(e.code)
      )
        e.preventDefault();
      return;
    }
    const k = e.code;
    if (k === 'Tab') return;
    if (k === 'KeyM') {
      e.preventDefault();
      toggleAudio();
      if (screen === 'paused' && $('muteInside'))
        $('muteInside').textContent = T(prefs.audio ? 'soundOff' : 'soundOn');
      return;
    }
    if (k === 'Escape' || k === 'KeyP') {
      e.preventDefault();
      if (!$('modal').hidden) backAction?.();
      else pause();
      return;
    }
    if (k === 'Enter' || k === 'NumpadEnter') {
      if (e.target.tagName === 'BUTTON' && document.activeElement === e.target && e.target.offsetWidth)
        return;
      e.preventDefault();
      if (screen === 'home') begin('night');
      else callback?.();
      return;
    }
    if (screen === 'fight' || screen === 'count') {
      const actions = { KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1, Space: 0 };
      if (k in actions) {
        e.preventDefault();
        input(actions[k]);
      }
    }
  });
  function suspend() {
    if (['count', 'fight', 'finale'].includes(screen)) pause();
    else audio.stop();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend();
  });
  window.addEventListener('blur', suspend);
  window.addEventListener('pagehide', suspend);
  document.addEventListener('contextmenu', (e) => {
    if (screen === 'fight') e.preventDefault();
  });
}
let lastFrame = performance.now(),
  lastRain = -1;
function frame(now) {
  let dt = clamp((now - lastFrame) / 1000, 0, 0.125);
  lastFrame = now;
  if (screen === 'home' || screen === 'rules') {
    elapsed += dt;
    if (lastRain > elapsed) lastRain = -1;
    if (elapsed - lastRain > 0.033) {
      rainFrame(elapsed);
      lastRain = elapsed;
    }
  } else if (screen === 'count' || screen === 'fight' || screen === 'finale') {
    elapsed += dt;
    if (hintUntil <= elapsed && $('message').textContent) hint(null);
    if (screen === 'count') {
      const prev = Math.ceil(countdown / 0.55);
      countdown -= dt;
      if (countdown <= 0) {
        screen = 'fight';
        audio.fx('go');
        hint('guide', 1.1);
        g.advance(-countdown);
      } else if (Math.ceil(countdown / 0.55) !== prev) audio.fx('count');
    } else if (screen === 'fight') {
      // Impact briefly holds the pose, never the actual deadline.
      const skip = Math.min(freeze, dt);
      freeze -= skip;
      tickVisual(dt - skip);
      g.advance(dt);
      if (screen === 'fight') audio.music(g);
    } else {
      const a = endAge;
      endAge += dt;
      tickVisual(dt);
      if (g.state === 'city' && Math.floor(endAge * 3) > Math.floor(a * 3) && endAge < 3.2) audio.fx('boom');
      if (endAge >= (g.state === 'loss' ? 1.0 : 3.58)) results();
    }
    uiSignals();
    drawFrame(elapsed);
  }
  requestAnimationFrame(frame);
}
function initialize() {
  $('cover').style.backgroundImage = 'url("' + artData.cover + '")';
  logoArt();
  attach();
  home();
  requestAnimationFrame(frame);
}
