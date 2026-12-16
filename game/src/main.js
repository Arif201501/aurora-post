// main.js — Aurora Post game state and flow: levels, timer, score, streaks,
// hints, the blink-comparator lens, keyboard crosshair, route map, stars,
// and the deterministic shot modes used for the entry screenshots.

import { W, H, WORLDS, LEVELS, buildLevel } from './levels.js';
import { drawScene } from './paint.js';
import * as sfx from './audio.js';

const $ = (id) => document.getElementById(id);
const leftCanvas = $('left');
const rightCanvas = $('right');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const store = {
  load() {
    try { return JSON.parse(localStorage.getItem('aurora-post-v1')) || {}; }
    catch { return {}; }
  },
  save(data) {
    try { localStorage.setItem('aurora-post-v1', JSON.stringify(data)); } catch { /* private mode */ }
  },
};

const progress = Object.assign(
  { stars: Array(12).fill(0), unlocked: 0, muted: false, contrast: false, calm: false, relax: false },
  SHOT ? {} : store.load(),
);

const S = {
  level: 0, scene: null, found: new Set(), score: 0, streak: 0, bestStreak: 0,
  wrong: 0, hintsLeft: 3, hintsUsed: 0, hintRing: null, hintReadyAt: 0,
  lensCharges: 3, lensActive: false, lensUntil: 0, lensUsed: 0,
  timeLeft: 0, relax: !!progress.relax, paused: false, over: false, won: false,
  cross: { x: W / 2, y: H / 2, show: false }, zoom: false,
  wrongMarks: [], cooldownUntil: 0, toastUntil: 0, startedAt: 0,
};

function toast(text, ms = 2600) {
  $('toast').textContent = text;
  S.toastUntil = performance.now() + ms;
}

function announce(text) { $('live').textContent = text; }

function multiplier() {
  if (S.streak >= 5) return 2;
  if (S.streak >= 3) return 1.5;
  return 1;
}

