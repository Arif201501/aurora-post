// Aurora Post — entry program (Node 22, standard library only).
//
// The game itself is the static site under game/: game/index.html plus its
// ES modules, playable offline in a desktop browser with no network request.
// This program hands the entry in: it copies game/ and screenshots/ beside
// this file into the output directory and writes dossier.json there with the
// vendored make.fun library, exactly as the kit starter does.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally with `node serve.ts`, then open the printed address.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition: only text_max_bytes shapes the
// dossier bytes; the rest refuse an entry the scorer would refuse anyway
// (more than 4 screenshots, one over 256 KiB, an oversized game tree).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Fail loudly and early when the entry tree is incomplete, instead of
// handing the grader a dossier built from half a game.
for (const required of ['game/index.html', 'game/src/main.js', 'screenshots']) {
  if (!existsSync(join(here, required))) {
    console.error(`aurora-post: missing ${required}; entry is incomplete`);
    process.exit(1);
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`aurora-post: dossier.json written (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`aurora-post: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
