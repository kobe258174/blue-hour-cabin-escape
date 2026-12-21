// Blue Hour Cabin — a one-room escape game.
// Three locks: the ski-locker keypad (the trail map's summit elevation),
// the hearth dial (the keeper's note: 18°), and the brass key frozen in ice.
'use strict';

const $ = (s) => document.querySelector(s);
const stage = $('#stage');

const LOCKER_CODE = '2480';   // summit elevation on the trail map, in plain sight
const HEARTH_TEMP = 18;       // the keeper's note on the mantel

const state = {
  startedAt: Date.now(),
  moves: 0,
  hints: 0,
  hintLevel: 0,
  sound: true,
  map: false,        // trail map in inventory
  lockerOpen: false,
  wood: false,       // firewood in inventory
  woodBurning: false,
  dial: 6,           // current dial setting, degrees
  hearthSet: false,  // dial set to 18 with wood burning
  key: false,        // brass key in inventory
  cocoa: false,
  doorOpen: false,
  won: false,
  keypad: '',
  openPanel: null,
  shot: null,
};

/* ---------------- seeded sky: stars, string lights, snow ---------------- */
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const rand = seeded(2480);

(function buildSky() {
  const stars = $('#stars');
  let html = '';
  for (let i = 0; i < 70; i++) {
    const x = 458 + rand() * 288, y = 110 + rand() * 150, r = .8 + rand() * 1.7;
    html += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" opacity="${(.35 + rand() * .65).toFixed(2)}"/>`;
  }
  stars.innerHTML = html;

  const bulbs = $('#stringLights');
  const colors = ['#ffd98a', '#ff9d76', '#a9c8e8', '#b9ffd2', '#ffb3c8'];
  html = '';
  for (let i = 0; i < 17; i++) {
    const t = i / 16, x = 24 + t * 1232;
    const y = 62 + Math.sin(t * Math.PI * 2) * -14 + Math.sin(t * Math.PI) * 26;
    html += `<circle cx="${x.toFixed(0)}" cy="${(y + 12).toFixed(0)}" r="17" fill="${colors[i % 5]}" opacity=".16"/>`
          + `<circle cx="${x.toFixed(0)}" cy="${(y + 12).toFixed(0)}" r="5.5" fill="${colors[i % 5]}"/>`;
  }
  bulbs.innerHTML = html;

  const ticks = $('#dialTicks');
  html = '';
  for (let d = 0; d <= 30; d += 5) {
    const a = (-120 + d * 8) * Math.PI / 180;
    const x1 = 992 + Math.sin(a) * 17, y1 = 256 - Math.cos(a) * 17;
    const x2 = 992 + Math.sin(a) * 21, y2 = 256 - Math.cos(a) * 21;
    html += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  }
  ticks.innerHTML = html;

  const big = $('#bigDialTicks');
  html = '';
  for (let d = 0; d <= 30; d += 2) {
    const a = (-120 + d * 8) * Math.PI / 180, major = d % 10 === 0;
    const r1 = major ? 52 : 58, r2 = 66;
    html += `<line x1="${(100 + Math.sin(a) * r1).toFixed(1)}" y1="${(100 - Math.cos(a) * r1).toFixed(1)}" `
          + `x2="${(100 + Math.sin(a) * r2).toFixed(1)}" y2="${(100 - Math.cos(a) * r2).toFixed(1)}" `
          + `stroke="#7a5a34" stroke-width="${major ? 3.5 : 2}"/>`;
    if (major) {
      html += `<text x="${(100 + Math.sin(a) * 40).toFixed(1)}" y="${(104 - Math.cos(a) * 40).toFixed(1)}" `
            + `text-anchor="middle" font-family="Georgia,serif" font-size="15" font-weight="700" fill="#54371f">${d}</text>`;
    }
  }
  big.innerHTML = html;

  const embers = $('#embers');
  html = '';
  for (let i = 0; i < 16; i++) {
    html += `<circle cx="${(880 + rand() * 88).toFixed(0)}" cy="${(548 + rand() * 30).toFixed(0)}" r="${(1.6 + rand() * 2.4).toFixed(1)}" opacity="${(.4 + rand() * .6).toFixed(2)}"/>`;
  }
  embers.innerHTML = html;
})();