function fmtTime(sec, specTime = S.scene ? S.scene.spec.time : 0) {
  if (S.relax) return '∞ relax';
  if (!specTime) return 'no clock';
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function syncHud() {
  const total = S.scene.diffs.length;
  const left = total - S.found.size;
  $('hud-level').textContent = `${S.level + 1} · ${S.scene.world.name}`;
  $('hud-found').textContent = `${S.found.size} / ${total}`;
  $('hud-left').textContent = `${left} left`;
  $('hud-time').textContent = fmtTime(S.timeLeft);
  $('chip-time').classList.toggle('low', !S.relax && S.scene.spec.time > 0 && S.timeLeft <= 20 && !S.over);
  $('hud-score').textContent = String(S.score);
  $('hud-streak').textContent = `×${multiplier()}`;
  $('hud-dots').innerHTML = S.scene.diffs
    .map((d) => `<i class="${S.found.has(d.id) ? 'found' : ''}"></i>`).join('');
  $('hint-count').textContent = `(${S.hintsLeft})`;
  $('lens-count').textContent = `(${S.lensCharges})`;
  $('btn-hint').disabled = S.hintsLeft <= 0 || S.over;
  $('btn-lens').setAttribute('aria-pressed', String(S.lensActive));
  $('btn-zoom').setAttribute('aria-pressed', String(S.zoom));
  $('btn-relax').setAttribute('aria-pressed', String(S.relax));
  $('btn-pause').setAttribute('aria-pressed', String(S.paused));
  $('btn-pause').textContent = S.paused ? '▶ Resume' : 'Pause';
  $('btn-mute').setAttribute('aria-pressed', String(progress.muted));
  $('btn-mute').textContent = progress.muted ? 'Muted' : 'Sound';
  $('btn-contrast').setAttribute('aria-pressed', String(progress.contrast));
  $('btn-motion').setAttribute('aria-pressed', String(progress.calm));
  document.body.classList.toggle('contrast', progress.contrast);
  document.body.classList.toggle('lens-on', S.lensActive);
}

function startLevel(index) {
  S.level = Math.max(0, Math.min(11, index));
  S.scene = buildLevel(S.level);
  S.found = new Set();
  S.score = 0; S.streak = 0; S.bestStreak = 0; S.wrong = 0;
  S.hintsLeft = 3; S.hintsUsed = 0; S.hintRing = null; S.hintReadyAt = 0;
  S.lensCharges = 3; S.lensActive = false; S.lensUsed = 0;
  S.timeLeft = S.scene.spec.time;
  S.paused = false; S.over = false; S.won = false;
  S.relaxAtStart = S.relax; S.relaxUsed = S.relax; S.mapFromEnd = false;
  S.wrongMarks = []; S.cooldownUntil = 0;
  S.cross = { x: W / 2, y: H / 2, show: false };
  S.zoom = false;
  S.startedAt = performance.now();
  closeOverlays();
  const total = S.scene.diffs.length;
  toast(S.level === 0
    ? `Welcome to the Night Mail. Find ${total} differences — click either picture.`
    : `${S.scene.world.icon} ${S.scene.world.name} · stop ${S.level + 1} of 12 · ${total} differences to find.`);
  announce(`Level ${S.level + 1}, ${S.scene.world.name}. ${total} differences to find.`);
  syncHud();
}

function saveProgress() {
  progress.relax = S.relax;
  if (!SHOT) store.save(progress);
}

function drawMarker(g, x, y, number, t) {
  const pulse = progress.calm ? 0 : Math.sin(t / 280) * 2.5;
  g.beginPath(); g.arc(x, y, 30 + pulse, 0, Math.PI * 2);
  g.strokeStyle = progress.contrast ? '#ffffff' : '#7ee08a';
  g.lineWidth = 5; g.stroke();
  g.beginPath(); g.arc(x, y, 36 + pulse, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(20,30,20,.55)'; g.lineWidth = 2; g.stroke();
  g.beginPath(); g.arc(x + 24, y - 24, 13, 0, Math.PI * 2);
  g.fillStyle = '#1d5c2e'; g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#ffffff';
  g.font = 'bold 15px "Trebuchet MS", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(number), x + 24, y - 23);
}

function drawPanel(canvas, side, t) {
  const g = canvas.getContext('2d');
  g.save();
  g.clearRect(0, 0, W, H);
  if (S.zoom) {
    g.translate(S.cross.x, S.cross.y);
    g.scale(1.6, 1.6);
    g.translate(-S.cross.x, -S.cross.y);
  }
  let objects = side === 'left' ? S.scene.objects : S.scene.changed;
  if (side === 'right' && S.lensActive) {
    const period = progress.calm ? 1000 : 400;
    if (Math.floor(t / period) % 2 === 0) objects = S.scene.objects;
  }
  drawScene(g, S.scene.world, objects, t, progress.calm);
  if (S.hintRing && performance.now() < S.hintRing.until) {
    const hx = side === 'left' ? S.hintRing.ox : S.hintRing.x;
    const hy = side === 'left' ? S.hintRing.oy : S.hintRing.y;
    g.beginPath(); g.arc(hx, hy, 104, 0, Math.PI * 2);
    g.strokeStyle = '#ffc857'; g.lineWidth = 5;
    g.setLineDash([14, 10]); g.stroke(); g.setLineDash([]);
  }
  let number = 0;
  for (const diff of S.scene.diffs) {
    if (!S.found.has(diff.id)) continue;
    number += 1;
    drawMarker(g, side === 'left' ? diff.ox : diff.x, side === 'left' ? diff.oy : diff.y, number, t);
  }
  for (const mark of S.wrongMarks) {
    if (mark.side !== side) continue;
    const age = performance.now() - mark.at;
    if (age > 900) continue;
    g.strokeStyle = '#ff5a4e'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(mark.x - 16, mark.y - 16); g.lineTo(mark.x + 16, mark.y + 16);
    g.moveTo(mark.x + 16, mark.y - 16); g.lineTo(mark.x - 16, mark.y + 16);
    g.stroke();
  }
  if (S.cross.show) {
    const { x, y } = S.cross;
    g.strokeStyle = progress.contrast ? '#ffffff' : '#ffc857';
    g.lineWidth = 3;
    g.beginPath(); g.arc(x, y, 20, 0, Math.PI * 2); g.stroke();
    g.beginPath();
    g.moveTo(x - 30, y); g.lineTo(x - 10, y); g.moveTo(x + 10, y); g.lineTo(x + 30, y);
    g.moveTo(x, y - 30); g.lineTo(x, y - 10); g.moveTo(x, y + 10); g.lineTo(x, y + 30);
    g.stroke();
    g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2);
    g.fillStyle = '#ffc857'; g.fill();
  }
  if (S.paused && !S.over) {
    g.fillStyle = 'rgba(8,12,28,.62)'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f4ecd8';
    g.font = 'bold 44px "Trebuchet MS", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Paused', W / 2, H / 2);
  }
  g.restore();
}

