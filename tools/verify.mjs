// tools/verify.mjs — headless logic checks for Aurora Post.
// Run: node tools/verify.mjs
// Proves every level registers exactly its promised differences, each one
// really changes the painted object, differences are spread out, and the
// same level always builds the same scene (deterministic).

import { LEVELS, buildLevel } from '../game/src/levels.js';

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
}

for (let level = 0; level < 12; level += 1) {
  const a = buildLevel(level);
  const b = buildLevel(level);
  check(`level ${level + 1} diff count`, a.diffs.length === LEVELS[level].diffs,
        `${a.diffs.length} registered, ${LEVELS[level].diffs} promised`);
  check(`level ${level + 1} deterministic`,
        JSON.stringify(a.objects) === JSON.stringify(b.objects) &&
        JSON.stringify(a.changed) === JSON.stringify(b.changed));
  const changedIdx = a.objects
    .map((obj, i) => (JSON.stringify(obj) !== JSON.stringify(a.changed[i]) ? i : -1))
    .filter((i) => i >= 0);
  check(`level ${level + 1} only registered objects change`,
        changedIdx.length === a.diffs.length,
        `${changedIdx.length} objects differ between panels`);
  let minGap = Infinity;
  for (let i = 0; i < a.diffs.length; i += 1) {
    for (let j = i + 1; j < a.diffs.length; j += 1) {
      minGap = Math.min(minGap, Math.hypot(a.diffs[i].x - a.diffs[j].x, a.diffs[i].y - a.diffs[j].y));
    }
  }
  check(`level ${level + 1} differences spread out`, minGap >= 90, `closest pair ${Math.round(minGap)}px`);
  const inside = a.diffs.every((d) => d.x > 20 && d.x < 740 && d.y > 30 && d.y < 505 && d.r >= 36);
  check(`level ${level + 1} differences inside frame with fair hit radius`, inside);
  const kinds = new Set(a.diffs.map((d) => d.kind));
  check(`level ${level + 1} varied difference kinds`, kinds.size >= Math.min(5, a.diffs.length),
        [...kinds].join(', '));
}

console.log(failures === 0 ? '\nALL CHECKS PASS' : `\n${failures} CHECKS FAILED`);
process.exit(failures === 0 ? 0 : 1);
