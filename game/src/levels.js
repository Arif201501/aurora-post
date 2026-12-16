// levels.js — the four worlds of the Night Mail Route, their hand-placed
// scene objects, and the seeded builder that turns a level number into one
// scene graph plus a registered list of differences. Panel B is always the
// same graph with only those registered differences applied, so the answer
// key can never disagree with the pictures.

export const W = 760;
export const H = 520;

export function rng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// o(kind, x, y, size, colour, extra) — one painted object in a scene.
// extra: { flip, lit, n (sub-count), pat ('plain'|'stripe'|'dot'), r (hit radius) }
function o(kind, x, y, s, c, extra = {}) {
  return { kind, x, y, s, c, flip: !!extra.flip, lit: extra.lit !== false,
           n: extra.n ?? 3, pat: extra.pat || 'plain', r: extra.r || Math.max(30, s * 0.62) };
}

export const WORLDS = [
  {
    id: 'aurora', name: 'Aurora Post', icon: '✉',
    sky: ['#101c4e', '#3a5a8c'], ground: '#dfe9f5', far: '#27406e', accent: '#39d0c4',
    objects: [
      o('cabin', 118, 348, 118, '#8a4b2d', { n: 3 }),
      o('pine', 238, 330, 104, '#1e5c46'),
      o('lamp', 318, 356, 78, '#2c3550', { lit: true }),
      o('mailbox', 392, 392, 62, '#c23b4e', { pat: 'stripe' }),
      o('snowman', 478, 368, 88, '#ffffff', { n: 3 }),
      o('sled', 584, 412, 92, '#b03a2e', { n: 2 }),
      o('fox', 672, 420, 66, '#e07b39'),
      o('pine', 52, 300, 78, '#256b50'),
      o('pine', 700, 318, 96, '#1e5c46'),
      o('crate', 262, 430, 56, '#a9713d', { pat: 'stripe' }),
      o('gift', 340, 448, 46, '#7b4bb7', { pat: 'dot' }),
      o('sign', 548, 330, 74, '#6e4a26', { n: 2 }),
      o('fence', 150, 452, 96, '#7a5a38', { n: 5 }),
      o('lamp', 640, 352, 70, '#2c3550', { lit: true }),
      o('gift', 452, 456, 42, '#2e8b8b', { pat: 'stripe' }),
      o('crate', 84, 448, 50, '#96622f'),
      o('fox', 206, 452, 54, '#d96f30', { flip: true }),
      o('mailbox', 700, 452, 54, '#2e6fb7'),
      o('snowball', 300, 478, 40, '#ffffff', { n: 2 }),
      o('lantern', 420, 300, 52, '#e8a93c', { lit: true }),
      o('flag', 118, 238, 64, '#ff6b8a', { pat: 'stripe' }),
      o('flag', 612, 252, 58, '#39d0c4'),
      o('barrel', 516, 452, 52, '#7a4a2a', { pat: 'stripe' }),
      o('gift', 612, 472, 40, '#c23b4e', { pat: 'dot' }),
    ],
  },
  {
    id: 'sahara', name: 'Sahara Caravan', icon: '✉',
    sky: ['#f7b267', '#f4845f'], ground: '#f2cc8f', far: '#d98a4b', accent: '#8a3324',
    objects: [
      o('tent', 130, 356, 126, '#b5522f', { pat: 'stripe', n: 3 }),
      o('palm', 268, 322, 112, '#2e7d4f'),
      o('camel', 408, 384, 108, '#c98d4e', { n: 2 }),
      o('jar', 516, 424, 58, '#7b4bb7', { pat: 'dot' }),
      o('lantern', 596, 356, 66, '#e8a93c', { lit: true }),
      o('cart', 682, 420, 92, '#8a5a30', { n: 3 }),
      o('palm', 56, 338, 88, '#35915c'),
      o('tent', 664, 330, 96, '#2e6f6a', { pat: 'dot' }),
      o('crate', 214, 440, 54, '#a9713d', { pat: 'stripe' }),
      o('rug', 330, 462, 84, '#a62b4a', { pat: 'stripe', n: 4 }),
      o('sign', 478, 318, 72, '#6e4a26', { n: 2 }),
      o('cactus', 96, 440, 72, '#2e7d4f', { n: 2 }),
      o('jar', 436, 452, 48, '#2e8b8b'),
      o('flag', 130, 238, 62, '#ffd166', { pat: 'stripe' }),
      o('flag', 560, 262, 56, '#a62b4a'),
      o('rock', 286, 478, 52, '#b08968'),
      o('rock', 624, 478, 46, '#9c7a5a'),
      o('barrel', 168, 470, 48, '#7a4a2a', { pat: 'stripe' }),
      o('gift', 712, 470, 42, '#7b4bb7', { pat: 'dot' }),
      o('lamp', 352, 348, 70, '#5a3a22', { lit: true }),
      o('fox', 540, 466, 52, '#d9a05b', { flip: true }),
      o('mailbox', 44, 472, 52, '#2e6fb7'),
      o('lantern', 452, 268, 50, '#ff8fa3', { lit: true }),
      o('crate', 716, 372, 50, '#96622f'),
    ],
  },
  {
    id: 'jungle', name: 'Jungle Railway', icon: '✉',
    sky: ['#bfe3c0', '#6db784'], ground: '#4e7a45', far: '#35684c', accent: '#e8a93c',
    objects: [
      o('train', 210, 392, 190, '#2e6f6a', { n: 3, pat: 'stripe' }),
      o('tree', 420, 318, 124, '#2e7d4f', { n: 4 }),
      o('hut', 566, 360, 112, '#a9713d', { n: 2 }),
      o('signal', 676, 348, 84, '#333a45', { lit: true, n: 2 }),
      o('parrot', 96, 268, 58, '#e04f5f', { pat: 'stripe' }),
      o('crate', 470, 446, 56, '#96622f', { pat: 'stripe' }),
      o('flower', 330, 462, 52, '#ff8fa3', { n: 5 }),
      o('lamp', 622, 446, 68, '#2c3550', { lit: true }),
      o('tree', 56, 340, 102, '#35915c', { n: 3 }),
      o('tree', 712, 300, 92, '#256b50', { n: 4 }),
      o('mailbox', 140, 458, 56, '#c23b4e', { pat: 'dot' }),
      o('barrel', 540, 458, 52, '#7a4a2a', { pat: 'stripe' }),
      o('sign', 368, 330, 70, '#6e4a26', { n: 2 }),
      o('flower', 640, 478, 46, '#ffd166', { n: 4 }),
      o('flower', 236, 482, 44, '#7b4bb7', { n: 5 }),
      o('parrot', 486, 252, 52, '#2e8b8b', { flip: true }),
      o('gift', 428, 478, 42, '#c23b4e', { pat: 'stripe' }),
      o('rock', 92, 486, 48, '#8a927f'),
      o('lantern', 300, 282, 50, '#e8a93c', { lit: true }),
      o('flag', 566, 262, 58, '#ff6b8a', { pat: 'stripe' }),
      o('fox', 700, 462, 54, '#c98d4e'),
      o('crate', 176, 486, 46, '#a9713d'),
      o('vine', 648, 210, 76, '#2e7d4f', { n: 4 }),
      o('vine', 150, 196, 68, '#35915c', { n: 3 }),
    ],
  },
  {
    id: 'ember', name: 'Ember Isles', icon: '✉',
    sky: ['#3b2d5c', '#c65d3b'], ground: '#5c4a52', far: '#46324a', accent: '#ffc857',
    objects: [
      o('lighthouse', 128, 330, 150, '#e8e3d5', { pat: 'stripe', lit: true, n: 3 }),
      o('hut', 300, 372, 108, '#8a5a30', { n: 2 }),
      o('palm', 436, 330, 108, '#2e7d4f'),
      o('boat', 590, 420, 130, '#b5522f', { pat: 'stripe', n: 2 }),
      o('crab', 486, 462, 60, '#e04f5f', { n: 2 }),
      o('turtle', 196, 458, 74, '#3f8f6a', { pat: 'dot' }),
      o('shell', 340, 472, 50, '#ffb3c1', { pat: 'stripe' }),
      o('lantern', 682, 340, 62, '#ffc857', { lit: true }),
      o('palm', 52, 356, 86, '#35915c'),
      o('rock', 700, 462, 58, '#6b5a6e'),
      o('crate', 248, 452, 52, '#96622f', { pat: 'stripe' }),
      o('barrel', 404, 452, 50, '#7a4a2a', { pat: 'stripe' }),
      o('flag', 300, 268, 60, '#39d0c4', { pat: 'stripe' }),
      o('flag', 620, 300, 54, '#ff6b8a'),
      o('mailbox', 84, 466, 54, '#2e6fb7', { pat: 'dot' }),
      o('gift', 536, 478, 42, '#7b4bb7', { pat: 'stripe' }),
      o('sign', 508, 344, 68, '#6e4a26', { n: 2 }),
      o('lamp', 372, 330, 66, '#2c3550', { lit: true }),
      o('shell', 640, 482, 44, '#ffd6a5'),
      o('crab', 120, 492, 48, '#d96f30', { flip: true }),
      o('rock', 452, 492, 44, '#7a687c'),
      o('lantern', 210, 300, 48, '#ff8fa3', { lit: true }),
      o('turtle', 716, 398, 60, '#35915c', { flip: true }),
      o('gift', 452, 402, 40, '#2e8b8b', { pat: 'dot' }),
    ],
  },
];