let lastFrame = performance.now();
function frame(now) {
  const rawDt = (now - lastFrame) / 1000;
  const dt = Math.min(0.1, rawDt);
  lastFrame = now;
  if (!SHOT && !S.over && !S.paused && !S.relax && S.scene.spec.time > 0) {
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; finishLevel(false); }
    syncHud();
  }
  if (S.paused) {
    // Every gameplay clock freezes with the level clock, even across a
    // long hidden-tab pause (rawDt, not the capped dt).
    const shift = rawDt * 1000;
    if (S.lensActive) S.lensUntil += shift;
    if (S.hintRing) S.hintRing.until += shift;
    if (S.hintReadyAt) S.hintReadyAt += shift;
    if (S.cooldownUntil) S.cooldownUntil += shift;
    if (S.toastUntil) S.toastUntil += shift;
    for (const m of S.wrongMarks) m.at += shift;
  }
  if (S.lensActive && now > S.lensUntil) setLens(false);
  if (S.toastUntil && now > S.toastUntil) { $('toast').textContent = ''; S.toastUntil = 0; }
  const t = SHOT ? 4600 : now;
  drawPanel(leftCanvas, 'left', t);
  drawPanel(rightCanvas, 'right', t);
  requestAnimationFrame(frame);
}

function markAt(x, y, side) {
  if (S.over || S.paused) return;
  const now = performance.now();
  if (now < S.cooldownUntil) { toast('Easy — take a breath, then look again.'); return; }
  const hit = S.scene.diffs.find((d) => !S.found.has(d.id) &&
    (Math.hypot(x - d.x, y - d.y) <= d.r || Math.hypot(x - d.ox, y - d.oy) <= d.r));
  if (hit) {
    S.found.add(hit.id);
    S.streak += 1;
    S.bestStreak = Math.max(S.bestStreak, S.streak);
    const points = Math.round(100 * multiplier());
    S.score += points;
    if (S.streak % 3 === 0 && S.lensCharges < 3) {
      S.lensCharges += 1;
      toast(`Found! +${points} · streak ×${multiplier()} · blink lens recharged`);
    } else {
      toast(`Found! +${points} · ${S.scene.diffs.length - S.found.size} still to find.`);
    }
    sfx.playFind(S.streak);
    announce(`Difference found. ${S.scene.diffs.length - S.found.size} left.`);
    if (S.found.size === S.scene.diffs.length) finishLevel(true);
  } else if (S.scene.diffs.some((d) => S.found.has(d.id) &&
      (Math.hypot(x - d.x, y - d.y) <= d.r || Math.hypot(x - d.ox, y - d.oy) <= d.r))) {
    toast('That one is already stamped. Keep hunting.');
    sfx.playClick();
  } else {
    S.wrong += 1;
    S.streak = 0;
    const deducted = Math.min(25, S.score);
    S.score -= deducted;
    const timeCut = (!S.relax && S.scene.spec.time > 0) ? Math.min(3, S.timeLeft) : 0;
    S.timeLeft -= timeCut;
    S.wrongMarks.push({ x, y, side, at: now });
    sfx.playWrong();
    const recent = S.wrongMarks.filter((m) => now - m.at < 4000).length;
    const penalty = timeCut > 0
      ? `−${deducted}, −${timeCut < 0.05 ? '<0.1' : Number(timeCut.toFixed(1))}s` : `−${deducted}`;
    if (recent >= 3) {
      S.cooldownUntil = now + 1000;
      toast(`Three wrong taps — one slow breath. ${penalty}.`);
    } else {
      toast(`Not a difference. ${penalty}.`);
    }
    announce('Wrong tap.');
  }
  syncHud();
}

function useHint() {
  if (S.over || S.paused) return;
  const now = performance.now();
  if (S.hintsLeft <= 0) { toast('No hints left on this stop.'); return; }
  if (now < S.hintReadyAt) { toast('Hint is still recharging…'); return; }
  const remaining = S.scene.diffs.filter((d) => !S.found.has(d.id));
  if (!remaining.length) return;
  const foundPts = S.scene.diffs.filter((d) => S.found.has(d.id));
  const pick = remaining.reduce((best, d) => {
    const dist = foundPts.length
      ? Math.min(...foundPts.map((f) => Math.hypot(d.x - f.x, d.y - f.y))) : 999;
    return dist > best.dist ? { d, dist } : best;
  }, { d: remaining[0], dist: -1 }).d;
  S.hintsLeft -= 1;
  S.hintsUsed += 1;
  const hintCost = Math.min(40, S.score);
  S.score -= hintCost;
  S.hintReadyAt = now + 6000;
  S.hintRing = { x: pick.x, y: pick.y, ox: pick.ox, oy: pick.oy, until: now + 2600 };
  toast(`Hint: look inside the gold ring. −${hintCost}.`);
  sfx.playHint();
  syncHud();
}

