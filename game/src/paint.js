// paint.js — every picture in Aurora Post is drawn here from canvas
// primitives: layered backdrops per world and one painter per object kind.
// No images, no fonts, no network; the same graph always paints the same scene.

import { W, H, rng } from './levels.js';

const INK = '#1d2440';

function circle(g, x, y, r, fill) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function ellipse(g, x, y, rx, ry, fill) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function rect(g, x, y, w, h, fill) {
  g.beginPath(); g.rect(x, y, w, h);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function rrect(g, x, y, w, h, r, fill) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function tri(g, x1, y1, x2, y2, x3, y3, fill) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function line(g, x1, y1, x2, y2, colour, width) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = colour; g.lineWidth = width; g.lineCap = 'round'; g.stroke();
}
function outline(g, width = 3) {
  g.strokeStyle = INK; g.lineWidth = width; g.lineJoin = 'round'; g.stroke();
}
function glow(g, x, y, r, colour) {
  const grad = g.createRadialGradient(x, y, 2, x, y, r);
  grad.addColorStop(0, colour); grad.addColorStop(1, 'rgba(255,220,130,0)');
  g.fillStyle = grad; circle(g, x, y, r, grad);
}
function pattern(g, obj, x, y, w, h, clipShape = 6) {
  if (obj.pat === 'plain') return;
  g.save(); g.beginPath();
  if (clipShape && typeof clipShape === 'object') g.arc(clipShape.cx, clipShape.cy, clipShape.r, 0, Math.PI * 2);
  else if (clipShape === true) g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  else if (typeof clipShape === 'number') g.roundRect(x, y, w, h, clipShape);
  else g.rect(x, y, w, h);
  g.clip();
  if (obj.pat === 'stripe') {
    g.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = -2; i * 18 < w + 18; i++) rect(g, x + i * 18, y, 8, h);
  } else {
    g.fillStyle = 'rgba(255,255,255,.7)';
    for (let i = 0; i * 26 < w; i++) for (let j = 0; j * 24 < h; j++) circle(g, x + 10 + i * 26, y + 9 + j * 24, 4);
  }
  g.restore();
}

export function paintBackdrop(g, world, t, calm) {
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, world.sky[0]); sky.addColorStop(1, world.sky[1]);
  rect(g, 0, 0, W, H, sky);
  const rand = rng(world.id.length * 131 + 7);
  if (world.id === 'aurora' || world.id === 'ember') {
    g.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 70; i++) circle(g, rand() * W, rand() * 240, rand() * 1.8 + 0.6);
    circle(g, 664, 74, 30, '#f7ead0'); circle(g, 652, 66, 26, world.sky[0]);
  }
  if (world.id === 'aurora') {
    const sway = calm ? 0 : Math.sin(t / 2400) * 14;
    for (const [off, col] of [[0, 'rgba(57,208,196,.5)'], [34, 'rgba(123,75,183,.45)'], [68, 'rgba(126,224,138,.4)']]) {
      g.beginPath(); g.moveTo(-20, 66 + off);
      g.bezierCurveTo(200, 10 + off + sway, 430, 130 + off - sway, 790, 40 + off);
      g.lineTo(790, 96 + off);
      g.bezierCurveTo(430, 180 + off - sway, 200, 70 + off + sway, -20, 120 + off);
      g.closePath(); g.fillStyle = col; g.fill();
    }
    tri(g, -30, 400, 150, 210, 320, 400, world.far);
    tri(g, 250, 400, 470, 190, 680, 400, '#1d335c');
    tri(g, 520, 400, 680, 240, 800, 400, world.far);
    tri(g, 118, 248, 150, 210, 182, 248, '#ffffff');
    tri(g, 432, 232, 470, 190, 508, 232, '#ffffff');
  }
  if (world.id === 'sahara') {
    circle(g, 628, 92, 44, '#ffe3a3'); glow(g, 628, 92, 110, 'rgba(255,200,90,.55)');
    ellipse(g, 150, 420, 330, 90, '#e5a95e');
    ellipse(g, 620, 430, 360, 100, '#dda050');
    ellipse(g, 380, 452, 420, 80, '#eab26a');
  }
  if (world.id === 'jungle') {
    circle(g, 96, 76, 34, '#fff3b0'); glow(g, 96, 76, 90, 'rgba(255,240,160,.5)');
    for (let i = 0; i < 9; i++) {
      const x = i * 92 + 20;
      tri(g, x - 58, 404, x, 210 + (i % 3) * 34, x + 58, 404, i % 2 ? '#2c5c40' : world.far);
    }
    rect(g, 0, 470, W, 12, '#6e4a26');
    for (let x = 8; x < W; x += 34) rect(g, x, 464, 18, 24, '#54381d');
    line(g, 0, 472, W, 472, '#c9ced6', 4); line(g, 0, 484, W, 484, '#c9ced6', 4);
  }
  if (world.id === 'ember') {
    tri(g, 250, 404, 400, 150, 560, 404, '#4a3348');
    tri(g, 356, 228, 400, 150, 446, 228, '#5c4054');
    ellipse(g, 400, 176, 34, 12, '#ff7a3c');
    const drip = calm ? 0 : (t / 90) % 26;
    line(g, 392, 188, 380, 300 + drip, '#ff8c42', 9);
    line(g, 414, 188, 428, 272 + drip, '#ffb347', 7);
    ellipse(g, 120, 448, 300, 70, '#4c3a4c');
    ellipse(g, 660, 456, 320, 76, '#54404e');
  }
  rect(g, 0, 404, W, H - 404, world.id === 'jungle' ? 'rgba(0,0,0,0)' : world.ground);
  if (world.id === 'aurora') {
    ellipse(g, 200, 470, 300, 54, '#eef4fb'); ellipse(g, 600, 486, 320, 50, '#e4eef9');
  }
  if (world.id === 'ember') {
    rect(g, 0, 486, W, 34, '#2e5f7a');
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      g.beginPath(); g.arc(70 + i * 128, 500, 26, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    }
  }
}

function windows(g, obj, x, y, count, litColour = '#ffd166') {
  for (let i = 0; i < count; i++) {
    const wx = x + i * 26;
    rrect(g, wx, y, 18, 22, 3, obj.lit ? litColour : '#33405e'); outline(g, 2);
    line(g, wx + 9, y, wx + 9, y + 22, INK, 2);
  }
}