const flakes = [];
(function buildSnow() {
  const layer = $('#snowLayer');
  let html = '';
  for (let i = 0; i < 90; i++) {
    const f = { x: 456 + rand() * 292, y: 104 + rand() * 318, r: 1 + rand() * 2.6, v: 14 + rand() * 26, sway: rand() * 6.28 };
    flakes.push(f);
    html += `<circle cx="${f.x}" cy="${f.y}" r="${f.r}" opacity="${(.45 + rand() * .55).toFixed(2)}"/>`;
  }
  layer.innerHTML = html;
})();
const flakeEls = [...document.querySelectorAll('#snowLayer circle')];
let lastFrame = performance.now();
function snowFrame(now) {
  const dt = Math.min(.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!stage.classList.contains('frozen')) {
    flakes.forEach((f, i) => {
      f.y += f.v * dt;
      f.sway += dt * 1.4;
      if (f.y > 424) { f.y = 104; f.x = 456 + rand() * 292; }
      flakeEls[i].setAttribute('cx', (f.x + Math.sin(f.sway) * 5).toFixed(1));
      flakeEls[i].setAttribute('cy', f.y.toFixed(1));
    });
  }
  requestAnimationFrame(snowFrame);
}
requestAnimationFrame(snowFrame);

/* ---------------- tiny WebAudio sound kit (no files) ---------------- */
let audioCtx = null;
function tone(freq, dur = .12, type = 'sine', gain = .12, when = 0) {
  if (!state.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + when;
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur + .02);
  } catch { /* sound is a garnish, never a blocker */ }
}
const sfx = {
  click: () => tone(620, .06, 'triangle', .07),
  digit: () => tone(880, .07, 'square', .045),
  denied: () => { tone(196, .22, 'sawtooth', .08); tone(147, .3, 'sawtooth', .08, .1); },
  unlock: () => { tone(523, .14, 'triangle', .12); tone(784, .2, 'triangle', .12, .11); tone(1047, .3, 'sine', .1, .22); },
  pickup: () => { tone(659, .1, 'triangle', .1); tone(988, .16, 'triangle', .1, .08); },
  fire: () => { tone(98, .7, 'sawtooth', .05); tone(131, .7, 'triangle', .07, .08); tone(392, .4, 'sine', .06, .2); },
  door: () => { tone(330, .25, 'triangle', .12); tone(494, .35, 'triangle', .12, .16); tone(659, .6, 'sine', .12, .34); },
};

/* ---------------- UI helpers ---------------- */
let toastTimer = 0;
function toast(msg, holdMs = 4200) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  if (!state.shot) toastTimer = setTimeout(() => el.classList.remove('show'), holdMs);
}
function move() { state.moves++; }
function fmtTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
setInterval(() => {
  if (!state.won && !state.shot) $('#timer').textContent = fmtTime(Date.now() - state.startedAt);
}, 500);

function giveItem(id) {
  const slot = $(`#slot-${id}`);
  slot.classList.add('have', 'pop');
  setTimeout(() => slot.classList.remove('pop'), 550);
}
function openChip(id) {
  const chip = $(id);
  chip.classList.add('open');
  chip.textContent = chip.textContent.replace('🔒', '🔓');
}
function setObjective(text) { $('#objective').textContent = text; }

const panels = { keypad: '#keypadPanel', dial: '#dialPanel', map: '#mapPanel', win: '#winPanel' };
function showPanel(name) {
  for (const [k, sel] of Object.entries(panels)) $(sel).hidden = k !== name;
  state.openPanel = name;
}
function closePanels() { showPanel(null); }
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { sfx.click(); closePanels(); }));