function setLens(on) {
  if (on && !S.lensActive) {
    if (S.over || S.paused) return;
    if (S.lensCharges <= 0) { toast('Blink lens is empty — earn a charge with a 3-find streak.'); return; }
    S.lensCharges -= 1;
    S.lensUsed += 1;
    S.lensActive = true;
    S.lensUntil = performance.now() + 4000;
    toast('Blink lens on — the changed copy flickers against the original.');
    sfx.playLens(true);
  } else if (!on && S.lensActive) {
    S.lensActive = false;
    sfx.playLens(false);
  }
  syncHud();
}

function starsEarned() {
  if (!S.won) return 0;
  // Switching Relax on mid-level freezes the clock; that frozen share must
  // not earn time-based stars either.
  const timeShare = (S.relaxUsed && !S.relaxAtStart) ? 0
    : (S.scene.spec.time > 0 ? S.timeLeft / S.scene.spec.time : 1);
  if (S.hintsUsed === 0 && S.wrong <= 2 && (S.relaxAtStart || timeShare >= 0.4) && S.lensUsed <= 1) return 3;
  if (S.hintsUsed <= 1 && S.wrong <= 5 && (S.relaxAtStart || timeShare >= 0.25)) return 2;
  return 1;
}

function finishLevel(won) {
  S.over = true;
  S.won = won;
  setLens(false);
  let bonus = 0;
  if (won && !S.relaxUsed && S.scene.spec.time > 0) {
    bonus = Math.ceil(S.timeLeft) * 10;
    S.score += bonus;
  }
  const stars = starsEarned();
  if (won) {
    progress.stars[S.level] = Math.max(progress.stars[S.level], stars);
    progress.unlocked = Math.max(progress.unlocked, Math.min(11, S.level + 1));
    saveProgress();
    sfx.playWin();
  } else {
    sfx.playFail();
  }
  $('end-title').textContent = won
    ? (S.level === 11 ? 'Route complete — dawn delivery!' : '✉ Delivered!')
    : 'Dawn caught up with you';
  $('end-stars').innerHTML = [1, 2, 3]
    .map((i) => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('');
  $('end-stars').setAttribute('aria-label', `${stars} of 3 stars`);
  $('end-line').textContent = won
    ? `Every difference found at ${S.scene.world.name}. ${stars === 3 ? 'A flawless run, postmaster.' : 'The route goes on.'}`
    : `${S.scene.diffs.length - S.found.size} differences were still hiding. Try again, or switch on Relax.`;
  const chip = (k, v) => `<div class="chip"><span class="k">${k}</span><span class="v">${v}</span></div>`;
  $('end-breakdown').innerHTML =
    chip('Score', S.score) + chip('Time bonus', `+${bonus}`) +
    chip('Best streak', S.bestStreak) + chip('Hints', S.hintsUsed) +
    chip('Wrong taps', S.wrong) + chip('Lens', S.lensUsed);
  $('btn-end-next').textContent = won
    ? (S.level === 11 ? 'Ride the route again' : 'Next stop →')
    : 'Retry in Relax';
  $('overlay-end').classList.add('open');
  if (!SHOT) $('btn-end-next').focus();
  announce(won ? `Level complete. ${stars} stars. Score ${S.score}.` : 'Time up.');
  syncHud();
}

function closeOverlays() {
  $('overlay-map').classList.remove('open');
  $('overlay-end').classList.remove('open');
  if (S.mapPause) { S.mapPause = false; S.paused = false; syncHud(); }
  if (S.mapFromEnd && S.over) {
    // Map was opened from the results dialog: closing it returns there,
    // never to a dead finished board.
    S.mapFromEnd = false;
    $('overlay-end').classList.add('open');
    if (!SHOT) $('btn-end-next').focus();
  }
}

function openMap() {
  // Reading the map must not burn the clock.
  if (!SHOT && !S.over && !S.paused) { S.paused = true; S.mapPause = true; }
  const grid = $('map-grid');
  grid.innerHTML = WORLDS.map((world, wi) => `
    <div class="worldcol"><h3>${world.icon} ${world.name}</h3>
    ${[0, 1, 2].map((k) => {
      const idx = wi * 3 + k;
      const locked = idx > progress.unlocked;
      const stars = '★'.repeat(progress.stars[idx]) + '☆'.repeat(3 - progress.stars[idx]);
      return `<button type="button" class="node ${locked ? 'locked' : ''}" data-level="${idx}" ${locked ? 'disabled' : ''}>
        <span class="n">${locked ? '✕' : '✉'} Stop ${idx + 1}</span>
        <span class="s">${stars}</span>
        <span>${LEVELS[idx].diffs} differences · ${S.relax ? '∞ relax' : (LEVELS[idx].time ? fmtTime(LEVELS[idx].time, LEVELS[idx].time) : 'no clock')}</span>
      </button>`;
    }).join('')}</div>`).join('');
  grid.querySelectorAll('[data-level]').forEach((btn) => {
    btn.addEventListener('click', () => { sfx.playClick(); startLevel(Number(btn.dataset.level)); });
  });
  $('overlay-map').classList.add('open');
  if (!SHOT) $('btn-map-close').focus();
}

function canvasPoint(event, canvas) {
  const box = canvas.getBoundingClientRect();
  let x = ((event.clientX - box.left) / box.width) * W;
  let y = ((event.clientY - box.top) / box.height) * H;
  if (S.zoom) {
    x = S.cross.x + (x - S.cross.x) / 1.6;
    y = S.cross.y + (y - S.cross.y) / 1.6;
  }
  return { x, y };
}

for (const [canvas, side] of [[leftCanvas, 'left'], [rightCanvas, 'right']]) {
  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(event, canvas);
    S.cross = { ...p, show: true };
    markAt(p.x, p.y, side);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse') {
      const p = canvasPoint(event, canvas);
      S.cross = { ...p, show: S.cross.show };
    }
  });
}