// Twelve stops: differences grow, the clock tightens, worlds rotate.
export const LEVELS = [
  { diffs: 5, time: 0 },   { diffs: 5, time: 0 },   { diffs: 6, time: 170 },
  { diffs: 6, time: 165 }, { diffs: 7, time: 160 }, { diffs: 7, time: 155 },
  { diffs: 8, time: 150 }, { diffs: 8, time: 145 }, { diffs: 9, time: 140 },
  { diffs: 9, time: 130 }, { diffs: 10, time: 122 }, { diffs: 10, time: 115 },
];

const SWAP = { crate: 'barrel', barrel: 'crate', gift: 'jar', jar: 'gift',
               lamp: 'lantern', lantern: 'lamp', fox: 'crab', crab: 'fox',
               shell: 'rock', rock: 'shell', mailbox: 'sign', sign: 'mailbox' };
const RECOLOUR = ['#c23b4e', '#2e6fb7', '#2e8b8b', '#7b4bb7', '#e07b39', '#35915c', '#e8a93c'];

// Build one level: returns { world, objects, changed, diffs } where `changed`
// is the object list for panel B and `diffs` the registered differences.
export function buildLevel(levelIndex) {
  const world = WORLDS[Math.floor(levelIndex / 3)];
  const spec = LEVELS[levelIndex];
  const rand = rng(1000 + levelIndex * 7919);
  // A small seeded jitter keeps the three stops in a world from looking cloned,
  // while staying identical between the two panels.
  const objects = world.objects.map((src) => ({
    ...src,
    x: src.x + Math.round((rand() - 0.5) * 10),
    y: src.y + Math.round((rand() - 0.5) * 6),
  }));
  // Pick difference slots greedily over many seeded shuffles, keeping the
  // set whose closest pair is farthest apart; relax spacing only if needed.
  let picked = [];
  for (const spacing of [126, 116, 106, 96, 86]) {
    let best = null;
    for (let attempt = 0; attempt < 240; attempt += 1) {
      const order = objects.map((_, i) => i).sort(() => rand() - 0.5);
      const trial = [];
      for (const i of order) {
        if (trial.length >= spec.diffs) break;
        const a = objects[i];
        if (trial.every((j) => Math.hypot(a.x - objects[j].x, a.y - objects[j].y) >= spacing)) trial.push(i);
      }
      if (trial.length < spec.diffs) continue;
      let minGap = Infinity;
      for (let i = 0; i < trial.length; i += 1) {
        for (let j = i + 1; j < trial.length; j += 1) {
          minGap = Math.min(minGap, Math.hypot(objects[trial[i]].x - objects[trial[j]].x,
                                               objects[trial[i]].y - objects[trial[j]].y));
        }
      }
      if (!best || minGap > best.minGap) best = { trial, minGap };
    }
    if (best) { picked = best.trial; break; }
  }
  const kinds = ['hide', 'recolour', 'flip', 'count', 'lit', 'scale', 'move', 'swap'];
  // A flip must be visible: only asymmetric painters may flip.
  const flippable = ['fox', 'crab', 'turtle', 'parrot', 'boat', 'sled', 'camel',
                     'sign', 'flag', 'mailbox', 'train', 'palm', 'lamp', 'tent', 'snowman'];
  // Count only where the painter really draws n sub-elements.
  const countable = ['cabin', 'tent', 'pine', 'palm', 'tree', 'vine', 'snowman',
                     'snowball', 'sled', 'crate', 'jar', 'sign', 'fence', 'camel', 'cart',
                     'cactus', 'rug', 'rock', 'train', 'signal', 'flower', 'lighthouse',
                     'boat', 'turtle', 'shell'];
  const applies = (kind, obj) =>
    (kind !== 'swap' || !!SWAP[obj.kind]) &&
    (kind !== 'lit' || ['lamp', 'lantern', 'signal', 'lighthouse'].includes(obj.kind)) &&
    (kind !== 'count' || countable.includes(obj.kind)) &&
    (kind !== 'flip' || flippable.includes(obj.kind));
  const changed = objects.map((obj) => ({ ...obj }));
  const usedKinds = new Set();
  const diffs = picked.map((idx, k) => {
    const before = objects[idx];
    const after = changed[idx];
    // Rotate through kinds, preferring one not used yet on this level and
    // one that visibly applies to this object.
    const rotated = kinds.map((_, i) => kinds[(i + k + levelIndex) % kinds.length]);
    const kind = rotated.find((cand) => !usedKinds.has(cand) && applies(cand, before))
      || rotated.find((cand) => applies(cand, before))
      || 'recolour';
    usedKinds.add(kind);
    if (kind === 'hide') after.hidden = true;
    if (kind === 'recolour') {
      after.c = RECOLOUR.find((c) => c !== before.c && Math.abs(RECOLOUR.indexOf(c) - RECOLOUR.indexOf(before.c)) !== 0) || '#c23b4e';
      if (after.c === before.c) after.c = '#2e6fb7';
      after.pat = before.pat === 'stripe' ? 'dot' : 'stripe';
    }
    if (kind === 'flip') after.flip = !before.flip;
    if (kind === 'count') after.n = before.n >= 4 ? before.n - 2 : before.n + 2;
    if (kind === 'lit') after.lit = !before.lit;
    if (kind === 'scale') {
      let factor = k % 2 ? 1.38 : 0.68;
      // Never grow an object out of the frame; shrink instead.
      const grown = before.s * factor;
      if (before.x - grown * 0.95 < 0 || before.x + grown * 0.95 > W ||
          before.y - grown * 0.95 < 0 || before.y + grown * 0.8 > H) factor = 0.68;
      after.s = Math.round(before.s * factor);
    }
    if (kind === 'move') {
      // Step to whichever nearby spot stays visible: score by painter extent
      // (not just centre distance) and penalise overlap with objects drawn
      // later (larger y paints on top), so the moved piece never lands
      // hidden behind a neighbour's canopy or roof.
      const others = objects.filter((_, j) => j !== idx);
      const selfR = before.s * 0.45;
      const score = (nx, ny) => {
        let worst = 999;
        for (const o of others) {
          const dist = Math.hypot(nx - o.x, ny - o.y);
          const gap = dist - (selfR + o.s * 0.72);
          const weighted = o.y > before.y ? gap * 3 : gap;
          if (weighted < worst) worst = weighted;
        }
        return worst;
      };
      const options = [[64, 0], [-64, 0], [48, -44], [-48, -44], [48, 44], [-48, 44], [0, -60], [0, 60]]
        .filter(([dx, dy]) => before.x + dx >= 48 && before.x + dx <= W - 48 &&
                              before.y + dy >= 48 && before.y + dy <= H - 40);
      const [dx, dy] = options.sort((a, b) =>
        score(before.x + b[0], before.y + b[1]) - score(before.x + a[0], before.y + a[1]))[0] ?? [64, 0];
      after.x = before.x + dx;
      after.y = before.y + dy;
    }
    if (kind === 'swap') after.kind = SWAP[before.kind];
    return { id: k, kind, x: after.x, y: after.y, ox: before.x, oy: before.y,
             r: Math.max(36, before.r), label: `${before.kind} ${kind}` };
  });
  return { world, objects, changed, diffs, spec };
}