const PAINTERS = {
  cabin(g, o) {
    const w = o.s * 1.25, h = o.s * 0.78, x = o.x - w / 2, y = o.y - h / 2;
    rrect(g, x, y + h * 0.28, w, h * 0.72, 6, o.c); outline(g);
    pattern(g, o, x, y + h * 0.28, w, h * 0.72, 6);
    tri(g, x - 12, y + h * 0.34, o.x, y - h * 0.34, x + w + 12, y + h * 0.34, '#5c3421'); outline(g);
    tri(g, o.x - 34, y - h * 0.02, o.x, y - h * 0.34, o.x + 34, y - h * 0.02, '#ffffff');
    rect(g, x + w * 0.72, y - h * 0.3, 16, 34, '#7a4a3a'); outline(g, 2);
    rrect(g, o.x - 15, y + h * 0.52, 30, h * 0.48, 4, '#4a2c17'); outline(g, 2);
    circle(g, o.x + 8, y + h * 0.76, 3.5, '#ffc857');
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? 0 : -0.36 + (i / (o.n - 1)) * 0.72;
      rrect(g, o.x + fx * w - 9, y + h * 0.34, 18, 22, 3, o.lit ? '#ffd166' : '#33405e');
      outline(g, 2);
    }
  },
  hut(g, o) {
    const w = o.s * 1.2, h = o.s * 0.8, x = o.x - w / 2, y = o.y - h / 2;
    rrect(g, x, y + h * 0.3, w, h * 0.7, 6, o.c); outline(g);
    pattern(g, o, x, y + h * 0.3, w, h * 0.7, 6);
    tri(g, x - 16, y + h * 0.38, o.x, y - h * 0.42, x + w + 16, y + h * 0.38, '#c9a24b'); outline(g);
    for (let i = 0; i < 5; i++) line(g, x + 8 + i * (w / 5), y + h * 0.3, o.x, y - h * 0.36, 'rgba(90,60,20,.5)', 3);
    rrect(g, o.x - 14, y + h * 0.54, 28, h * 0.46, 4, '#54381d'); outline(g, 2);
    windows(g, o, x + 12, y + h * 0.46, Math.min(o.n, 2));
  },
  tent(g, o) {
    const w = o.s * 1.35, h = o.s * 0.92, x = o.x - w / 2, y = o.y + h / 2;
    tri(g, x, y, o.x, y - h, x + w, y, o.c); outline(g);
    g.save(); g.beginPath(); g.moveTo(x, y); g.lineTo(o.x, y - h); g.lineTo(x + w, y); g.closePath(); g.clip();
    pattern(g, o, x, y - h, w, h, 'rect'); g.restore();
    tri(g, o.x - 24, y, o.x, y - h * 0.58, o.x + 24, y, '#3a2417'); outline(g, 2);
    line(g, o.x, y - h, o.x, y - h - 26, INK, 3);
    tri(g, o.x, y - h - 26, o.x + (o.flip ? -30 : 30), y - h - 18, o.x, y - h - 9, '#ffd166'); outline(g, 2);
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? 0.5 : 0.14 + (i / (o.n - 1)) * 0.72;
      circle(g, x + fx * w, y - 8, 5, '#ffd166');
    }
  },
  pine(g, o) {
    const h = o.s * 1.5;
    rect(g, o.x - 7, o.y + h * 0.22, 14, h * 0.3, '#5c3a21'); outline(g, 2);
    for (let i = 0; i < 3; i++) {
      const w = o.s * (1.05 - i * 0.26), y = o.y + h * 0.3 - i * h * 0.3;
      tri(g, o.x - w / 2, y, o.x, y - h * 0.42, o.x + w / 2, y, o.c); outline(g, 2);
    }
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? 0 : -0.3 + (i / (o.n - 1)) * 0.6;
      circle(g, o.x + fx * o.s, o.y - h * 0.08 + (i % 2) * 26, 5, '#ff6b8a');
    }
  },
  palm(g, o) {
    const h = o.s * 1.35, bend = o.flip ? -26 : 26;
    g.beginPath(); g.moveTo(o.x, o.y + h * 0.5);
    g.quadraticCurveTo(o.x + bend * 0.4, o.y, o.x + bend, o.y - h * 0.5);
    g.strokeStyle = '#8a5a30'; g.lineWidth = 13; g.lineCap = 'round'; g.stroke();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      g.beginPath(); g.moveTo(o.x + bend, o.y - h * 0.5);
      g.quadraticCurveTo(o.x + bend + Math.cos(a) * o.s * 0.55, o.y - h * 0.5 - Math.sin(a) * o.s * 0.5,
                         o.x + bend + Math.cos(a) * o.s * 0.85, o.y - h * 0.5 - Math.sin(a) * o.s * 0.28 + 22);
      g.strokeStyle = o.c; g.lineWidth = 8; g.stroke();
    }
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? 0 : -14 + (i / (o.n - 1)) * 28;
      circle(g, o.x + bend + fx, o.y - h * 0.44, 7, '#6e4a26');
    }
  },
  tree(g, o) {
    rect(g, o.x - 9, o.y + o.s * 0.1, 18, o.s * 0.55, '#5c3a21'); outline(g, 2);
    const blobs = [[0, -0.42, 0.52], [-0.4, -0.12, 0.4], [0.4, -0.12, 0.4], [0, -0.05, 0.46]];
    for (const [dx, dy, r] of blobs) { circle(g, o.x + dx * o.s, o.y + dy * o.s, r * o.s, o.c); outline(g, 2); }
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? 0 : -0.36 + (i / (o.n - 1)) * 0.72;
      circle(g, o.x + fx * o.s, o.y - o.s * (0.18 + (i % 2) * 0.3), 6, '#ffb347');
    }
  },
  vine(g, o) {
    for (let v = 0; v < o.n; v++) {
      const x = o.x - o.s / 2 + v * (o.s / Math.max(1, o.n - 1 || 1));
      g.beginPath(); g.moveTo(x, o.y - o.s / 2);
      g.bezierCurveTo(x + 14, o.y - o.s / 6, x - 14, o.y + o.s / 6, x + 6, o.y + o.s / 2);
      g.strokeStyle = o.c; g.lineWidth = 5; g.stroke();
      for (let i = 0; i < 3; i++) ellipse(g, x + (i % 2 ? 12 : -12), o.y - o.s / 4 + i * o.s / 4, 11, 6, o.c);
    }
  },
  lamp(g, o) {
    line(g, o.x, o.y + o.s * 0.55, o.x, o.y - o.s * 0.4, o.c, 8);
    line(g, o.x, o.y - o.s * 0.4, o.x + (o.flip ? -24 : 24), o.y - o.s * 0.48, o.c, 7);
    const lx = o.x + (o.flip ? -28 : 28), ly = o.y - o.s * 0.38;
    if (o.lit) glow(g, lx, ly, 52, 'rgba(255,205,100,.75)');
    circle(g, lx, ly, 13, o.lit ? '#ffd166' : '#5a6478'); outline(g, 2);
    tri(g, lx - 17, ly - 10, lx, ly - 26, lx + 17, ly - 10, o.c); outline(g, 2);
    rect(g, o.x - 14, o.y + o.s * 0.52, 28, 8, o.c);
  },
  lantern(g, o) {
    line(g, o.x, o.y - o.s * 0.75, o.x, o.y - o.s * 0.42, INK, 3);
    if (o.lit) glow(g, o.x, o.y, o.s * 0.95, 'rgba(255,205,100,.7)');
    ellipse(g, o.x, o.y, o.s * 0.42, o.s * 0.52, o.lit ? o.c : '#6b7280'); outline(g);
    pattern(g, o, o.x - o.s * 0.42, o.y - o.s * 0.52, o.s * 0.84, o.s * 1.04, true);
    for (let i = -1; i <= 1; i++) {
      g.beginPath(); g.ellipse(o.x, o.y, Math.abs(i) * o.s * 0.2 + 4, o.s * 0.52, 0, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(29,36,64,.55)'; g.lineWidth = 2; g.stroke();
    }
    rect(g, o.x - 12, o.y - o.s * 0.6, 24, 9, INK);
    line(g, o.x, o.y + o.s * 0.52, o.x, o.y + o.s * 0.72, '#c23b4e', 4);
  },
  mailbox(g, o) {
    rect(g, o.x - 5, o.y + o.s * 0.1, 10, o.s * 0.5, '#5c3a21');
    rrect(g, o.x - o.s * 0.55, o.y - o.s * 0.42, o.s * 1.1, o.s * 0.62, o.s * 0.3, o.c); outline(g);
    pattern(g, o, o.x - o.s * 0.55, o.y - o.s * 0.42, o.s * 1.1, o.s * 0.62, o.s * 0.3);
    rect(g, o.x - o.s * 0.34, o.y - o.s * 0.2, o.s * 0.68, 8, INK);
    rrect(g, o.x - 16, o.y - o.s * 0.62, 32, 22, 3, '#ffffff'); outline(g, 2);
    line(g, o.x - 16, o.y - o.s * 0.62, o.x, o.y - o.s * 0.62 + 12, '#c23b4e', 2);
    line(g, o.x + 16, o.y - o.s * 0.62, o.x, o.y - o.s * 0.62 + 12, '#c23b4e', 2);
    const fx = Math.max(24, Math.min(W - 24, o.x + (o.flip ? -o.s * 0.62 : o.s * 0.62)));
    line(g, fx, o.y - o.s * 0.1, fx, o.y - o.s * 0.62, INK, 4);
    rect(g, o.flip ? fx - 22 : fx, o.y - o.s * 0.62, 22, 13, '#ffc857'); outline(g, 2);
  },
  snowman(g, o) {
    circle(g, o.x, o.y + o.s * 0.32, o.s * 0.42, o.c); outline(g, 2);
    circle(g, o.x, o.y - o.s * 0.18, o.s * 0.3, o.c); outline(g, 2);
    circle(g, o.x, o.y - o.s * 0.58, o.s * 0.21, o.c); outline(g, 2);
    circle(g, o.x - 7, o.y - o.s * 0.62, 3, INK); circle(g, o.x + 7, o.y - o.s * 0.62, 3, INK);
    tri(g, o.x, o.y - o.s * 0.56, o.x + (o.flip ? -26 : 26), o.y - o.s * 0.5, o.x, o.y - o.s * 0.46, '#e07b39');
    rect(g, o.x - o.s * 0.2, o.y - o.s * 0.42, o.s * 0.4, 10, '#c23b4e');
    rect(g, o.x + (o.flip ? -o.s * 0.34 : o.s * 0.14), o.y - o.s * 0.42, 12, 30, '#c23b4e');
    for (let i = 0; i < o.n; i++) {
      const fy = o.n === 1 ? 0.05 : -0.2 + (i / (o.n - 1)) * 0.62;
      circle(g, o.x, o.y + fy * o.s, 4, INK);
    }
    line(g, o.x - o.s * 0.26, o.y - o.s * 0.2, o.x - o.s * 0.62, o.y - o.s * 0.48, '#5c3a21', 5);
    line(g, o.x + o.s * 0.26, o.y - o.s * 0.2, o.x + o.s * 0.62, o.y - o.s * 0.4, '#5c3a21', 5);
  },
  snowball(g, o) {
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? 0 : -0.42 + (i / (o.n - 1)) * 0.84;
      circle(g, o.x + fx * o.s, o.y + (i % 2) * 8, o.s * 0.3, o.c); outline(g, 2);
    }
    circle(g, o.x + 6, o.y - o.s * 0.34, o.s * 0.24, o.c); outline(g, 2);
  },
};