$('btn-hint').addEventListener('click', useHint);
$('btn-zoom').addEventListener('click', () => {
  S.zoom = !S.zoom; S.cross.show = true;
  toast(S.zoom ? 'Zoom on — both pictures magnify together.' : 'Zoom off.');
  sfx.playClick(); syncHud();
});
$('btn-relax').addEventListener('click', () => {
  S.relax = !S.relax;
  if (S.relax) S.relaxUsed = true; // mid-level Relax forfeits the time bonus
  toast(S.relax
    ? (S.relaxAtStart ? 'Relax mode: no clock, no time penalty.'
       : 'Relax mode: no clock — time bonus and time stars forfeited this stop.')
    : 'Timed mode: the dawn is coming.');
  saveProgress(); sfx.playClick(); syncHud();
});
$('btn-map').addEventListener('click', () => { sfx.playClick(); openMap(); });
$('btn-map-close').addEventListener('click', () => { sfx.playClick(); closeOverlays(); });
$('btn-restart').addEventListener('click', () => startLevel(S.level));
$('btn-pause').addEventListener('click', () => {
  if (S.over) return;
  S.paused = !S.paused;
  toast(S.paused ? 'Paused. The mail waits.' : 'Back on the route.');
  syncHud();
});
$('btn-mute').addEventListener('click', () => {
  progress.muted = !progress.muted;
  sfx.setMuted(progress.muted);
  saveProgress(); syncHud();
  if (!progress.muted) sfx.playClick();
});
$('btn-contrast').addEventListener('click', () => {
  progress.contrast = !progress.contrast;
  saveProgress(); sfx.playClick(); syncHud();
});
$('btn-motion').addEventListener('click', () => {
  progress.calm = !progress.calm;
  toast(progress.calm ? 'Calm motion: the lens blinks slowly.' : 'Full motion on.');
  saveProgress(); sfx.playClick(); syncHud();
});
const lensBtn = $('btn-lens');
lensBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); setLens(true); });
lensBtn.addEventListener('click', (e) => {
  // Keyboard activation (Enter/Space on the focused button) toggles the lens;
  // pointer clicks are already handled by pointerdown/up above.
  if (e.detail === 0) setLens(!S.lensActive);
});
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) {
  lensBtn.addEventListener(ev, () => setLens(false));
}
$('btn-end-map').addEventListener('click', () => {
  $('overlay-end').classList.remove('open');
  openMap();
  S.mapFromEnd = true;
});
$('btn-end-retry').addEventListener('click', () => startLevel(S.level));
$('btn-end-next').addEventListener('click', () => {
  if (S.won) startLevel(S.level === 11 ? 0 : S.level + 1);
  else { S.relax = true; saveProgress(); startLevel(S.level); }
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 42 : 18;
  const mapOpen = $('overlay-map').classList.contains('open');
  const endOpen = $('overlay-end').classList.contains('open');
  if (mapOpen || endOpen) {
    if (key === 'escape' && mapOpen) { closeOverlays(); return; }
    if (key === 'tab') {
      // Focus trap: Tab cycles only among the open dialog's own controls.
      const dialog = mapOpen ? $('overlay-map') : $('overlay-end');
      const focusables = [...dialog.querySelectorAll('button:not([disabled])')];
      if (!focusables.length) { event.preventDefault(); return; }
      const idx = focusables.indexOf(document.activeElement);
      const next = event.shiftKey
        ? focusables[(idx <= 0 ? focusables.length : idx) - 1]
        : focusables[(idx + 1) % focusables.length];
      event.preventDefault();
      next.focus();
    }
    return;
  }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
  if (key === ' ' && document.activeElement?.tagName !== 'BUTTON') event.preventDefault();
  if (key === 'arrowleft' || key === 'a') S.cross.x = Math.max(0, S.cross.x - step);
  else if (key === 'arrowright' || key === 'd') S.cross.x = Math.min(W, S.cross.x + step);
  else if (key === 'arrowup' || key === 'w') S.cross.y = Math.max(0, S.cross.y - step);
  else if (key === 'arrowdown' || key === 's') S.cross.y = Math.min(H, S.cross.y + step);
  else if (key === 'enter' || key === ' ') {
    if (document.activeElement?.tagName === 'BUTTON') return;
    S.cross.show = true;
    markAt(S.cross.x, S.cross.y, 'right');
    return;
  }
  else if (key === 'h') { useHint(); return; }
  else if (key === 'b') { if (!event.repeat) setLens(true); return; }
  else if (key === 'z') { $('btn-zoom').click(); return; }
  else if (key === 'p' || key === 'escape') { $('btn-pause').click(); return; }
  else if (key === 'r') { startLevel(S.level); return; }
  else if (key === 'm') { $('btn-mute').click(); return; }
  else return;
  S.cross.show = true;
});
document.addEventListener('keyup', (event) => {
  // While paused or a dialog is open the lens clock is frozen; releasing B
  // there must not burn the charge.
  if (S.paused || $('overlay-map').classList.contains('open') ||
      $('overlay-end').classList.contains('open')) return;
  if (event.key.toLowerCase() === 'b') setLens(false);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !S.over && !SHOT) { S.paused = true; syncHud(); }
});
window.addEventListener('blur', () => {
  if (!S.over && !SHOT) { S.paused = true; syncHud(); }
});

