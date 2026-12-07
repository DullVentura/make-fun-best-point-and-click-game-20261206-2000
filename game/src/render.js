// Emberwick Light — drawing only: the world's state and the current screen in,
// pixels out. The 1280x720 playfield is painted in a flat storybook style: dusk sky,
// black sea, the striped lighthouse with its lamp room, the keeper's cottage with one
// warm window, the gull on his post, Mira in her red coat. No images, no network.
import { HOTSPOTS, ITEMS, PUZZLES, VIEW, WALK_Y } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

// Stars are placed once, from a fixed seed, so every run paints the same sky.
const STARS = (() => {
  let a = 1234567;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < 90; i += 1) stars.push({ x: next() * 1280, y: next() * 300, r: 0.6 + next() * 1.6, p: next() * 6.28 });
  return stars;
})();

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function fmtTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** One inventory icon, drawn in a 44x44 box centred at (cx, cy). */
function drawItemIcon(ctx, id, cx, cy) {
  const def = ITEMS[id];
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#2a2118';
  ctx.fillStyle = def.color;
  if (id === 'key') {
    ctx.beginPath(); ctx.arc(-8, -6, 7, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.fillRect(-2, -8, 18, 5);
    ctx.fillRect(10, -3, 4, 8); ctx.fillRect(16, -3, 4, 6);
  } else if (id === 'oil') {
    ctx.beginPath(); ctx.moveTo(-12, 12); ctx.lineTo(-12, -6); ctx.lineTo(6, -6); ctx.lineTo(6, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -4); ctx.lineTo(16, -12); ctx.lineTo(16, -6); ctx.lineTo(8, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-4, -10, 5, 0, 6.29); ctx.fill(); ctx.stroke();
  } else if (id === 'fish') {
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 7, 0, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-22, -8); ctx.lineTo(-22, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a2118'; ctx.beginPath(); ctx.arc(8, -2, 1.8, 0, 6.29); ctx.fill();
  } else if (id === 'prism') {
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(13, 10); ctx.lineTo(-13, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fff6c9'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.stroke();
  } else if (id === 'crank') {
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.fillRect(6, -3, 14, 6);
    ctx.beginPath(); ctx.arc(20, 0, 4, 0, 6.29); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawSky(state) {
    const g = ctx.createLinearGradient(0, 0, 0, 430);
    g.addColorStop(0, '#141a33');
    g.addColorStop(0.55, '#3a2b52');
    g.addColorStop(0.85, '#8a4a3a');
    g.addColorStop(1, '#d97b4f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 432);
    for (const s of STARS) {
      const tw = 0.45 + 0.4 * Math.sin(state.time * 1.5 + s.p);
      ctx.globalAlpha = tw;
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Moon, top right, with a soft halo.
    const mg = ctx.createRadialGradient(1090, 84, 8, 1090, 84, 70);
    mg.addColorStop(0, 'rgba(255,244,200,0.5)');
    mg.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(1000, 0, 180, 170);
    ctx.fillStyle = '#f7ead0';
    ctx.beginPath(); ctx.arc(1090, 84, 30, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#e3d3ae';
    ctx.beginPath(); ctx.arc(1080, 76, 6, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(1100, 94, 4, 0, 6.29); ctx.fill();
    // Slow clouds catching the last ember light.
    ctx.fillStyle = 'rgba(60,44,80,0.85)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((i * 430 + state.time * 4) % 1500) - 120;
      ctx.beginPath();
      ctx.ellipse(cx, 150 + i * 52, 120, 20, 0, 0, 6.29);
      ctx.fill();
    }
  }

  function drawSea(state) {
    ctx.fillStyle = '#16283d';
    ctx.fillRect(0, 430, 1280, 96);
    ctx.strokeStyle = 'rgba(159,197,232,0.35)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row += 1) {
      ctx.beginPath();
      for (let x = 0; x <= 1280; x += 32) {
        const y = 442 + row * 20 + Math.sin(x / 90 + state.seaPhase * 0.9 + row * 1.7) * 4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // Three ships beating for the harbour, each with one riding light.
    const ships = [[120, 452, 1], [330, 448, 0.8], [700, 456, 1.15]];
    for (const [sx, sy, sc] of ships) {
      ctx.fillStyle = '#0c1626';
      ctx.beginPath();
      ctx.moveTo(sx - 26 * sc, sy); ctx.lineTo(sx + 26 * sc, sy); ctx.lineTo(sx + 18 * sc, sy + 10); ctx.lineTo(sx - 18 * sc, sy + 10);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(sx - 2, sy - 22 * sc, 3, 22 * sc);
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath(); ctx.arc(sx, sy - 24 * sc, 3, 0, 6.29); ctx.fill();
    }
  }

  function drawCliff() {
    ctx.fillStyle = '#241c14';
    ctx.beginPath();
    ctx.moveTo(0, 526);
    ctx.quadraticCurveTo(320, 500, 640, 522);
    ctx.quadraticCurveTo(960, 544, 1280, 518);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();
    // The cliff path Mira walks, lighter and worn.
    ctx.fillStyle = '#3a2d1e';
    ctx.beginPath();
    ctx.ellipse(640, 590, 620, 42, 0, 0, 6.29);
    ctx.fill();
    // Grass tufts and stones.
    ctx.strokeStyle = '#4a5d3a';
    ctx.lineWidth = 2;
    for (const [gx, gy] of [[60, 600], [220, 640], [420, 610], [760, 650], [1180, 620], [90, 690], [1120, 690]]) {
      ctx.beginPath();
      ctx.moveTo(gx, gy); ctx.lineTo(gx - 4, gy - 12);
      ctx.moveTo(gx + 4, gy); ctx.lineTo(gx + 6, gy - 10);
      ctx.moveTo(gx + 8, gy); ctx.lineTo(gx + 10, gy - 12);
      ctx.stroke();
    }
    ctx.fillStyle = '#4a3d2c';
    for (const [sx, sy, sr] of [[300, 660, 7], [520, 690, 5], [980, 665, 6], [150, 655, 5]]) {
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 6.29); ctx.fill();
    }
  }

  function drawLighthouse(state) {
    const lit = state.flags.lit;
    // Tower: cream with ember-red bands, tapering slightly.
    ctx.fillStyle = '#efe3c8';
    ctx.beginPath();
    ctx.moveTo(948, 560); ctx.lineTo(962, 210); ctx.lineTo(1040, 210); ctx.lineTo(1054, 560);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c65a3c';
    for (const [by, bh] of [[300, 42], [400, 42], [500, 42]]) {
      ctx.beginPath();
      ctx.moveTo(952 + (560 - by - bh) * 0.04, by);
      ctx.lineTo(1048 - (560 - by - bh) * 0.04, by);
      ctx.lineTo(1048 - (560 - by) * 0.04, by + bh);
      ctx.lineTo(952 + (560 - by) * 0.04, by + bh);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(948, 560); ctx.lineTo(962, 210); ctx.moveTo(1054, 560); ctx.lineTo(1040, 210); ctx.stroke();
    // Gallery rail and lamp room.
    ctx.fillStyle = '#2a2118';
    ctx.fillRect(936, 196, 130, 14);
    ctx.fillStyle = lit ? '#ffe9a8' : '#3a3f4a';
    ctx.fillRect(950, 116, 102, 80);
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 4;
    ctx.strokeRect(950, 116, 102, 80);
    ctx.beginPath(); ctx.moveTo(950, 156); ctx.lineTo(1052, 156); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(984, 116); ctx.lineTo(984, 196); ctx.moveTo(1018, 116); ctx.lineTo(1018, 196); ctx.stroke();
    // Lamp-room roof.
    ctx.fillStyle = '#7a2e1e';
    ctx.beginPath(); ctx.moveTo(938, 116); ctx.lineTo(1001, 84); ctx.lineTo(1064, 116); ctx.closePath(); ctx.fill();
    // Prism glint inside the lamp when set.
    if (state.flags.prismSet && !lit) {
      ctx.fillStyle = 'rgba(179,136,235,0.9)';
      ctx.beginPath(); ctx.moveTo(1001, 132); ctx.lineTo(1014, 156); ctx.lineTo(988, 156); ctx.closePath(); ctx.fill();
    }
    if (lit) {
      // The beam: two sweeping cones from the lamp room.
      const a = state.beamAngle;
      const bx = 1001;
      const by = 156;
      for (const dir of [1, -1]) {
        const ang = a * dir;
        const grad = ctx.createLinearGradient(bx, by, bx + Math.cos(ang) * 900 * dir, by + Math.sin(ang) * 220);
        grad.addColorStop(0, 'rgba(255,233,168,0.55)');
        grad.addColorStop(1, 'rgba(255,233,168,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(ang - 0.1) * 900 * dir, by + Math.sin(ang - 0.1) * 260);
        ctx.lineTo(bx + Math.cos(ang + 0.1) * 900 * dir, by + Math.sin(ang + 0.1) * 260);
        ctx.closePath(); ctx.fill();
      }
      const glow = ctx.createRadialGradient(bx, by, 4, bx, by, 90);
      glow.addColorStop(0, 'rgba(255,233,168,0.9)');
      glow.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(bx, by, 90, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(bx, by, 16, 0, 6.29); ctx.fill();
    }
    // The winding crank at the tower's base: a brass wheel on a dark housing.
    ctx.fillStyle = '#3a2d1e';
    ctx.fillRect(1058, 466, 62, 94);
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 3;
    ctx.strokeRect(1058, 466, 62, 94);
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.arc(1089, 505, 17, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      const a = (i * Math.PI) / 2 + (state.flags.crankWound ? 0.6 : 0);
      ctx.beginPath();
      ctx.moveTo(1089, 505);
      ctx.lineTo(1089 + Math.cos(a) * 15, 505 + Math.sin(a) * 15);
      ctx.stroke();
    }
    ctx.fillStyle = '#d97b4f';
    ctx.fillRect(1104, 500, 20, 9);
    ctx.beginPath(); ctx.arc(1126, 504, 6, 0, 6.29); ctx.fill(); ctx.stroke();
    if (state.flags.crankWound) {
      ctx.fillStyle = '#7fb069';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText('WOUND', 1052, 452);
    }
  }

  function drawCottage(state) {
    // Stone walls, slate roof, warm window, wooden door.
    ctx.fillStyle = '#8a7a5e';
    ctx.fillRect(400, 400, 340, 160);
    ctx.strokeStyle = '#5a4a34';
    ctx.lineWidth = 2;
    for (let ry = 420; ry < 556; ry += 24) {
      ctx.beginPath(); ctx.moveTo(400, ry); ctx.lineTo(740, ry); ctx.stroke();
    }
    ctx.fillStyle = '#4a3a52';
    ctx.beginPath(); ctx.moveTo(380, 404); ctx.lineTo(570, 316); ctx.lineTo(760, 404); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d4a68';
    ctx.beginPath(); ctx.moveTo(380, 404); ctx.lineTo(570, 316); ctx.lineTo(760, 404); ctx.closePath(); ctx.stroke();
    // Chimney with a wisp of smoke: small fading puffs rising from the stack.
    ctx.fillStyle = '#6a5a4a';
    ctx.fillRect(668, 300, 34, 70);
    for (let i = 0; i < 3; i += 1) {
      const rise = ((state.time * 0.5 + i * 0.33) % 1);
      ctx.fillStyle = `rgba(220,220,220,${0.45 * (1 - rise)})`;
      ctx.beginPath();
      ctx.arc(685 + Math.sin(state.time + i * 2) * 5, 296 - rise * 46, 5 + rise * 7, 0, 6.29);
      ctx.fill();
    }
    // Storm window: warm light, rain-streaked.
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(452, 402, 104, 96);
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 4;
    ctx.strokeRect(452, 402, 104, 96);
    ctx.beginPath(); ctx.moveTo(504, 402); ctx.lineTo(504, 498); ctx.moveTo(452, 450); ctx.lineTo(556, 450); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(470, 410); ctx.lineTo(462, 488); ctx.moveTo(530, 410); ctx.lineTo(522, 488); ctx.stroke();
    // Door with the third floorboard beside it.
    ctx.fillStyle = '#5d3a22';
    ctx.fillRect(620, 400, 84, 160);
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 4;
    ctx.strokeRect(620, 400, 84, 160);
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.arc(690, 486, 5, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(640, 400); ctx.lineTo(640, 560); ctx.moveTo(660, 400); ctx.lineTo(660, 560); ctx.moveTo(680, 400); ctx.lineTo(680, 560); ctx.stroke();
    // The third floorboard: lifts once Beak tells you, glowing faintly.
    if (state.gullState === 'fed' || state.gullState === 'helped') {
      ctx.fillStyle = state.flags.handleFound ? '#7fb069' : 'rgba(232,182,76,0.85)';
      ctx.fillRect(716, 540, 34, 12);
      ctx.strokeStyle = '#2a2118';
      ctx.strokeRect(716, 540, 34, 12);
    }
    // Hanging sign: EMBERWICK.
    ctx.fillStyle = '#efe3c8';
    ctx.fillRect(500, 372, 140, 24);
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 2;
    ctx.strokeRect(500, 372, 140, 24);
    ctx.fillStyle = '#2a2118';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMBERWICK', 570, 389);
    ctx.textAlign = 'left';
  }

  function drawChest(state) {
    const open = state.flags.chestOpen;
    ctx.fillStyle = '#6a4a26';
    ctx.fillRect(806, 500, 118, 60);
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 3;
    ctx.strokeRect(806, 500, 118, 60);
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(858, 500, 14, 60);
    ctx.fillRect(806, 524, 118, 8);
    if (open) {
      // Lid thrown back; the fish and the prism glint inside.
      ctx.fillStyle = '#5d3a22';
      ctx.beginPath(); ctx.moveTo(806, 500); ctx.lineTo(806, 448); ctx.lineTo(924, 448); ctx.lineTo(924, 500); ctx.closePath(); ctx.fill();
      ctx.strokeRect(806, 448, 118, 52);
      ctx.fillStyle = '#9fc5e8';
      ctx.beginPath(); ctx.ellipse(842, 486, 16, 7, 0, 0, 6.29); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(828, 486); ctx.lineTo(820, 479); ctx.lineTo(820, 493); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b388eb';
      ctx.beginPath(); ctx.moveTo(892, 472); ctx.lineTo(906, 494); ctx.lineTo(878, 494); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      // Closed: a low domed lid with brass bands and a keyhole.
      ctx.fillStyle = '#5d3a22';
      ctx.beginPath(); ctx.moveTo(806, 500); ctx.quadraticCurveTo(865, 478, 924, 500); ctx.closePath(); ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e8b64c';
      ctx.fillRect(856, 490, 18, 16);
      ctx.beginPath(); ctx.arc(865, 498, 5, 0, 6.29); ctx.fill();
    }
  }

  function drawGull(state) {
    // Fence post.
    ctx.fillStyle = '#5d4a34';
    ctx.fillRect(196, 452, 16, 108);
    ctx.fillRect(176, 444, 56, 12);
    // Captain Beak: white gull, grey wing, orange beak, one eye under a patch.
    const bobY = Math.sin(state.time * 2 + 1) * 2;
    const gx = 204;
    const gy = 424 + bobY;
    ctx.fillStyle = '#f4f1e8';
    ctx.beginPath(); ctx.ellipse(gx, gy, 26, 18, -0.2, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath(); ctx.arc(gx + 20, gy - 14, 11, 0, 6.29); ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d97b4f';
    ctx.beginPath(); ctx.moveTo(gx + 29, gy - 16); ctx.lineTo(gx + 44, gy - 12); ctx.lineTo(gx + 29, gy - 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a2118';
    ctx.beginPath(); ctx.arc(gx + 22, gy - 18, 2.4, 0, 6.29); ctx.fill();
    // The eye patch over the other eye.
    ctx.fillStyle = '#2a2118';
    ctx.beginPath(); ctx.arc(gx + 14, gy - 18, 5, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#2a2118';
    ctx.beginPath(); ctx.moveTo(gx + 14, gy - 18); ctx.lineTo(gx + 4, gy - 24); ctx.stroke();
    ctx.fillStyle = '#b8bcc4';
    ctx.beginPath(); ctx.ellipse(gx - 6, gy + 2, 18, 8, -0.3, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#d97b4f';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(gx - 6, gy + 16); ctx.lineTo(gx - 6, gy + 24); ctx.moveTo(gx + 4, gy + 16); ctx.lineTo(gx + 4, gy + 24); ctx.stroke();
  }

  function drawMira(state) {
    const m = state.mira;
    const bobY = m.targetX !== null ? Math.abs(Math.sin(m.bob)) * -5 : 0;
    const x = m.x;
    const y = WALK_Y + bobY;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(m.face * 1.35, 1.35);
    // Legs (walking swing).
    const swing = m.targetX !== null ? Math.sin(m.bob) * 8 : 0;
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-4 + swing, 0); ctx.moveTo(6, -52); ctx.lineTo(6 - swing, 0); ctx.stroke();
    // Red coat — Mira reads by silhouette: red coat, yellow scarf, dark bun.
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(-14, -52); ctx.lineTo(14, -52); ctx.lineTo(20, -6); ctx.lineTo(-20, -6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a93226';
    ctx.fillRect(-20, -10, 40, 6);
    // Arms.
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-10, -48); ctx.lineTo(-18, -22); ctx.moveTo(10, -48); ctx.lineTo(18, -22); ctx.stroke();
    // Head, hair bun, yellow scarf.
    ctx.fillStyle = '#f0c8a0';
    ctx.beginPath(); ctx.arc(2, -66, 12, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#2a2118';
    ctx.beginPath(); ctx.arc(0, -70, 12, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(-10, -76, 6, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#f1c40f';
    ctx.fillRect(-12, -56, 26, 7);
    ctx.fillRect(10, -56, 8, 16);
    ctx.restore();
  }

  function drawHotspots(state, hoverSpot) {
    const t = state.time;
    for (const spot of HOTSPOTS) {
      const cx = spot.x + spot.w / 2;
      const cy = spot.y + spot.h / 2;
      const pulse = 0.55 + 0.35 * Math.sin(t * 2.4 + cx);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = '#ffd97a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, 12 + Math.sin(t * 2.4 + cx) * 3, 0, 6.29); ctx.stroke();
      ctx.fillStyle = '#ffd97a';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', cx, cy + 7);
      ctx.restore();
      if (hoverSpot === spot) {
        ctx.fillStyle = 'rgba(20,16,10,0.88)';
        ctx.font = 'bold 16px Georgia, serif';
        const label = `${spot.verb} — ${spot.label}`;
        const w = ctx.measureText(label).width + 24;
        const lx = Math.max(8, Math.min(1280 - w - 8, cx - w / 2));
        roundRect(ctx, lx, cy - spot.h / 2 - 34, w, 26, 8);
        ctx.fill();
        ctx.fillStyle = '#ffe9a8';
        ctx.textAlign = 'center';
        ctx.fillText(label, lx + w / 2, cy - spot.h / 2 - 15);
        ctx.textAlign = 'left';
      }
    }
  }

  function drawDialogue(state) {
    const d = state.dialogue;
    if (!d || !d.text) return;
    ctx.fillStyle = 'rgba(24,18,10,0.88)';
    roundRect(ctx, 300, 566, 680, 92, 10);
    ctx.fill();
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 2;
    roundRect(ctx, 300, 566, 680, 92, 10);
    ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(d.who.toUpperCase(), 320, 590);
    ctx.fillStyle = '#f4ead2';
    ctx.font = '16px Georgia, serif';
    const lines = wrapText(ctx, d.text, 640);
    lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, 320, 612 + i * 19));
  }

  function drawInventory(state) {
    ctx.fillStyle = 'rgba(20,16,10,0.92)';
    ctx.fillRect(0, 664, 1280, 56);
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(0, 664, 1280, 2);
    ctx.fillStyle = '#c9b896';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('PACK', 16, 698);
    let x = 84;
    for (const id of state.inventory) {
      const def = ITEMS[id];
      const selected = state.selected === id;
      ctx.fillStyle = selected ? '#e8b64c' : '#3a2d1e';
      roundRect(ctx, x, 672, 120, 40, 8);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = '#ffe9a8';
        ctx.lineWidth = 2;
        roundRect(ctx, x, 672, 120, 40, 8);
        ctx.stroke();
      }
      drawItemIcon(ctx, id, x + 24, 692);
      ctx.fillStyle = selected ? '#2a2118' : '#f4ead2';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText(def.name, x + 48, 697);
      x += 132;
    }
    // Puzzles solved and the hint, right side.
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`★ ${state.solved.length}/${PUZZLES.length} puzzles   ⏱ ${fmtTime(state.time)}`, 1264, 697);
    ctx.textAlign = 'left';
  }

  function drawHUD(state) {
    ctx.fillStyle = 'rgba(20,16,10,0.72)';
    roundRect(ctx, 12, 12, 250, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('EMBERWICK LIGHT', 24, 33);
    if (state.flags.lit) {
      ctx.fillStyle = '#7fb069';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.fillText('THE LIGHT BURNS ✓', 1030, 33);
    }
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(10,12,26,0.62)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 84px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMBERWICK', 640, 250);
    ctx.fillText('LIGHT', 640, 340);
    ctx.fillStyle = '#f4ead2';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('A point & click mystery in one stormy night', 640, 392);
    ctx.font = '18px Georgia, serif';
    ctx.fillText('The lamp has been dark for three nights. Tonight the ships come home.', 640, 440);
    ctx.fillText('Click a hotspot — Mira walks there and acts at once. Click an item, then a hotspot, to use it.', 640, 470);
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 24px Georgia, serif';
    const blink = 0.6 + 0.4 * Math.sin(state.time * 3);
    ctx.globalAlpha = blink;
    ctx.fillText('— Click to begin —', 640, 540);
    ctx.globalAlpha = 1;
    if (best > 0) {
      ctx.fillStyle = '#c9b896';
      ctx.font = '16px Georgia, serif';
      ctx.fillText(`Fastest light so far: ${fmtTime(best)}`, 640, 580);
    }
    ctx.textAlign = 'left';
  }

  function drawEnd(state, best) {
    ctx.fillStyle = 'rgba(10,12,26,0.55)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = 'rgba(24,18,10,0.92)';
    roundRect(ctx, 290, 180, 700, 330, 14);
    ctx.fill();
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 3;
    roundRect(ctx, 290, 180, 700, 330, 14);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LIGHT IS BACK', 640, 250);
    ctx.fillStyle = '#f4ead2';
    ctx.font = 'italic 20px Georgia, serif';
    const lines = wrapText(ctx, 'The beam sweeps the black water — once, twice — and the three ships turn for home. Emberwick Light burns again.', 620);
    lines.forEach((line, i) => ctx.fillText(line, 640, 300 + i * 28));
    ctx.font = '18px Georgia, serif';
    ctx.fillText(`Puzzles solved: ${state.solved.length}/${PUZZLES.length}    Clicks: ${state.clicks}    Time: ${fmtTime(state.winTime)}`, 640, 410);
    if (best > 0) ctx.fillText(`Fastest light: ${fmtTime(best)}`, 640, 442);
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 22px Georgia, serif';
    const blink = 0.6 + 0.4 * Math.sin(state.time * 3);
    ctx.globalAlpha = blink;
    ctx.fillText('— Click to play again —', 640, 486);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  function drawScene(state, hoverSpot) {
    drawSky(state);
    drawSea(state);
    drawLighthouse(state);
    drawCottage(state);
    drawChest(state);
    drawCliff();
    drawGull(state);
    drawMira(state);
    drawHotspots(state, hoverSpot);
    drawDialogue(state);
    drawInventory(state);
    drawHUD(state);
  }

  return {
    draw(state, screen, best, hoverSpot) {
      ctx.clearRect(0, 0, VIEW.width, VIEW.height);
      if (screen === SCREEN_TITLE) {
        drawScene({ ...state, dialogue: null }, null);
        drawTitle(state, best);
        return;
      }
      drawScene(state, screen === SCREEN_PLAY ? hoverSpot : null);
      if (screen === SCREEN_END) drawEnd(state, best);
    },
  };
}
