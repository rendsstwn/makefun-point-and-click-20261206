import { HEIGHT, HOTSPOTS, ITEMS, SCENE_BOTTOM, WIDTH } from './story.js';

function gradient(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function leaf(ctx, x, y, length, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -length * 0.28, length, 0);
  ctx.quadraticCurveTo(length * 0.45, length * 0.24, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,255,210,.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(length - 5, 0);
  ctx.stroke();
  ctx.restore();
}

function drawSky(ctx, state, t) {
  const dawn = state.flags.ending;
  ctx.fillStyle = gradient(ctx, 0, 0, 0, SCENE_BOTTOM, dawn
    ? [[0, '#274b73'], [0.42, '#d9825f'], [0.72, '#f2c078'], [1, '#2c4a3e']]
    : [[0, '#07182e'], [0.42, '#123a52'], [0.72, '#315f63'], [1, '#17382f']]);
  ctx.fillRect(0, 0, WIDTH, SCENE_BOTTOM);

  for (let i = 0; i < 90; i++) {
    const x = (i * 137) % WIDTH;
    const y = 18 + ((i * 53) % 190);
    const twinkle = 0.35 + 0.35 * Math.sin(t * 0.001 + i);
    ctx.fillStyle = `rgba(255,244,190,${dawn ? twinkle * 0.35 : twinkle})`;
    ctx.fillRect(x, y, i % 7 === 0 ? 2.4 : 1.3, i % 7 === 0 ? 2.4 : 1.3);
  }

  const moonX = dawn ? 1120 : 150;
  const moonY = dawn ? 92 : 76;
  const glow = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 92);
  glow.addColorStop(0, dawn ? 'rgba(255,190,92,.75)' : 'rgba(210,235,255,.55)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(moonX - 100, moonY - 100, 200, 200);
  ellipse(ctx, moonX, moonY, dawn ? 38 : 30, dawn ? 38 : 30, dawn ? '#ffd18a' : '#e9f4ff');
  if (!dawn) ellipse(ctx, moonX + 13, moonY - 7, 27, 27, '#0a2138');

  ctx.fillStyle = 'rgba(5,25,34,.72)';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  for (let x = 0; x <= WIDTH; x += 80) {
    ctx.lineTo(x, 278 - 34 * Math.sin(x * 0.012) - (x % 240 === 0 ? 28 : 0));
  }
  ctx.lineTo(WIDTH, SCENE_BOTTOM);
  ctx.lineTo(0, SCENE_BOTTOM);
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < 24; i++) {
    const x = 24 + i * 54;
    const h = 34 + (i % 5) * 13;
    ctx.fillStyle = 'rgba(3,20,27,.82)';
    ctx.fillRect(x, 306 - h, 30, h + 50);
    ctx.fillStyle = i % 3 ? 'rgba(255,199,95,.75)' : 'rgba(150,230,255,.7)';
    ctx.fillRect(x + 7, 318 - h, 5, 7);
    ctx.fillRect(x + 18, 334 - h, 5, 7);
  }
}