Object.assign(PAINTERS, {
  sled(g, o) {
    const d = o.flip ? -1 : 1;
    g.beginPath(); g.moveTo(o.x - o.s * 0.6, o.y + o.s * 0.34);
    g.lineTo(o.x + d * o.s * 0.42, o.y + o.s * 0.34);
    g.quadraticCurveTo(o.x + d * o.s * 0.72, o.y + o.s * 0.3, o.x + d * o.s * 0.7, o.y + o.s * 0.02);
    g.strokeStyle = '#8a5a30'; g.lineWidth = 7; g.lineCap = 'round'; g.stroke();
    rrect(g, o.x - o.s * 0.52, o.y - o.s * 0.02, o.s * 1.04, o.s * 0.3, 8, o.c); outline(g);
    pattern(g, o, o.x - o.s * 0.52, o.y - o.s * 0.02, o.s * 1.04, o.s * 0.3, 8);
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? -0.18 : -0.4 + (i / (o.n - 1)) * 0.52;
      rrect(g, o.x + fx * o.s, o.y - o.s * 0.42, o.s * 0.36, o.s * 0.4, 5,
            i % 2 ? '#2e8b8b' : '#e8a93c');
      outline(g, 2);
      line(g, o.x + (fx + 0.18) * o.s, o.y - o.s * 0.42,
           o.x + (fx + 0.18) * o.s, o.y - o.s * 0.02, '#ffffff', 4);
    }
  },
  fox(g, o) {
    const d = o.flip ? -1 : 1;
    g.beginPath(); g.moveTo(o.x - d * o.s * 0.42, o.y + o.s * 0.1);
    g.quadraticCurveTo(o.x - d * o.s * 0.95, o.y - o.s * 0.28, o.x - d * o.s * 0.78, o.y + o.s * 0.34);
    g.quadraticCurveTo(o.x - d * o.s * 0.5, o.y + o.s * 0.42, o.x - d * o.s * 0.42, o.y + o.s * 0.1);
    g.fillStyle = o.c; g.fill(); outline(g, 2);
    circle(g, o.x - d * o.s * 0.8, o.y + o.s * 0.3, o.s * 0.14, '#ffffff');
    ellipse(g, o.x, o.y + o.s * 0.08, o.s * 0.52, o.s * 0.34, o.c); outline(g, 2);
    for (const lx of [-0.34, -0.12, 0.2, 0.4]) rect(g, o.x + lx * o.s - 5, o.y + o.s * 0.3, 10, o.s * 0.34, o.c);
    circle(g, o.x + d * o.s * 0.52, o.y - o.s * 0.22, o.s * 0.3, o.c); outline(g, 2);
    tri(g, o.x + d * o.s * 0.34, o.y - o.s * 0.44, o.x + d * o.s * 0.44, o.y - o.s * 0.78, o.x + d * o.s * 0.56, o.y - o.s * 0.46, o.c);
    tri(g, o.x + d * o.s * 0.56, o.y - o.s * 0.46, o.x + d * o.s * 0.72, o.y - o.s * 0.74, o.x + d * o.s * 0.76, o.y - o.s * 0.4, o.c);
    tri(g, o.x + d * o.s * 0.66, o.y - o.s * 0.3, o.x + d * o.s * 1.0, o.y - o.s * 0.14, o.x + d * o.s * 0.62, o.y - o.s * 0.02, '#ffffff');
    circle(g, o.x + d * o.s * 0.98, o.y - o.s * 0.15, 4.5, INK);
    circle(g, o.x + d * o.s * 0.58, o.y - o.s * 0.28, 4, INK);
    rect(g, o.x + d * o.s * 0.3, o.y - o.s * 0.06, o.s * 0.3, 9, '#2e8b8b');
  },
  crate(g, o) {
    const w = o.s * 1.1, h = o.s * 0.9, x = o.x - w / 2, y = o.y - h / 2;
    rrect(g, x, y, w, h, 5, o.c); outline(g);
    pattern(g, o, x, y, w, h, 5);
    line(g, x, y, x + w, y + h, 'rgba(60,36,16,.65)', 5);
    line(g, x + w, y, x, y + h, 'rgba(60,36,16,.65)', 5);
    rrect(g, o.x - 17, o.y - 11, 34, 22, 3, '#ffffff'); outline(g, 2);
    for (let i = 0; i < o.n; i++) {
      const lx = o.n === 1 ? o.x : o.x - 11 + (i / (o.n - 1)) * 22;
      line(g, lx, o.y - 5, lx, o.y + 5, INK, 2);
    }
  },
  barrel(g, o) {
    const w = o.s * 0.86, h = o.s * 1.05, x = o.x - w / 2, y = o.y - h / 2;
    rrect(g, x, y, w, h, 14, o.c); outline(g);
    pattern(g, o, x, y, w, h, 14);
    for (const fy of [0.18, 0.5, 0.82]) rect(g, x - 2, y + h * fy - 4, w + 4, 8, '#4a2c17');
    ellipse(g, o.x, y + 4, w / 2, 9, '#c99a63'); outline(g, 2);
  },
  gift(g, o) {
    const w = o.s, h = o.s * 0.86, x = o.x - w / 2, y = o.y - h / 2;
    rrect(g, x, y + 10, w, h - 10, 5, o.c); outline(g);
    pattern(g, o, x, y + 10, w, h - 10, 5);
    rrect(g, x - 4, y, w + 8, 16, 5, o.c); outline(g, 2);
    rect(g, o.x - 6, y, 12, h, '#ffd166');
    ellipse(g, o.x - 13, y - 8, 13, 8, '#ffd166'); outline(g, 2);
    ellipse(g, o.x + 13, y - 8, 13, 8, '#ffd166'); outline(g, 2);
  },
  jar(g, o) {
    g.beginPath();
    g.moveTo(o.x - o.s * 0.24, o.y - o.s * 0.52);
    g.bezierCurveTo(o.x - o.s * 0.58, o.y - o.s * 0.1, o.x - o.s * 0.5, o.y + o.s * 0.5, o.x, o.y + o.s * 0.54);
    g.bezierCurveTo(o.x + o.s * 0.5, o.y + o.s * 0.5, o.x + o.s * 0.58, o.y - o.s * 0.1, o.x + o.s * 0.24, o.y - o.s * 0.52);
    g.closePath(); g.fillStyle = o.c; g.fill(); outline(g);
    pattern(g, o, o.x - o.s * 0.5, o.y - o.s * 0.3, o.s, o.s * 0.8, true);
    ellipse(g, o.x, o.y - o.s * 0.52, o.s * 0.26, 8, '#3a2417'); outline(g, 2);
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? 0 : -0.26 + (i / (o.n - 1)) * 0.52;
      circle(g, o.x + fx * o.s, o.y + o.s * 0.12, 5, '#ffd166');
    }
  },
  sign(g, o) {
    const boardGap = Math.min(o.s * 0.34, (o.s * 0.92) / Math.max(1, o.n));
    rect(g, o.x - 6, o.y - o.s * 0.5, 12, o.s * 1.05, '#6e4a26'); outline(g, 2);
    const d = o.flip ? -1 : 1;
    for (let i = 0; i < o.n; i++) {
      const y = o.y - o.s * 0.48 + i * boardGap, dir = i % 2 ? -d : d;
      g.beginPath();
      const bh = Math.min(o.s * 0.26, boardGap * 0.8);
      g.moveTo(o.x - dir * o.s * 0.18, y); g.lineTo(o.x + dir * o.s * 0.52, y);
      g.lineTo(o.x + dir * o.s * 0.68, y + bh / 2); g.lineTo(o.x + dir * o.s * 0.52, y + bh);
      g.lineTo(o.x - dir * o.s * 0.18, y + bh); g.closePath();
      g.fillStyle = i % 2 ? '#2e8b8b' : o.c; g.fill(); outline(g, 2);
      circle(g, o.x + dir * o.s * 0.3, y + bh / 2, 5, '#ffffff');
    }
  },
  fence(g, o) {
    for (let i = 0; i < o.n; i++) {
      const x = o.x - o.s * 0.7 + i * (o.s * 1.4 / Math.max(1, o.n - 1));
      rrect(g, x - 7, o.y - o.s * 0.42, 14, o.s * 0.84, 5, o.c); outline(g, 2);
      tri(g, x - 7, o.y - o.s * 0.42, x, o.y - o.s * 0.58, x + 7, o.y - o.s * 0.42, o.c);
    }
    rect(g, o.x - o.s * 0.78, o.y - o.s * 0.2, o.s * 1.56, 9, o.c); outline(g, 2);
    rect(g, o.x - o.s * 0.78, o.y + o.s * 0.14, o.s * 1.56, 9, o.c); outline(g, 2);
  },
  flag(g, o) {
    line(g, o.x, o.y + o.s * 0.7, o.x, o.y - o.s * 0.7, '#5c3a21', 6);
    const d = o.flip ? -1 : 1;
    g.beginPath();
    g.moveTo(o.x, o.y - o.s * 0.7);
    g.quadraticCurveTo(o.x + d * o.s * 0.45, o.y - o.s * 0.82, o.x + d * o.s * 0.85, o.y - o.s * 0.55);
    g.quadraticCurveTo(o.x + d * o.s * 0.45, o.y - o.s * 0.34, o.x, o.y - o.s * 0.28);
    g.closePath(); g.fillStyle = o.c; g.fill(); outline(g, 2);
    if (o.pat === 'stripe') {
      g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.65)';
      rect(g, o.x + d * o.s * 0.3 - 7, o.y - o.s * 0.85, 14, o.s * 0.6); g.restore();
    }
    circle(g, o.x, o.y - o.s * 0.74, 6, '#ffc857'); outline(g, 2);
  },
  camel(g, o) {
    const d = o.flip ? -1 : 1;
    ellipse(g, o.x, o.y, o.s * 0.58, o.s * 0.34, o.c); outline(g, 2);
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? 0 : -0.3 + (i / (o.n - 1)) * 0.6;
      g.beginPath(); g.arc(o.x + fx * o.s, o.y - o.s * 0.3, o.s * 0.2, Math.PI, 0);
      g.fillStyle = o.c; g.fill(); outline(g, 2);
    }
    rrect(g, o.x - o.s * 0.2, o.y - o.s * 0.52, o.s * 0.4, o.s * 0.3, 6, '#a62b4a'); outline(g, 2);
    pattern(g, o, o.x - o.s * 0.2, o.y - o.s * 0.52, o.s * 0.4, o.s * 0.3, 6);
    g.beginPath(); g.moveTo(o.x + d * o.s * 0.48, o.y - o.s * 0.12);
    g.quadraticCurveTo(o.x + d * o.s * 0.72, o.y - o.s * 0.5, o.x + d * o.s * 0.78, o.y - o.s * 0.72);
    g.strokeStyle = o.c; g.lineWidth = o.s * 0.2; g.lineCap = 'round'; g.stroke();
    ellipse(g, o.x + d * o.s * 0.88, o.y - o.s * 0.74, o.s * 0.2, o.s * 0.13, o.c); outline(g, 2);
    circle(g, o.x + d * o.s * 0.84, o.y - o.s * 0.8, 4, INK);
    tri(g, o.x + d * o.s * 0.7, o.y - o.s * 0.84, o.x + d * o.s * 0.76, o.y - o.s * 1.0, o.x + d * o.s * 0.84, o.y - o.s * 0.86, o.c);
    for (const lx of [-0.42, -0.2, 0.28, 0.48]) {
      line(g, o.x + lx * o.s, o.y + o.s * 0.26, o.x + lx * o.s, o.y + o.s * 0.72, o.c, 11);
      rect(g, o.x + lx * o.s - 8, o.y + o.s * 0.7, 17, 7, '#8a5a30');
    }
    line(g, o.x - d * o.s * 0.58, o.y - o.s * 0.1, o.x - d * o.s * 0.7, o.y + o.s * 0.34, o.c, 7);
  },
  cart(g, o) {
    const d = o.flip ? -1 : 1;
    rrect(g, o.x - o.s * 0.58, o.y - o.s * 0.3, o.s * 1.16, o.s * 0.52, 8, o.c); outline(g);
    pattern(g, o, o.x - o.s * 0.58, o.y - o.s * 0.3, o.s * 1.16, o.s * 0.52, 8);
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? -0.16 : -0.48 + (i / (o.n - 1)) * 0.64;
      rrect(g, o.x + fx * o.s, o.y - o.s * 0.66, o.s * 0.32, o.s * 0.36, 5,
            ['#7b4bb7', '#2e8b8b', '#e8a93c'][i % 3]);
      outline(g, 2);
    }
    for (const wx of [-0.36, 0.36]) {
      circle(g, o.x + wx * o.s, o.y + o.s * 0.34, o.s * 0.2, '#5c3a21'); outline(g, 2);
      circle(g, o.x + wx * o.s, o.y + o.s * 0.34, o.s * 0.07, '#ffc857');
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 4;
        line(g, o.x + wx * o.s - Math.cos(a) * o.s * 0.18, o.y + o.s * 0.34 - Math.sin(a) * o.s * 0.18,
             o.x + wx * o.s + Math.cos(a) * o.s * 0.18, o.y + o.s * 0.34 + Math.sin(a) * o.s * 0.18, '#c99a63', 4);
      }
    }
    line(g, o.x + d * o.s * 0.58, o.y - o.s * 0.05,
         Math.max(6, Math.min(W - 6, o.x + d * o.s * 0.92)), o.y + o.s * 0.3, '#5c3a21', 7);
  },
  cactus(g, o) {
    rrect(g, o.x - o.s * 0.18, o.y - o.s * 0.62, o.s * 0.36, o.s * 1.24, o.s * 0.18, o.c); outline(g, 2);
    for (let i = 0; i < o.n; i++) {
      const d = i % 2 ? 1 : -1, y = o.y - o.s * (o.n === 1 ? 0.2 : 0.05 + (i / (o.n - 1)) * 0.4);
      g.beginPath(); g.moveTo(o.x + d * o.s * 0.16, y);
      g.lineTo(o.x + d * o.s * 0.44, y); g.lineTo(o.x + d * o.s * 0.44, y - o.s * 0.34);
      g.strokeStyle = o.c; g.lineWidth = o.s * 0.22; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
    }
    circle(g, o.x, o.y - o.s * 0.68, 9, '#ff8fa3'); outline(g, 2);
    circle(g, o.x, o.y - o.s * 0.68, 4, '#ffd166');
  },
  rug(g, o) {
    g.beginPath();
    g.moveTo(o.x - o.s * 0.75, o.y + o.s * 0.3); g.lineTo(o.x - o.s * 0.45, o.y - o.s * 0.3);
    g.lineTo(o.x + o.s * 0.75, o.y - o.s * 0.3); g.lineTo(o.x + o.s * 0.45, o.y + o.s * 0.3);
    g.closePath(); g.fillStyle = o.c; g.fill(); outline(g, 2);
    g.save(); g.clip();
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? -0.09 : -0.66 + (i / (o.n - 1)) * 1.14;
      rect(g, o.x + fx * o.s, o.y - o.s * 0.32, o.s * 0.18, o.s * 0.64,
           i % 2 ? '#ffd166' : 'rgba(255,255,255,.55)');
    }
    g.restore();
    for (let i = 0; i < 7; i++) line(g, o.x - o.s * 0.68 + i * o.s * 0.2, o.y + o.s * 0.3,
                                     o.x - o.s * 0.72 + i * o.s * 0.2, o.y + o.s * 0.44, '#ffd166', 3);
  },
  rock(g, o) {
    g.beginPath();
    g.moveTo(o.x - o.s * 0.55, o.y + o.s * 0.34);
    g.lineTo(o.x - o.s * 0.34, o.y - o.s * 0.2); g.lineTo(o.x - o.s * 0.05, o.y - o.s * 0.44);
    g.lineTo(o.x + o.s * 0.34, o.y - o.s * 0.28); g.lineTo(o.x + o.s * 0.56, o.y + o.s * 0.34);
    g.closePath(); g.fillStyle = o.c; g.fill(); outline(g, 2);
    line(g, o.x - o.s * 0.05, o.y - o.s * 0.44, o.x + o.s * 0.02, o.y + o.s * 0.1, 'rgba(29,36,64,.45)', 3);
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? 0 : -0.3 + (i / (o.n - 1)) * 0.6;
      circle(g, o.x + fx * o.s, o.y + o.s * 0.16, 4, 'rgba(255,255,255,.6)');
    }
  },
});