/* ---------------- lock 1: the ski-locker keypad ---------------- */
function renderKeypad() {
  const cells = document.querySelectorAll('#keypadDisplay span');
  cells.forEach((c, i) => { c.textContent = state.keypad[i] ?? '·'; });
  $('#keypadMini').textContent = (state.keypad + '····').slice(0, 4);
}
function keypadPress(d) {
  if (state.lockerOpen) return;
  move();
  if (d === 'C') { state.keypad = state.keypad.slice(0, -1); sfx.click(); }
  else if (d === 'E') { tryLockerCode(); return; }
  else if (/^\d$/.test(d) && state.keypad.length < 4) { state.keypad += d; sfx.digit(); }
  renderKeypad();
  if (state.keypad.length === 4) setTimeout(tryLockerCode, 260);
}
function tryLockerCode() {
  if (state.keypad.length < 4) { toast('Four digits — the display is waiting for all of them.'); return; }
  if (state.keypad === LOCKER_CODE) {
    state.lockerOpen = true;
    stage.classList.add('locker-open');
    $('#keypadDisplay').classList.add('ok');
    openChip('#chipLocker');
    sfx.unlock();
    toast('🔓 Click! 2480 — the summit elevation. The locker swings open: skis, and a neat stack of dry firewood.');
    setObjective('Dry firewood. The fireplace looks hungry.');
    setTimeout(() => { if (!state.shot) closePanels(); }, 1500);
  } else {
    sfx.denied();
    const panel = $('#keypadPanel');
    panel.classList.remove('shake'); void panel.offsetWidth; panel.classList.add('shake');
    toast('🚫 Buzz. Wrong height. Somewhere in this room, the mountain wrote its number down…');
    state.keypad = '';
    renderKeypad();
  }
}
document.querySelectorAll('#keypadGrid button').forEach((b) =>
  b.addEventListener('click', () => keypadPress(b.dataset.digit)));

/* ---------------- lock 2: the hearth dial ---------------- */
function renderDial() {
  const angle = -120 + state.dial * 8;
  $('#dialNeedle').style.transform = `rotate(${angle}deg)`;
  $('#bigDialNeedle').style.transform = `rotate(${angle}deg)`;
  $('#dialValue').textContent = `${state.dial}°`;
  $('#dialMini').textContent = `${state.dial}°`;
}
function turnDial(delta) {
  state.dial = Math.min(30, Math.max(0, state.dial + delta));
  sfx.click();
  renderDial();
}
$('#dialDown').addEventListener('click', () => { move(); turnDial(-1); });
$('#dialUp').addEventListener('click', () => { move(); turnDial(1); });
$('#dialSet').addEventListener('click', () => { move(); setHearth(); });

function setHearth() {
  if (state.hearthSet) { toast('🔥 The hearth is already roaring at a perfect 18°.'); return; }
  if (!state.woodBurning) {
    sfx.denied();
    toast('🥶 The dial turns, but there is nothing to burn. The firebox is cold and empty — it needs dry firewood first.');
    return;
  }
  if (state.dial < HEARTH_TEMP) {
    sfx.denied();
    toast(`🌡️ ${state.dial}° — too cold. The flames sulk and the ice on the mantel barely sweats. The keeper's note knows the number.`);
    return;
  }
  if (state.dial > HEARTH_TEMP) {
    sfx.denied();
    toast(`🌡️ ${state.dial}° — too hot! The cabin cat opens one eye in protest. The keeper's note knows the number.`);
    return;
  }
  state.hearthSet = true;
  stage.classList.remove('cold');
  stage.classList.add('warm', 'ice-melted');
  openChip('#chipHearth');
  sfx.fire(); setTimeout(() => sfx.unlock(), 450);
  toast('🔥 18° — the hearth roars to life! On the mantel, the ice block sighs, melts… and drops a brass key. Click the mantel to take it.');
  setObjective('A brass key, freed from the ice. One lock left.');
}