function drawGlassDome(ctx, state) {
  ctx.save();
  ctx.lineWidth = 3;
  for (let i = -5; i <= 5; i++) {
    ctx.strokeStyle = i % 2 ? 'rgba(157,231,224,.20)' : 'rgba(255,214,140,.24)';
    ctx.beginPath();
    ctx.moveTo(640 + i * 42, 18);
    ctx.quadraticCurveTo(640 + i * 150, 150, 640 + i * 238, 372);
    ctx.stroke();
  }
  for (let r = 70; r <= 370; r += 58) {
    ctx.strokeStyle = 'rgba(178,240,231,.18)';
    ctx.beginPath();
    ctx.ellipse(640, 382, r * 1.72, r, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,205,112,.55)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(640, 386, 650, 374, 0, Math.PI, Math.PI * 2);
  ctx.stroke();
  if (state.flags.ending) {
    ctx.fillStyle = 'rgba(255,190,92,.10)';
    ctx.beginPath();
    ctx.moveTo(640, 20);
    ctx.lineTo(900, 392);
    ctx.lineTo(380, 392);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawFloor(ctx) {
  ctx.fillStyle = gradient(ctx, 0, 292, 0, SCENE_BOTTOM, [[0, '#31584c'], [0.45, '#1d3d38'], [1, '#0d2528']]);
  ctx.fillRect(0, 292, WIDTH, SCENE_BOTTOM - 292);
  ctx.strokeStyle = 'rgba(214,178,106,.28)';
  ctx.lineWidth = 2;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 42, 294);
    ctx.lineTo(640 + i * 118, SCENE_BOTTOM);
    ctx.stroke();
  }
  for (let y = 312; y < SCENE_BOTTOM; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }
  ellipse(ctx, 640, 374, 470, 24, 'rgba(255,190,92,.08)');
}

function drawPlants(ctx, t) {
  const sway = Math.sin(t * 0.0012) * 0.025;
  for (let i = 0; i < 46; i++) {
    const side = i < 23 ? 0 : 1;
    const x = side ? 1030 + (i - 23) * 11 : 12 + i * 11;
    const y = 374 - (i % 6) * 5;
    const len = 58 + (i % 7) * 13;
    leaf(ctx, x, y, len, (side ? 2.55 : 0.55) + sway + (i % 5) * 0.08, i % 3 ? '#174c3a' : '#2b7350');
  }
  for (let i = 0; i < 28; i++) {
    const x = 70 + i * 43;
    const y = 354 + (i % 4) * 8;
    leaf(ctx, x, y, 34 + (i % 5) * 7, -0.7 + (i % 6) * 0.22 + sway, i % 2 ? '#1d5c43' : '#377a55');
  }
}

function drawLanterns(ctx, t) {
  for (let i = 0; i < 7; i++) {
    const x = 110 + i * 178;
    const y = 62 + (i % 2) * 34 + Math.sin(t * 0.001 + i) * 3;
    ctx.strokeStyle = 'rgba(255,214,140,.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, y - 18);
    ctx.stroke();
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 48);
    glow.addColorStop(0, 'rgba(255,205,112,.72)');
    glow.addColorStop(1, 'rgba(255,205,112,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 50, y - 50, 100, 100);
    rounded(ctx, x - 13, y - 18, 26, 36, 9);
    ctx.fillStyle = '#3b2a1c';
    ctx.fill();
    rounded(ctx, x - 8, y - 12, 16, 24, 6);
    ctx.fillStyle = '#ffd98a';
    ctx.fill();
  }
}

function drawCistern(ctx, state, t) {
  const x = 158;
  ellipse(ctx, x, 356, 92, 17, 'rgba(0,0,0,.34)');
  ctx.fillStyle = gradient(ctx, x - 78, 250, x + 78, 360, [[0, '#8a5a35'], [0.5, '#c47b3d'], [1, '#5d3824']]);
  rounded(ctx, x - 78, 276, 156, 78, 18);
  ctx.fill();
  ctx.strokeStyle = '#3d271b';
  ctx.lineWidth = 4;
  ctx.stroke();
  ellipse(ctx, x, 278, 78, 20, '#274b57');
  ellipse(ctx, x, 276, 66, 15, '#69c7d8');
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = `rgba(220,250,255,${0.35 + i * 0.08})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, 276, 12 + i * 12 + Math.sin(t * 0.003 + i) * 2, 4 + i * 2.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#6d4429';
  ctx.fillRect(x - 12, 196, 24, 84);
  ctx.strokeStyle = '#d99a55';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, 202);
  ctx.quadraticCurveTo(x + 58, 190, x + 58, 238);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(151,232,255,.82)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 58, 238);
  ctx.quadraticCurveTo(x + 54, 262, x + 42, 276);
  ctx.stroke();
  ellipse(ctx, x, 190, 28, 15, '#b8733d');
  leaf(ctx, x - 8, 188, 48, -2.75, '#2f7d58');
  leaf(ctx, x + 8, 188, 52, -0.35, '#3f9668');
  if (!state.flags.vialTaken) drawVial(ctx, x - 48, 252, 1);
}

function drawVial(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.shadowColor = '#7fe7ff';
  ctx.shadowBlur = 14;
  rounded(ctx, -10, -20, 20, 38, 8);
  ctx.fillStyle = 'rgba(127,231,255,.78)';
  ctx.fill();
  ctx.fillStyle = '#d9fbff';
  ctx.fillRect(-5, -27, 10, 9);
  ctx.fillStyle = '#8a5a35';
  ctx.fillRect(-7, -33, 14, 7);
  ctx.restore();
}

function drawPlanter(ctx, state) {
  const x = 382;
  ellipse(ctx, x, 366, 96, 15, 'rgba(0,0,0,.32)');
  ctx.fillStyle = gradient(ctx, x - 88, 310, x + 88, 368, [[0, '#7a4a2d'], [0.55, '#a86638'], [1, '#54311f']]);
  ctx.beginPath();
  ctx.moveTo(x - 88, 318);
  ctx.lineTo(x + 88, 318);
  ctx.lineTo(x + 68, 366);
  ctx.lineTo(x - 68, 366);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#382216';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#2d2118';
  ellipse(ctx, x, 318, 88, 14, '#2d2118');
  for (let i = 0; i < 9; i++) {
    const px = x - 66 + i * 16;
    ctx.strokeStyle = '#4da56d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, 318);
    ctx.quadraticCurveTo(px - 4, 292, px + (i % 2 ? 8 : -8), 276 - (i % 3) * 7);
    ctx.stroke();
    leaf(ctx, px, 292, 24, i % 2 ? -0.25 : -2.75, '#58b878');
  }
  if (!state.flags.seedTaken) {
    ctx.save();
    ctx.shadowColor = '#ffe9a3';
    ctx.shadowBlur = 18;
    ellipse(ctx, x + 42, 306, 13, 17, '#f7e7a1', 0.45);
    ctx.restore();
    ctx.strokeStyle = '#b98a35';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 34, 318);
    ctx.quadraticCurveTo(x + 48, 306, x + 48, 292);
    ctx.stroke();
  }
}

function petal(ctx, x, y, length, width, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -width, length, 0);
  ctx.quadraticCurveTo(length * 0.45, width, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,160,.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function drawOrchid(ctx, state, t) {
  const x = 625;
  const bloom = state.flags.orchidBloomed;
  ellipse(ctx, x, 366, 104, 16, 'rgba(0,0,0,.36)');
  ctx.fillStyle = gradient(ctx, x - 58, 306, x + 58, 368, [[0, '#24584f'], [0.55, '#173f3d'], [1, '#0d2b2e']]);
  ctx.beginPath();
  ctx.moveTo(x - 58, 318);
  ctx.lineTo(x + 58, 318);
  ctx.lineTo(x + 42, 368);
  ctx.lineTo(x - 42, 368);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9974f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#2f7d58';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x, 322);
  ctx.quadraticCurveTo(x - 28, 272, x, 238);
  ctx.stroke();
  leaf(ctx, x - 4, 318, 92, 2.85, '#1d684a');
  leaf(ctx, x + 4, 318, 96, 0.28, '#2b7d55');
  leaf(ctx, x, 292, 72, 3.35, '#379267');
  leaf(ctx, x, 292, 76, -0.18, '#45a06d');

  const pulse = 1 + Math.sin(t * 0.0025) * 0.025;
  ctx.save();
  ctx.translate(x, 222);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = bloom ? '#ff8fb3' : '#ffd166';
  ctx.shadowBlur = bloom ? 30 : 12;
  const petals = bloom ? 9 : 6;
  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2 - Math.PI / 2;
    petal(ctx, 0, 0, bloom ? 76 : 48, bloom ? 25 : 17, angle, i % 2 ? '#d96b8f' : '#f2a0b5');
    petal(ctx, 0, 0, bloom ? 52 : 34, bloom ? 16 : 11, angle + 0.22, '#ffd6df');
  }
  ellipse(ctx, 0, 0, bloom ? 27 : 20, bloom ? 27 : 20, '#8a5a35');
  ellipse(ctx, 0, 0, bloom ? 19 : 13, bloom ? 19 : 13, '#ffd166');
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + t * 0.0004;
    ellipse(ctx, Math.cos(a) * 13, Math.sin(a) * 13, 3.4, 3.4, '#fff3b0');
  }
  ctx.restore();
  if (bloom && !state.flags.keyTaken) drawKey(ctx, x + 48, 258, 1.1);
}

function drawKey(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.45);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-13, 0, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-3, 0);
  ctx.lineTo(28, 0);
  ctx.moveTo(20, 0);
  ctx.lineTo(20, 10);
  ctx.moveTo(28, 0);
  ctx.lineTo(28, 13);
  ctx.stroke();
  ctx.restore();
}

function drawCabinet(ctx, state) {
  const x = 878;
  const open = state.flags.cabinetOpen;
  ellipse(ctx, x, 368, 96, 15, 'rgba(0,0,0,.36)');
  ctx.fillStyle = gradient(ctx, x - 82, 116, x + 82, 368, [[0, '#6d4429'], [0.5, '#8a5a35'], [1, '#4a2d1e']]);
  rounded(ctx, x - 82, 116, 164, 252, 14);
  ctx.fill();
  ctx.strokeStyle = '#2d1c12';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#3d271b';
  rounded(ctx, x - 66, 134, 132, 150, 10);
  ctx.fill();
  ctx.fillStyle = open ? '#ffe0a3' : 'rgba(160,225,230,.28)';
  rounded(ctx, x - 58, 142, 116, 134, 8);
  ctx.fill();
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 184 + shelf * 42;
    ctx.fillStyle = '#6d4429';
    ctx.fillRect(x - 58, y, 116, 7);
    for (let i = 0; i < 5; i++) {
      const px = x - 48 + i * 23;
      ctx.fillStyle = ['#d96b8f', '#7fb069', '#ffd166', '#7fe7ff', '#c77dff'][i];
      rounded(ctx, px, y - 28, 16, 28, 3);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.72)';
      ctx.fillRect(px + 3, y - 21, 10, 8);
    }
  }
  if (open) {
    ctx.save();
    ctx.translate(x - 66, 134);
    ctx.transform(0.42, 0.08, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(190,240,245,.34)';
    rounded(ctx, -58, 0, 58, 150, 8);
    ctx.fill();
    ctx.strokeStyle = '#d9a05b';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
    drawGear(ctx, x + 34, 238, 25, 0.4);
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 38, 262);
    ctx.lineTo(x + 28, 150);
    ctx.moveTo(x - 8, 270);
    ctx.lineTo(x + 48, 174);
    ctx.stroke();
    ellipse(ctx, x, 252, 10, 10, '#ffd166');
    ctx.fillStyle = '#5d3824';
    ctx.fillRect(x - 2, 248, 4, 9);
  }
  for (let i = 0; i < 3; i++) {
    const y = 300 + i * 20;
    ctx.fillStyle = '#75502f';
    rounded(ctx, x - 62, y, 124, 16, 5);
    ctx.fill();
    ellipse(ctx, x, y + 8, 10, 4, '#ffd166');
  }
}

function drawGear(ctx, x, y, radius, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = '#ffb703';
  for (let i = 0; i < 10; i++) {
    ctx.save();
    ctx.rotate(i * Math.PI / 5);
    ctx.fillRect(radius * 0.72, -radius * 0.16, radius * 0.42, radius * 0.32);
    ctx.restore();
  }
  ellipse(ctx, 0, 0, radius, radius, '#f4a261');
  ellipse(ctx, 0, 0, radius * 0.48, radius * 0.48, '#6d4429');
  ellipse(ctx, 0, 0, radius * 0.28, radius * 0.28, '#ffd166');
  ctx.restore();
}

function drawOrrery(ctx, state, t) {
  const x = 1092;
  const active = state.flags.ending;
  ellipse(ctx, x, 368, 104, 16, 'rgba(0,0,0,.36)');
  ctx.fillStyle = gradient(ctx, x - 54, 300, x + 54, 368, [[0, '#5d4037'], [1, '#2d1c12']]);
  ctx.beginPath();
  ctx.moveTo(x - 54, 368);
  ctx.lineTo(x - 28, 304);
  ctx.lineTo(x + 28, 304);
  ctx.lineTo(x + 54, 368);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d9a05b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, 306);
  ctx.lineTo(x, 238);
  ctx.stroke();
  const spin = active ? t * 0.00045 : 0.35;
  for (let ring = 0; ring < 3; ring++) {
    const rx = 54 + ring * 27;
    const ry = 20 + ring * 10;
    ctx.strokeStyle = ring % 2 ? 'rgba(255,209,102,.72)' : 'rgba(127,231,255,.58)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, 232, rx, ry, -0.16 + ring * 0.12, 0, Math.PI * 2);
    ctx.stroke();
    const a = spin * (ring + 1) + ring * 2.1;
    const px = x + Math.cos(a) * rx;
    const py = 232 + Math.sin(a) * ry;
    ellipse(ctx, px, py, 10 - ring, 10 - ring, ['#7fe7ff', '#f2a0b5', '#a7c957'][ring]);
    ellipse(ctx, px - 3, py - 3, 3, 3, 'rgba(255,255,255,.75)');
  }
  if (active) drawGear(ctx, x, 232, 31, t * 0.0007);
  else {
    ellipse(ctx, x, 232, 27, 27, '#3d271b');
    ctx.strokeStyle = '#ffd166';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, 232, 27, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = '#ffe9a3';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(active ? 'DAWN ENGINE' : 'MISSING SUN', x, 160);
}

function drawCharacter(ctx, state, t) {
  const x = state.miraX;
  const bob = state.walking ? Math.abs(Math.sin(t * 0.012)) * 5 : Math.sin(t * 0.002) * 1.5;
  const y = 368 - bob;
  ellipse(ctx, x, 372, 43, 10, 'rgba(0,0,0,.42)');
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(state.facing, 1);

  ctx.strokeStyle = '#263238';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  const stride = state.walking ? Math.sin(t * 0.012) * 15 : 5;
  ctx.beginPath();
  ctx.moveTo(-7, -62);
  ctx.lineTo(-13 - stride, -8);
  ctx.moveTo(10, -62);
  ctx.lineTo(15 + stride, -8);
  ctx.stroke();
  ctx.fillStyle = '#3d271b';
  ellipse(ctx, -17 - stride, -5, 15, 7, '#3d271b');
  ellipse(ctx, 19 + stride, -5, 15, 7, '#3d271b');

  const coat = gradient(ctx, -30, -150, 34, -48, [[0, '#2a9d8f'], [0.55, '#1d6f77'], [1, '#123f4a']]);
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -142);
  ctx.quadraticCurveTo(0, -156, 27, -140);
  ctx.lineTo(36, -58);
  ctx.quadraticCurveTo(0, -42, -34, -58);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0d2b33';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-4, -140, 8, 82);
  for (let i = 0; i < 4; i++) ellipse(ctx, 0, -126 + i * 20, 4, 4, '#8a5a35');
  ctx.fillStyle = '#f4a261';
  rounded(ctx, -29, -92, 58, 15, 7);
  ctx.fill();
  ellipse(ctx, 0, -84, 10, 8, '#ffd166');

  ctx.strokeStyle = '#1d6f77';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(-22, -132);
  ctx.quadraticCurveTo(-48, -104, -38, -72);
  ctx.moveTo(24, -132);
  ctx.quadraticCurveTo(52, -112, 45, -78);
  ctx.stroke();
  ellipse(ctx, -38, -69, 9, 9, '#f2c09a');
  ellipse(ctx, 45, -75, 9, 9, '#f2c09a');

  ellipse(ctx, 0, -166, 29, 34, '#f2c09a');
  ctx.fillStyle = '#3b2318';
  ctx.beginPath();
  ctx.ellipse(-3, -190, 34, 25, -0.12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-31, -188);
  ctx.quadraticCurveTo(-42, -132, -25, -112);
  ctx.quadraticCurveTo(-12, -142, -15, -184);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 25, -196, 15, 15, '#3b2318');
  ellipse(ctx, 25, -196, 7, 7, '#ffd166');
  ellipse(ctx, 12, -166, 3.2, 4.5, '#263238');
  ellipse(ctx, 24, -166, 3.2, 4.5, '#263238');
  ctx.strokeStyle = '#9c5a45';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(17, -150, 8, 0.15, Math.PI - 0.5);
  ctx.stroke();
  ellipse(ctx, 25, -154, 6, 4, 'rgba(242,160,181,.55)');
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, -178, 27, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.restore();
}

function drawHotspotLabels(ctx, state, t) {
  const pulse = 0.55 + 0.35 * Math.sin(t * 0.005);
  for (const spot of HOTSPOTS) {
    const done = (spot.id === 'cistern' && state.flags.vialTaken)
      || (spot.id === 'planter' && state.flags.seedTaken)
      || (spot.id === 'orchid' && state.flags.orchidBloomed)
      || (spot.id === 'cabinet' && state.flags.cabinetOpen)
      || (spot.id === 'orrery' && state.flags.ending);
    ctx.save();
    ctx.shadowColor = done ? '#a7c957' : '#ffd166';
    ctx.shadowBlur = 12;
    ellipse(ctx, spot.x, spot.y, 9 + pulse * 3, 9 + pulse * 3, done ? '#a7c957' : '#ffd166');
    ellipse(ctx, spot.x, spot.y, 4, 4, '#fff8dc');
    ctx.restore();

    ctx.font = '700 14px Georgia, serif';
    const w = ctx.measureText(spot.label).width + 24;
    const lx = Math.max(8, Math.min(WIDTH - w - 8, spot.x - w / 2));
    const ly = spot.id === 'planter' ? 238 : spot.id === 'cistern' ? 132 : 92;
    rounded(ctx, lx, ly, w, 27, 14);
    ctx.fillStyle = 'rgba(7,24,32,.82)';
    ctx.fill();
    ctx.strokeStyle = done ? 'rgba(167,201,87,.9)' : 'rgba(255,209,102,.9)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spot.label, lx + w / 2, ly + 14);
  }
}

function drawTitle(ctx, state) {
  rounded(ctx, 18, 16, 430, 58, 16);
  ctx.fillStyle = 'rgba(7,24,32,.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.72)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a3';
  ctx.font = '700 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('The Brass Conservatory', 36, 43);
  ctx.fillStyle = '#cdeac0';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(state.objective, 36, 65);

  rounded(ctx, 1018, 16, 244, 42, 21);
  ctx.fillStyle = 'rgba(7,24,32,.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(127,231,255,.65)';
  ctx.stroke();
  ctx.fillStyle = '#dff8ff';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.flags.ending ? '☀ DAWN RESTORED' : '☾ MOONRISE SOON', 1140, 43);
}

function drawItemIcon(ctx, item, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (item === 'can') {
    ctx.fillStyle = '#d98a4b';
    rounded(ctx, -17, -12, 34, 28, 6);
    ctx.fill();
    ctx.strokeStyle = '#8a5a35';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(28, -18);
    ctx.moveTo(-14, -10);
    ctx.quadraticCurveTo(-28, -24, -8, -25);
    ctx.stroke();
  } else if (item === 'map') {
    ctx.fillStyle = '#e8d7a8';
    ctx.beginPath();
    ctx.moveTo(-24, -18);
    ctx.lineTo(-8, -24);
    ctx.lineTo(8, -17);
    ctx.lineTo(24, -23);
    ctx.lineTo(24, 18);
    ctx.lineTo(8, 24);
    ctx.lineTo(-8, 17);
    ctx.lineTo(-24, 23);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9c7a45';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#c75146';
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(-17, 12);
    ctx.quadraticCurveTo(0, -8, 16, 5);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (item === 'vial') {
    drawVial(ctx, 0, 4, 0.92);
  } else if (item === 'seed') {
    ellipse(ctx, 0, 2, 15, 20, '#f7e7a1', 0.45);
    leaf(ctx, 2, -15, 25, -0.45, '#58b878');
  } else if (item === 'key') {
    drawKey(ctx, 0, 0, 1.15);
  } else if (item === 'gear') {
    drawGear(ctx, 0, 0, 23, 0.35);
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function drawHud(ctx, state) {
  ctx.fillStyle = gradient(ctx, 0, SCENE_BOTTOM, 0, HEIGHT, [[0, '#102a32'], [1, '#071018']]);
  ctx.fillRect(0, SCENE_BOTTOM, WIDTH, HEIGHT - SCENE_BOTTOM);
  ctx.strokeStyle = 'rgba(255,209,102,.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, SCENE_BOTTOM);
  ctx.lineTo(WIDTH, SCENE_BOTTOM);
  ctx.stroke();

  rounded(ctx, 16, 404, 650, 64, 14);
  ctx.fillStyle = 'rgba(255,248,220,.96)';
  ctx.fill();
  ctx.strokeStyle = '#c9974f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#8a5a35';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.speaker.toUpperCase(), 34, 426);
  ctx.fillStyle = '#263238';
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, state.dialogue, 34, 449, 612, 22);

  ctx.fillStyle = '#ffe9a3';
  ctx.font = '700 14px Georgia, serif';
  ctx.fillText('INVENTORY', 692, 420);
  const slots = 6;
  for (let i = 0; i < slots; i++) {
    const x = 692 + i * 94;
    const item = state.inventory[i];
    rounded(ctx, x, 428, 82, 42, 12);
    ctx.fillStyle = item && state.selected === item ? 'rgba(255,209,102,.28)' : 'rgba(255,255,255,.08)';
    ctx.fill();
    ctx.strokeStyle = item && state.selected === item ? '#ffd166' : 'rgba(255,255,255,.28)';
    ctx.lineWidth = item && state.selected === item ? 3 : 1.5;
    ctx.stroke();
    if (item) {
      ctx.save();
      ctx.translate(x + 23, 449);
      ctx.scale(0.78, 0.78);
      drawItemIcon(ctx, item, 0, 0);
      ctx.restore();
      ctx.fillStyle = '#fff3d6';
      ctx.font = '700 11px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(ITEMS[item].short, x + 45, 453);
    }
  }
}

function drawParticles(ctx, state, t) {
  for (let i = 0; i < 70; i++) {
    const x = (i * 97 + t * 0.012 * (1 + i % 3)) % WIDTH;
    const y = 70 + ((i * 61 + Math.sin(t * 0.001 + i) * 18) % 300);
    ctx.fillStyle = i % 4 ? 'rgba(255,233,163,.38)' : 'rgba(127,231,255,.42)';
    ctx.beginPath();
    ctx.arc(x, y, i % 5 === 0 ? 2.4 : 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.flags.ending) {
    ctx.fillStyle = 'rgba(255,190,92,.12)';
    ctx.fillRect(0, 0, WIDTH, SCENE_BOTTOM);
  }
}

export function drawGame(ctx, state, t) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawSky(ctx, state, t);
  drawGlassDome(ctx, state);
  drawFloor(ctx);
  drawCistern(ctx, state, t);
  drawPlanter(ctx, state);
  drawOrchid(ctx, state, t);
  drawCabinet(ctx, state);
  drawOrrery(ctx, state, t);
  drawPlants(ctx, t);
  drawCharacter(ctx, state, t);
  drawLanterns(ctx, t);
  drawParticles(ctx, state, t);
  drawHotspotLabels(ctx, state, t);
  drawTitle(ctx, state);
  drawHud(ctx, state);
}