// Deterministic screenshot states: real game, real markers, frozen clock.
function setupShot() {
  if (!SHOT) return;
  if (SHOT === 'play') {
    startLevel(5);
    [0, 1, 2].forEach((i) => S.found.add(S.scene.diffs[i].id));
    S.score = 350; S.streak = 3; S.bestStreak = 3; S.timeLeft = 84;
    S.cross = { x: 392, y: 128, show: true };
    toast('Found! +150 · 4 still to find.');
  } else if (SHOT === 'lens') {
    startLevel(0);
    [0, 1].forEach((i) => S.found.add(S.scene.diffs[i].id));
    S.score = 200; S.streak = 2;
    S.lensCharges = 2; S.lensUsed = 1; S.lensActive = true;
    S.lensUntil = Number.POSITIVE_INFINITY;
    toast('Blink lens on — the changed copy flickers against the original.');
  } else if (SHOT === 'map') {
    progress.stars = [3, 3, 2, 3, 2, 0, 0, 0, 0, 0, 0, 0];
    progress.unlocked = 5;
    startLevel(5);
    toast('');
    openMap();
  } else if (SHOT === 'win') {
    startLevel(5);
    S.scene.diffs.forEach((d) => S.found.add(d.id));
    S.score = 1100; S.streak = 7; S.bestStreak = 7; S.timeLeft = 71;
    toast('');
    finishLevel(true);
  }
  syncHud();
}

sfx.setMuted(progress.muted);
startLevel(Math.min(progress.unlocked, 11));
setupShot();
requestAnimationFrame(frame);