/* ---------------- room hotspots ---------------- */
const actions = {
  map() {
    move(); sfx.click();
    if (!state.map) {
      state.map = true;
      giveItem('map');
      sfx.pickup();
      toast('🗺️ You take the trail map. General\'s Ridge, summit elevation 2480 m — printed large, hidden in plain sight.');
    }
    showPanel('map');
  },
  locker() {
    move();
    if (!state.lockerOpen) {
      sfx.click();
      showPanel('keypad');
      toast('🔢 A four-digit keypad guards the ski locker. What four numbers does this cabin keep repeating?');
      return;
    }
    if (!state.wood) {
      state.wood = true;
      stage.classList.add('wood-taken');
      giveItem('wood');
      sfx.pickup();
      toast('🪵 You take the dry firewood. Now the fireplace — click it to lay the fire.');
      setObjective('Lay the firewood in the fireplace.');
      return;
    }
    toast('🎿 Skis, poles, and the smell of pine resin. Nothing else you need in here.');
  },
  window() {
    move(); sfx.click();
    toast('❄️ Blue hour over the ridge: the sky the colour of deep water, snow falling straight and slow. Beautiful — and locked in with you.');
  },
  cocoa() {
    move();
    if (!state.cocoa) {
      state.cocoa = true;
      giveItem('cocoa');
      sfx.pickup();
      toast('☕ Still warm. Whoever locked you in left cocoa — a considerate jailer. (+1 comfort)');
    } else {
      toast('☕ You sip. Escape plans improve by roughly one sip.');
    }
  },
  cat() {
    move(); sfx.click();
    toast(state.hearthSet
      ? '🐱 The cat has relocated closer to the fire and approves of your work.'
      : '🐱 The cabin cat is asleep on the rug, entirely unbothered by locks. It knows something. It will not say.');
  },
  hearth() {
    move();
    if (state.hearthSet && !state.key) {
      state.key = true;
      giveItem('key');
      sfx.pickup();
      toast('🗝️ You take the brass key from the meltwater puddle. Heavy, warm, and exactly door-shaped.');
      setObjective('The wooden door. The brass key. Go.');
      return;
    }
    if (state.wood && !state.woodBurning) {
      state.woodBurning = true;
      $('#slot-wood').classList.add('used');
      stage.classList.remove('cold');
      sfx.fire();
      toast('🪵 You lay the firewood and strike a match. A small, hopeful flame — now set the brass dial to the keeper\'s temperature.');
      setObjective('Turn the hearth dial to the temperature on the note.');
      showPanel('dial');
      return;
    }
    sfx.click();
    showPanel('dial');
    if (!state.woodBurning) {
      toast('🌡️ A brass dial, a keeper\'s note ("HEARTH 18°"), and a key frozen in ice on the mantel. The firebox is empty.');
    }
  },
  door() {
    move();
    if (state.doorOpen) return;
    if (!state.key) {
      sfx.denied();
      stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
      toast('🔒 Locked fast, with a brass keyhole. Somewhere in this room is a brass key — you can almost see it glinting.');
      return;
    }
    state.doorOpen = true;
    state.won = true;
    stage.classList.add('door-open');
    openChip('#chipDoor');
    $('#slot-key').classList.add('used');
    sfx.door();
    toast('🌅 The brass key turns like it was oiled yesterday. Dawn, snow, and the whole ridge — you are out!');
    setObjective('Escaped. Blue hour: survived.');
    const items = [state.map, state.wood, state.key, state.cocoa].filter(Boolean).length;
    $('#statTime').textContent = fmtTime(Date.now() - state.startedAt);
    $('#statMoves').textContent = state.moves;
    $('#statHints').textContent = state.hints;
    $('#statItems').textContent = `${items}/4`;
    setTimeout(() => showPanel('win'), state.shot ? 0 : 1400);
  },
};
document.querySelectorAll('.hotspot').forEach((b) =>
  b.addEventListener('click', () => actions[b.dataset.act]()));