Object.assign(PAINTERS, {
  train(g, o) {
    const d = o.flip ? -1 : 1, w = o.s * 1.55, h = o.s * 0.62;
    const x = o.x - w / 2, y = o.y - h / 2;
    rrect(g, x, y, w, h, 14, o.c); outline(g);
    pattern(g, o, x, y, w, h, 14);
    rect(g, x, y + h * 0.62, w, h * 0.16, '#ffc857');
    windows(g, o, x + 18, y + 14, o.n + 2);
    const cabX = d > 0 ? x + w - o.s * 0.42 : x;
    rrect(g, cabX, y - o.s * 0.34, o.s * 0.42, o.s * 0.4, 8, '#23484a'); outline(g, 2);
    rrect(g, cabX + 10, y - o.s * 0.26, o.s * 0.42 - 20, o.s * 0.24, 5, o.lit ? '#ffd166' : '#33405e'); outline(g, 2);
    rect(g, cabX + o.s * 0.1, y - o.s * 0.52, o.s * 0.16, o.s * 0.2, '#333a45'); outline(g, 2);
    circle(g, cabX + o.s * 0.18, y - o.s * 0.62, 12, 'rgba(255,255,255,.85)');
    circle(g, cabX + o.s * 0.3, y - o.s * 0.78, 16, 'rgba(255,255,255,.7)');
    for (let i = 0; i < 4; i++) {
      const wx = x + w * (0.14 + i * 0.24);
      circle(g, wx, y + h + 8, o.s * 0.13, '#333a45'); outline(g, 2);
      circle(g, wx, y + h + 8, o.s * 0.05, '#c9ced6');
    }
    tri(g, d > 0 ? x + w : x, y + h * 0.7, d > 0 ? x + w + 34 : x - 34, y + h + 16,
        d > 0 ? x + w : x, y + h + 16, '#c23b4e'); outline(g, 2);
  },
  signal(g, o) {
    rect(g, o.x - 6, o.y - o.s * 0.2, 12, o.s * 0.85, '#4a5568'); outline(g, 2);
    rrect(g, o.x - 20, o.y - o.s * 0.78, 40, o.s * 0.62, 10, o.c); outline(g);
    const colours = ['#ff5a4e', '#ffc857', '#7ee08a'];
    for (let i = 0; i < Math.min(o.n + 1, 3); i++) {
      const on = o.lit && i === o.n % 3;
      if (on) glow(g, o.x, o.y - o.s * 0.64 + i * o.s * 0.19, 34, 'rgba(255,220,130,.8)');
      circle(g, o.x, o.y - o.s * 0.64 + i * o.s * 0.19, 10, on ? colours[i] : '#5a6478'); outline(g, 2);
    }
  },
  parrot(g, o) {
    const d = o.flip ? -1 : 1;
    g.beginPath(); g.moveTo(o.x - d * o.s * 0.1, o.y + o.s * 0.3);
    g.quadraticCurveTo(o.x - d * o.s * 0.5, o.y + o.s * 0.85, o.x - d * o.s * 0.28, o.y + o.s * 0.95);
    g.quadraticCurveTo(o.x + d * o.s * 0.08, o.y + o.s * 0.6, o.x + d * o.s * 0.12, o.y + o.s * 0.34);
    g.closePath(); g.fillStyle = '#2e8b8b'; g.fill(); outline(g, 2);
    ellipse(g, o.x, o.y, o.s * 0.34, o.s * 0.48, o.c); outline(g, 2);
    pattern(g, o, o.x - o.s * 0.34, o.y - o.s * 0.2, o.s * 0.68, o.s * 0.6, true);
    ellipse(g, o.x - d * o.s * 0.08, o.y + o.s * 0.08, o.s * 0.2, o.s * 0.34, '#ffd166');
    circle(g, o.x + d * o.s * 0.14, o.y - o.s * 0.52, o.s * 0.27, o.c); outline(g, 2);
    tri(g, o.x + d * o.s * 0.34, o.y - o.s * 0.6, o.x + d * o.s * 0.66, o.y - o.s * 0.44,
        o.x + d * o.s * 0.32, o.y - o.s * 0.36, '#f4f1de'); outline(g, 2);
    circle(g, o.x + d * o.s * 0.2, o.y - o.s * 0.56, 4.5, INK);
    tri(g, o.x - d * o.s * 0.05, o.y - o.s * 0.74, o.x + d * o.s * 0.06, o.y - o.s * 1.0,
        o.x + d * o.s * 0.2, o.y - o.s * 0.72, '#7ee08a');
    line(g, o.x - o.s * 0.4, o.y + o.s * 0.52, o.x + o.s * 0.4, o.y + o.s * 0.52, '#6e4a26', 7);
  },
  flower(g, o) {
    line(g, o.x, o.y + o.s * 0.55, o.x, o.y - o.s * 0.1, '#2e7d4f', 6);
    ellipse(g, o.x - o.s * 0.22, o.y + o.s * 0.24, o.s * 0.24, o.s * 0.11, '#35915c');
    ellipse(g, o.x + o.s * 0.22, o.y + o.s * 0.36, o.s * 0.24, o.s * 0.11, '#2e7d4f');
    for (let i = 0; i < o.n; i++) {
      const a = (i / o.n) * Math.PI * 2;
      ellipse(g, o.x + Math.cos(a) * o.s * 0.3, o.y - o.s * 0.32 + Math.sin(a) * o.s * 0.3,
              o.s * 0.22, o.s * 0.15, o.c);
    }
    circle(g, o.x, o.y - o.s * 0.32, o.s * 0.2, '#ffd166'); outline(g, 2);
    circle(g, o.x - 4, o.y - o.s * 0.36, 2.6, INK); circle(g, o.x + 4, o.y - o.s * 0.36, 2.6, INK);
  },
  lighthouse(g, o) {
    const h = o.s * 1.5, topW = o.s * 0.42, botW = o.s * 0.66;
    g.beginPath();
    g.moveTo(o.x - botW / 2, o.y + h / 2); g.lineTo(o.x - topW / 2, o.y - h / 2 + 26);
    g.lineTo(o.x + topW / 2, o.y - h / 2 + 26); g.lineTo(o.x + botW / 2, o.y + h / 2);
    g.closePath(); g.fillStyle = o.c; g.fill(); outline(g);
    g.save(); g.clip();
    if (o.pat === 'stripe') {
      g.fillStyle = '#c23b4e';
      for (let i = 0; i < o.n; i++) rect(g, o.x - botW / 2, o.y - h / 2 + 52 + i * (h / (o.n + 0.6)), botW, h / (o.n + 2.2));
    }
    g.restore();
    rrect(g, o.x - 13, o.y + h / 2 - 44, 26, 44, 10, '#4a2c17'); outline(g, 2);
    windows(g, o, o.x - 9, o.y - h * 0.08, 1);
    rect(g, o.x - topW / 2 - 8, o.y - h / 2 + 16, topW + 16, 12, INK);
    rrect(g, o.x - 17, o.y - h / 2 - 16, 34, 34, 6, o.lit ? '#ffd166' : '#5a6478'); outline(g, 2);
    if (o.lit) {
      glow(g, o.x, o.y - h / 2, 64, 'rgba(255,220,130,.85)');
      const d = o.flip ? -1 : 1;
      g.beginPath(); g.moveTo(o.x, o.y - h / 2);
      g.lineTo(o.x + d * o.s * 1.5, o.y - h / 2 - 42); g.lineTo(o.x + d * o.s * 1.5, o.y - h / 2 + 52);
      g.closePath(); g.fillStyle = 'rgba(255,220,130,.28)'; g.fill();
    }
    tri(g, o.x - 24, o.y - h / 2 - 14, o.x, o.y - h / 2 - 44, o.x + 24, o.y - h / 2 - 14, '#c23b4e'); outline(g, 2);
  },
  boat(g, o) {
    const d = o.flip ? -1 : 1;
    line(g, o.x, o.y - o.s * 0.85, o.x, o.y + o.s * 0.28, '#5c3a21', 7);
    g.beginPath();
    g.moveTo(o.x + d * 6, o.y - o.s * 0.82);
    g.quadraticCurveTo(o.x + d * o.s * 0.62, o.y - o.s * 0.4, o.x + d * 6, o.y + o.s * 0.05);
    g.closePath(); g.fillStyle = '#f4f1de'; g.fill(); outline(g, 2);
    if (o.pat === 'stripe') {
      g.save(); g.clip(); g.fillStyle = 'rgba(194,59,78,.75)';
      rect(g, o.x - o.s * 0.7, o.y - o.s * 0.52, o.s * 1.4, o.s * 0.2); g.restore();
    }
    tri(g, o.x - d * 6, o.y - o.s * 0.66, o.x - d * o.s * 0.5, o.y + o.s * 0.02, o.x - d * 6, o.y + o.s * 0.02, '#ffd166');
    outline(g, 2);
    tri(g, o.x, o.y - o.s * 0.85, o.x + d * 34, o.y - o.s * 0.76, o.x, o.y - o.s * 0.66, '#c23b4e');
    g.beginPath();
    g.moveTo(o.x - o.s * 0.72, o.y + o.s * 0.16); g.lineTo(o.x + o.s * 0.72, o.y + o.s * 0.16);
    g.lineTo(o.x + o.s * 0.46, o.y + o.s * 0.56); g.lineTo(o.x - o.s * 0.46, o.y + o.s * 0.56);
    g.closePath(); g.fillStyle = o.c; g.fill(); outline(g);
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? 0 : -0.36 + (i / (o.n - 1)) * 0.72;
      circle(g, o.x + fx * o.s, o.y + o.s * 0.34, 8, '#ffd166');
    }
  },
  crab(g, o) {
    const d = o.flip ? -1 : 1;
    for (let i = 0; i < 3; i++) {
      line(g, o.x - o.s * 0.4, o.y + i * 8, o.x - o.s * 0.78, o.y + o.s * 0.34 + i * 6, o.c, 7);
      line(g, o.x + o.s * 0.4, o.y + i * 8, o.x + o.s * 0.78, o.y + o.s * 0.34 + i * 6, o.c, 7);
    }
    ellipse(g, o.x, o.y, o.s * 0.52, o.s * 0.36, o.c); outline(g, 2);
    pattern(g, o, o.x - o.s * 0.52, o.y - o.s * 0.36, o.s * 1.04, o.s * 0.72, true);
    for (const side of [-1, 1]) {
      const big = side === d;
      circle(g, o.x + side * o.s * 0.62, o.y - o.s * 0.42, o.s * (big ? 0.3 : 0.2), o.c); outline(g, 2);
      tri(g, o.x + side * o.s * 0.62, o.y - o.s * 0.42,
          o.x + side * o.s * 0.95, o.y - o.s * 0.62, o.x + side * o.s * 0.8, o.y - o.s * 0.3, o.c);
    }
    line(g, o.x - 12, o.y - o.s * 0.3, o.x - 14, o.y - o.s * 0.58, o.c, 5);
    line(g, o.x + 12, o.y - o.s * 0.3, o.x + 14, o.y - o.s * 0.58, o.c, 5);
    circle(g, o.x - 14, o.y - o.s * 0.62, 8, '#ffffff'); outline(g, 2);
    circle(g, o.x + 14, o.y - o.s * 0.62, 8, '#ffffff'); outline(g, 2);
    circle(g, o.x - 14, o.y - o.s * 0.62, 3.5, INK); circle(g, o.x + 14, o.y - o.s * 0.62, 3.5, INK);
    g.beginPath(); g.arc(o.x, o.y + o.s * 0.02, o.s * 0.18, Math.PI * 0.15, Math.PI * 0.85);
    g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  },
  turtle(g, o) {
    const d = o.flip ? -1 : 1;
    ellipse(g, o.x - d * o.s * 0.34, o.y + o.s * 0.34, o.s * 0.24, o.s * 0.13, '#7ab648');
    ellipse(g, o.x + d * o.s * 0.34, o.y + o.s * 0.34, o.s * 0.24, o.s * 0.13, '#7ab648');
    g.beginPath(); g.arc(o.x, o.y + o.s * 0.3, o.s * 0.56, Math.PI, 0);
    g.closePath(); g.fillStyle = o.c; g.fill(); outline(g);
    pattern(g, o, o.x - o.s * 0.56, o.y - o.s * 0.3, o.s * 1.12, o.s * 0.6,
            { cx: o.x, cy: o.y + o.s * 0.3, r: o.s * 0.56 });
    for (let i = 0; i < o.n; i++) {
      const fx = o.n === 1 ? 0 : -0.32 + (i / (o.n - 1)) * 0.64;
      g.beginPath(); g.arc(o.x + fx * o.s, o.y + o.s * 0.28, o.s * 0.17, Math.PI, 0);
      g.strokeStyle = 'rgba(29,36,64,.6)'; g.lineWidth = 3; g.stroke();
    }
    circle(g, o.x + d * o.s * 0.66, o.y + o.s * 0.08, o.s * 0.2, '#7ab648'); outline(g, 2);
    circle(g, o.x + d * o.s * 0.72, o.y + o.s * 0.02, 3.5, INK);
    g.beginPath(); g.arc(o.x + d * o.s * 0.7, o.y + o.s * 0.12, 7, 0, Math.PI);
    g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
    rrect(g, o.x - 15, o.y - o.s * 0.52, 30, 21, 3, '#ffffff'); outline(g, 2);
    line(g, o.x - 15, o.y - o.s * 0.52, o.x, o.y - o.s * 0.52 + 11, '#c23b4e', 2);
    line(g, o.x + 15, o.y - o.s * 0.52, o.x, o.y - o.s * 0.52 + 11, '#c23b4e', 2);
  },
  shell(g, o) {
    g.beginPath(); g.arc(o.x, o.y + o.s * 0.3, o.s * 0.52, Math.PI, 0);
    g.closePath(); g.fillStyle = o.c; g.fill(); outline(g, 2);
    for (let i = 0; i <= o.n; i++) {
      const a = Math.PI + (i / o.n) * Math.PI;
      line(g, o.x, o.y + o.s * 0.3, o.x + Math.cos(a) * o.s * 0.52, o.y + o.s * 0.3 + Math.sin(a) * o.s * 0.52,
           'rgba(160,80,90,.7)', 3);
    }
    if (o.pat === 'stripe') {
      g.save(); g.beginPath(); g.arc(o.x, o.y + o.s * 0.3, o.s * 0.52, Math.PI, 0); g.closePath(); g.clip();
      g.fillStyle = 'rgba(255,255,255,.6)'; rect(g, o.x - o.s * 0.55, o.y - o.s * 0.05, o.s * 1.1, o.s * 0.16);
      g.restore();
    }
    circle(g, o.x, o.y - o.s * 0.34, 8, '#ffffff'); outline(g, 2);
  },
});

export function drawObject(g, obj) {
  if (obj.hidden) return;
  const painter = PAINTERS[obj.kind];
  if (painter) painter(g, obj);
}

export function drawScene(g, world, objects, t, calm) {
  paintBackdrop(g, world, t, calm);
  const sorted = [...objects].sort((a, b) => a.y - b.y);
  for (const obj of sorted) drawObject(g, obj);
}