/* ---------------- hints, HUD, keyboard ---------------- */
const HINTS = [
  '💡 Hint: the trail map on the wall is not decoration. Read its biggest number.',
  '💡 Hint: the locker wants four digits — the summit elevation, 2480.',
  '💡 Hint: firewood lives in the locker. The fireplace wants it, then the dial.',
  '💡 Hint: the keeper\'s note on the mantel says HEARTH 18°. Set the dial to exactly 18.',
  '💡 Hint: heat melts ice. The brass key is frozen on the mantel — warm the room, then take it.',
  '💡 Hint: brass key, wooden door, dawn. You know what to do.',
];
function nextHint() {
  state.hints++;
  const stageIdx = !state.lockerOpen ? Math.min(state.hintLevel, 1)
    : !state.woodBurning ? 2
    : !state.hearthSet ? 3
    : !state.key ? 4 : 5;
  toast(HINTS[stageIdx], 6000);
  state.hintLevel++;
  sfx.click();
}
$('#hintBtn').addEventListener('click', nextHint);
$('#soundBtn').addEventListener('click', (e) => {
  state.sound = !state.sound;
  e.currentTarget.textContent = state.sound ? '🔊' : '🔇';
  if (state.sound) sfx.click();
});
function restart() { location.search = ''; }
$('#restartBtn').addEventListener('click', restart);
$('#againBtn').addEventListener('click', restart);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closePanels(); return; }
  if (e.key.toLowerCase() === 'h') { nextHint(); return; }
  if (e.key.toLowerCase() === 'm') { $('#soundBtn').click(); return; }
  if (state.openPanel === 'keypad') {
    if (/^\d$/.test(e.key)) keypadPress(e.key);
    else if (e.key === 'Backspace') keypadPress('C');
    else if (e.key === 'Enter') keypadPress('E');
  } else if (state.openPanel === 'dial') {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { move(); turnDial(-1); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { move(); turnDial(1); }
    else if (e.key === 'Enter') { move(); setHearth(); }
  }
});

/* ---------------- boot + deterministic screenshot scenes ---------------- */
stage.classList.add('cold');
renderKeypad();
renderDial();

function applyShot(name) {
  state.shot = name;
  stage.classList.add('frozen');
  state.sound = false;
  const grant = (id) => { state[id] = true; $(`#slot-${id}`).classList.add('have'); };
  if (name === 'cover') {
    $('#timer').textContent = '00:00';
    toast('🔒 Locked in at blue hour. Three locks: a keypad, a hearth dial, and a brass key you can almost see. Click around the room.');
  } else if (name === 'unlock') {
    grant('map'); grant('wood');
    state.lockerOpen = true; state.keypad = LOCKER_CODE;
    stage.classList.add('locker-open', 'wood-taken');
    $('#keypadDisplay').classList.add('ok');
    openChip('#chipLocker'); renderKeypad(); showPanel('keypad');
    $('#timer').textContent = '01:47';
    setObjective('Dry firewood. The fireplace looks hungry.');
    toast('🔓 Click! 2480 — the summit elevation from the trail map. The ski locker swings open.');
  } else if (name === 'inventory') {
    grant('map'); grant('wood'); grant('key'); grant('cocoa');
    state.lockerOpen = true; state.woodBurning = true; state.hearthSet = true; state.dial = HEARTH_TEMP;
    stage.classList.add('locker-open', 'wood-taken', 'ice-melted');
    stage.classList.remove('cold'); stage.classList.add('warm');
    $('#slot-wood').classList.add('used');
    openChip('#chipLocker'); openChip('#chipHearth'); renderDial();
    $('#timer').textContent = '03:52';
    setObjective('The wooden door. The brass key. Go.');
    toast('🗝️ Map, firewood, cocoa — and the brass key, freed from the ice at a perfect 18°. One lock left.');
  } else if (name === 'win') {
    grant('map'); grant('wood'); grant('key'); grant('cocoa');
    state.lockerOpen = true; state.woodBurning = true; state.hearthSet = true; state.dial = HEARTH_TEMP;
    state.doorOpen = true; state.won = true;
    stage.classList.add('locker-open', 'wood-taken', 'ice-melted', 'door-open');
    stage.classList.remove('cold'); stage.classList.add('warm');
    $('#slot-wood').classList.add('used'); $('#slot-key').classList.add('used');
    openChip('#chipLocker'); openChip('#chipHearth'); openChip('#chipDoor'); renderDial();
    $('#timer').textContent = '04:36';
    $('#statTime').textContent = '04:36';
    $('#statMoves').textContent = '23';
    $('#statHints').textContent = '1';
    $('#statItems').textContent = '4/4';
    setObjective('Escaped. Blue hour: survived.');
    showPanel('win');
    toast('🌅 The brass key turns. Dawn over General\'s Ridge — you are out!');
  }
  window.__shotReady = true;
}
const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) applyShot(shotParam);
else toast('🔒 Locked in at blue hour. Three locks: a keypad, a hearth dial, and a brass key you can almost see. Click around the room.', 6500);

window.__game = { state, actions, keypadPress, turnDial, setHearth };
