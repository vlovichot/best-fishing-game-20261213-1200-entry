// Canvas painting for Dusk Catch: a sunset lake, a lantern pier, the
// angler, the line, and every fish — shadows below, the catch held high.

import { WATER_Y, PIER_X, ROD_TIP } from './world.js';

const W = 1280;
const H = 720;

export function draw(ctx, g) {
  drawSky(ctx, g);
  drawHills(ctx, g);
  drawWater(ctx, g);
  drawShadows(ctx, g);
  drawPier(ctx, g);
  drawAngler(ctx, g);
  drawLine(ctx, g);
  drawRipples(ctx, g);
  if (g.phase === 'reeling' && g.hooked) drawHookedFish(ctx, g);
  if (g.phase === 'charging') drawPowerMeter(ctx, g);
  if (g.phase === 'bite') drawBiteMark(ctx, g);
  if (g.phase === 'reeling') drawTensionMeter(ctx, g);
  if (g.phase === 'caught' && g.catchCard) drawCatchCard(ctx, g);
  if (g.phase === 'dayover') drawDayOver(ctx, g);
  if (g.phase === 'idle' && g.log.length === 0) drawTitle(ctx, g);
  if (g.messageAge < 3.2 && g.message) drawMessage(ctx, g);
}

function drawSky(ctx, g) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, '#2c2a55');
  grad.addColorStop(0.45, '#7a4468');
  grad.addColorStop(0.78, '#e07a4a');
  grad.addColorStop(1, '#f7b267');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y);
  // early stars up top
  ctx.fillStyle = 'rgba(255,244,214,.8)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % W;
    const y = (i * 67) % 150;
    ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(g.time * 0.8 + i));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // low sun with a halo
  const sunX = 950;
  const sunY = WATER_Y - 66;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,214,140,.85)');
  halo.addColorStop(1, 'rgba(255,160,90,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#ffd98f';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 46, 0, 6.29);
  ctx.fill();
  // drifting birds
  ctx.strokeStyle = 'rgba(40,30,60,.8)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = ((g.time * 16 + i * 260) % (W + 120)) - 60;
    const by = 92 + i * 26 + Math.sin(g.time * 2 + i) * 5;
    const flap = Math.sin(g.time * 7 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap);
    ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 11, by + flap);
    ctx.stroke();
  }
}

function drawHills(ctx) {
  ctx.fillStyle = '#46345e';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.quadraticCurveTo(240, WATER_Y - 120, 520, WATER_Y - 44);
  ctx.quadraticCurveTo(760, WATER_Y - 96, 1010, WATER_Y - 30);
  ctx.quadraticCurveTo(1160, WATER_Y - 62, W, WATER_Y - 22);
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#33264a';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.quadraticCurveTo(360, WATER_Y - 58, 720, WATER_Y - 16);
  ctx.quadraticCurveTo(1020, WATER_Y - 48, W, WATER_Y - 8);
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  // pine silhouettes on the far shore
  ctx.fillStyle = '#241a38';
  for (let i = 0; i < 26; i++) {
    const x = 560 + i * 29 + (i % 3) * 7;
    const h = 26 + (i * 37) % 30;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y - 6);
    ctx.lineTo(x + 7, WATER_Y - 6 - h);
    ctx.lineTo(x + 14, WATER_Y - 6);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWater(ctx, g) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, '#b45a4e');
  grad.addColorStop(0.18, '#5c4470');
  grad.addColorStop(0.55, '#2e3a63');
  grad.addColorStop(1, '#182242');
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  for (let i = 0; i < 60; i++) {
    const y = WATER_Y + 8 + i * 4.4;
    const spread = 26 + i * 2.6;
    const x = 950 + Math.sin(i * 12.9 + g.time * 1.6) * spread;
    ctx.fillStyle = `rgba(255,${190 - i},110,${0.5 - i * 0.006})`;
    ctx.fillRect(x - 14 - i * 0.4, y, 28 + i * 0.8, 2.4);
  }
  // moonrise glint on the left water, balancing the sun path
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 14 + i * 8.6;
    const x = 210 + Math.sin(i * 9.7 + g.time * 1.1) * (18 + i * 1.4);
    ctx.fillStyle = `rgba(205,220,255,${0.34 - i * 0.01})`;
    ctx.fillRect(x - 10 - i * 0.5, y, 20 + i, 2);
  }
  // gentle wave lines
  ctx.strokeStyle = 'rgba(255,220,180,.16)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 7; row++) {
    const y = WATER_Y + 26 + row * 36;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x * 0.02 + g.time * 1.3 + row) * 2.6;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // reeds at the near shore
  ctx.strokeStyle = '#1d2b26';
  ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const x = 18 + i * 13;
    const sway = Math.sin(g.time * 1.1 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + sway * 0.4, H - 70, x + sway, H - 118 - (i % 4) * 14);
    ctx.stroke();
  }
}

export function drawFishShape(ctx, x, y, size, dir, species, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * size, size);
  ctx.globalAlpha = alpha;
  // tail
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-56, -19);
  ctx.lineTo(-50, 0);
  ctx.lineTo(-56, 19);
  ctx.closePath();
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -22, 0, 22);
  grad.addColorStop(0, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.quadraticCurveTo(-12, -25, 22, -16);
  ctx.quadraticCurveTo(44, -7, 48, 0);
  ctx.quadraticCurveTo(44, 8, 20, 17);
  ctx.quadraticCurveTo(-14, 25, -40, 0);
  ctx.fill();
  // dorsal fin
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-14, -17);
  ctx.quadraticCurveTo(2, -32, 16, -15);
  ctx.quadraticCurveTo(0, -12, -14, -17);
  ctx.fill();
  // scale arcs
  ctx.strokeStyle = 'rgba(30,30,50,.22)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(-16 + i * 13, 0, 11, -1.1, 1.1);
    ctx.stroke();
  }
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(30,30,50,.4)';
  ctx.beginPath();
  ctx.arc(26, 0, 13, -1.2, 1.2);
  ctx.stroke();
  ctx.fillStyle = '#1c1c28';
  ctx.beginPath();
  ctx.arc(34, -5, 3.4, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(35.2, -6.2, 1.2, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

function drawShadows(ctx, g) {
  const ghost = { body: '#101a33', belly: '#16223f', fin: '#0c1428' };
  for (const s of g.shadows) {
    const wiggle = Math.sin(s.phase) * 4;
    drawFishShape(ctx, s.x, s.y + wiggle * 0.4, s.size, s.dir, ghost, 0.38);
  }
}

function drawPier(ctx, g) {
  // posts
  ctx.fillStyle = '#3a2a1e';
  for (const x of [70, 190, 320]) ctx.fillRect(x, WATER_Y + 6, 20, 190);
  // deck planks
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#6b4a2f' : '#7a5535';
    ctx.fillRect(28 + i * 42, WATER_Y - 16, 40, 15);
  }
  ctx.fillStyle = '#4c3421';
  ctx.fillRect(24, WATER_Y - 3, 386, 8);
  // crate + bucket of catches
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(96, WATER_Y - 58, 52, 42);
  ctx.strokeStyle = '#5d4023';
  ctx.lineWidth = 3;
  ctx.strokeRect(96, WATER_Y - 58, 52, 42);
  ctx.beginPath();
  ctx.moveTo(96, WATER_Y - 58);
  ctx.lineTo(148, WATER_Y - 16);
  ctx.moveTo(148, WATER_Y - 58);
  ctx.lineTo(96, WATER_Y - 16);
  ctx.stroke();
  ctx.fillStyle = '#54606e';
  ctx.beginPath();
  ctx.moveTo(168, WATER_Y - 52);
  ctx.lineTo(206, WATER_Y - 52);
  ctx.lineTo(200, WATER_Y - 16);
  ctx.lineTo(174, WATER_Y - 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7e8b99';
  ctx.fillRect(166, WATER_Y - 56, 42, 6);
  if (g.log.length > 0) {
    const last = g.log[g.log.length - 1];
    ctx.fillStyle = '#dfe7ee';
    ctx.font = '15px Georgia';
    ctx.fillText(`×${g.log.length}`, 178, WATER_Y - 62);
    void last;
  }
  // lantern post with a warm glow
  ctx.fillStyle = '#2e2015';
  ctx.fillRect(52, WATER_Y - 168, 9, 152);
  ctx.fillRect(52, WATER_Y - 168, 44, 8);
  const flicker = 0.85 + Math.sin(g.time * 9) * 0.08 + Math.sin(g.time * 23) * 0.05;
  const glow = ctx.createRadialGradient(92, WATER_Y - 138, 4, 92, WATER_Y - 138, 130 * flicker);
  glow.addColorStop(0, 'rgba(255,196,96,.75)');
  glow.addColorStop(1, 'rgba(255,160,70,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-50, WATER_Y - 280, 300, 300);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(78, WATER_Y - 160, 28, 40);
  ctx.fillStyle = '#ffcf7d';
  ctx.fillRect(83, WATER_Y - 154, 18, 28);
  ctx.fillStyle = '#fff3cf';
  ctx.fillRect(88, WATER_Y - 148, 8, 16);
}

function drawAngler(ctx, g) {
  const x = PIER_X;
  const feet = WATER_Y - 16;
  const bob = Math.sin(g.time * 1.8) * 1.6;
  ctx.fillStyle = '#23203a';
  // legs + boots
  ctx.fillRect(x - 13, feet - 58, 11, 58);
  ctx.fillRect(x + 4, feet - 58, 11, 58);
  ctx.fillRect(x - 16, feet - 8, 17, 8);
  ctx.fillRect(x + 3, feet - 8, 17, 8);
  // coat
  ctx.beginPath();
  ctx.moveTo(x - 19, feet - 52);
  ctx.quadraticCurveTo(x - 22, feet - 118 + bob, x - 6, feet - 128 + bob);
  ctx.lineTo(x + 16, feet - 126 + bob);
  ctx.quadraticCurveTo(x + 24, feet - 84, x + 19, feet - 52);
  ctx.closePath();
  ctx.fillStyle = '#33506b';
  ctx.fill();
  ctx.fillStyle = '#c96f2e';
  ctx.fillRect(x - 19, feet - 64, 39, 7); // belt
  // head + wide hat
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x + 4, feet - 140 + bob, 14, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#8a6238';
  ctx.beginPath();
  ctx.ellipse(x + 4, feet - 150 + bob, 30, 7, -0.06, 0, 6.29);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 4, feet - 152 + bob, 15, 3.14, 6.29);
  ctx.fill();
  // scarf tail in the breeze
  ctx.strokeStyle = '#c23b2a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 6, feet - 126 + bob);
  ctx.quadraticCurveTo(x - 34, feet - 118 + Math.sin(g.time * 3) * 5, x - 44, feet - 96 + Math.sin(g.time * 3.4) * 7);
  ctx.stroke();
  // arms to the rod grip
  ctx.strokeStyle = '#33506b';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 12, feet - 116 + bob);
  ctx.lineTo(x + 44, feet - 96 + bob);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 8, feet - 104 + bob);
  ctx.lineTo(x + 58, feet - 108 + bob);
  ctx.stroke();
  // the rod, bending with tension or charge
  const bend = g.phase === 'reeling' ? g.tension * 46
    : g.phase === 'charging' ? g.power * 30 : 6;
  ctx.strokeStyle = '#4c3421';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(x + 34, feet - 88 + bob);
  ctx.quadraticCurveTo(
    (x + 34 + ROD_TIP.x) / 2, (feet - 88 + ROD_TIP.y) / 2 - 26 + bend * 0.4,
    ROD_TIP.x, ROD_TIP.y + bend,
  );
  ctx.stroke();
  // reel
  ctx.fillStyle = '#c9a24b';
  ctx.beginPath();
  ctx.arc(x + 52, feet - 94 + bob, 8, 0, 6.29);
  ctx.fill();
}

function rodTipNow(g) {
  const bend = g.phase === 'reeling' ? g.tension * 46
    : g.phase === 'charging' ? g.power * 30 : 6;
  return { x: ROD_TIP.x, y: ROD_TIP.y + bend };
}

function drawLine(ctx, g) {
  const tip = rodTipNow(g);
  ctx.strokeStyle = 'rgba(255,246,224,.85)';
  ctx.lineWidth = 1.6;
  if (g.phase === 'reeling' && g.hooked) {
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + g.fishX) / 2, Math.min(tip.y, g.fishY) - 30, g.fishX + 30, g.fishY - 8);
    ctx.stroke();
    return;
  }
  if (!g.bobber) {
    // idle: lure dangling from the tip
    const sway = Math.sin(g.time * 2) * 7;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(tip.x + sway, tip.y + 64);
    ctx.stroke();
    drawBobber(ctx, tip.x + sway, tip.y + 70);
    return;
  }
  const b = g.bobber;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) - 46, b.x, b.y - 4);
  ctx.stroke();
  drawBobber(ctx, b.x, b.y);
  if (b.landed) {
    ctx.strokeStyle = 'rgba(255,246,224,.4)';
    ctx.beginPath();
    ctx.ellipse(b.x, WATER_Y + 4, 20 + Math.sin(g.time * 3) * 4, 5, 0, 0, 6.29);
    ctx.stroke();
  }
}

function drawBobber(ctx, x, y) {
  ctx.fillStyle = '#e23b2e';
  ctx.beginPath();
  ctx.arc(x, y - 4, 8, 3.14, 6.29);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.beginPath();
  ctx.arc(x, y - 4, 8, 0, 3.14);
  ctx.fill();
  ctx.fillStyle = '#333';
  ctx.fillRect(x - 1.5, y - 20, 3, 9);
}

function drawRipples(ctx, g) {
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(255,230,190,${0.55 * (1 - r.age / 1.6)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, WATER_Y + 5, 12 + r.age * 46, 3.5 + r.age * 10, 0, 0, 6.29);
    ctx.stroke();
  }
}

function drawHookedFish(ctx, g) {
  const s = g.hooked.species;
  const size = 0.8 + Math.min(1.1, g.hooked.kg * 0.22);
  const thrash = Math.sin(g.time * 11) * 0.35;
  ctx.save();
  ctx.translate(g.fishX, g.fishY);
  ctx.rotate(thrash * 0.4);
  ctx.translate(-g.fishX, -g.fishY);
  drawFishShape(ctx, g.fishX, g.fishY, size, -1, s, 0.96);
  ctx.restore();
  // spray where it fights at the surface
  ctx.fillStyle = 'rgba(255,244,220,.8)';
  for (let i = 0; i < 7; i++) {
    const px = g.fishX + Math.sin(g.time * 13 + i * 2.4) * 44;
    const py = WATER_Y + 2 - Math.abs(Math.sin(g.time * 9 + i)) * 20;
    ctx.beginPath();
    ctx.arc(px, py, 2.6, 0, 6.29);
    ctx.fill();
  }
}

function meterFrame(ctx, x, y, w, h, label) {
  ctx.fillStyle = 'rgba(16,19,35,.78)';
  ctx.beginPath();
  ctx.roundRect(x - 12, y - 34, w + 24, h + 52, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9c4';
  ctx.font = 'bold 17px Georgia';
  ctx.fillText(label, x, y - 12);
}

function drawPowerMeter(ctx, g) {
  const x = 470; const y = 118; const w = 340; const h = 20;
  meterFrame(ctx, x, y, w, h, `Cast power — farther water, rarer fish`);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fa653');
  grad.addColorStop(0.6, '#e8b13c');
  grad.addColorStop(1, '#e23b2e');
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w * g.power, h);
  ctx.strokeStyle = 'rgba(255,233,196,.6)';
  ctx.strokeRect(x, y, w, h);
}

function drawTensionMeter(ctx, g) {
  const x = 470; const y = 118; const w = 340; const h = 20;
  meterFrame(ctx, x, y, w, h, `Reeling in the ${g.hooked.species.name} — keep the needle green`);
  ctx.fillStyle = '#5c2e2e';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#7fa653';
  ctx.fillRect(x + w * 0.32, y, w * 0.5, h);
  ctx.fillStyle = '#e8b13c';
  ctx.fillRect(x + w * 0.82, y, w * 0.1, h);
  const nx = x + w * Math.min(1, g.tension);
  ctx.fillStyle = g.tension > 0.92 ? '#ff5040' : '#fff6e0';
  ctx.beginPath();
  ctx.moveTo(nx, y - 6);
  ctx.lineTo(nx - 7, y - 16);
  ctx.lineTo(nx + 7, y - 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(nx - 2, y, 4, h);
  // progress bar under it
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.fillRect(x, y + h + 8, w, 9);
  ctx.fillStyle = '#ffd98f';
  ctx.fillRect(x, y + h + 8, w * g.progress, 9);
}

function drawBiteMark(ctx, g) {
  const b = g.bobber;
  const pop = 1 + Math.sin(g.time * 18) * 0.14;
  ctx.save();
  ctx.translate(b.x, b.y - 66);
  ctx.scale(pop, pop);
  ctx.fillStyle = '#ffd23c';
  ctx.strokeStyle = '#7a4b21';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, 6.29);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5d3410';
  ctx.font = 'bold 34px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, 12);
  ctx.restore();
  ctx.textAlign = 'left';
}

function drawCatchCard(ctx, g) {
  const c = g.catchCard;
  const rise = Math.min(1, g.cardAge * 2.4);
  const cx = 760;
  const cy = 300 - rise * 26;
  ctx.fillStyle = 'rgba(16,19,35,.86)';
  ctx.beginPath();
  ctx.roundRect(cx - 270, cy - 150, 540, 300, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd98f';
  ctx.font = 'bold 30px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText(`🎣 ${c.species.name}!`, cx, cy - 104);
  const size = 1.5 + Math.min(1.2, c.kg * 0.3);
  drawFishShape(ctx, cx, cy - 18 + Math.sin(g.time * 2.4) * 4, size, 1, c.species);
  ctx.fillStyle = '#ffe9c4';
  ctx.font = '24px Georgia';
  ctx.fillText(`${c.kg.toFixed(2)} kg · worth ${c.coins} 🪙`, cx, cy + 74);
  ctx.font = '18px Georgia';
  ctx.fillStyle = '#cdbfa5';
  ctx.fillText(`Day ${g.day} earnings ${g.dayEarned}🪙 of ${g.goal}🪙 goal — press Space to cast again`, cx, cy + 112);
  ctx.textAlign = 'left';
}

function drawDayOver(ctx, g) {
  ctx.fillStyle = 'rgba(10,12,26,.62)';
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98f';
  ctx.font = 'bold 46px Georgia';
  ctx.fillText(`🌙 Day ${g.day} is done`, cx, 250);
  const met = g.dayEarned >= g.goal;
  ctx.fillStyle = '#ffe9c4';
  ctx.font = '26px Georgia';
  ctx.fillText(
    met ? `You earned ${g.dayEarned}🪙 — goal of ${g.goal}🪙 beaten! The pier keeper nods.` : `You earned ${g.dayEarned}🪙 of the ${g.goal}🪙 goal. Tomorrow, farther casts.`,
    cx, 306,
  );
  ctx.font = '22px Georgia';
  ctx.fillStyle = '#cdbfa5';
  const caught = g.log.filter((l) => l.day === g.day).length;
  ctx.fillText(`${caught} fish today · ${g.log.length} all season · ${g.coins}🪙 in the purse`, cx, 350);
  ctx.fillText('Press Space for the next dusk — visit the pier shop first if you like.', cx, 404);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, g) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,233,196,.96)';
  ctx.font = 'bold 64px Georgia';
  ctx.shadowColor = 'rgba(60,20,40,.65)';
  ctx.shadowBlur = 14;
  ctx.fillText('Dusk Catch', 800, 150);
  ctx.shadowBlur = 0;
  ctx.font = '23px Georgia';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('Cast far for rare fish, reel gently, fill the log, beat the daily goal.', 800, 192);
  ctx.font = 'bold 21px Georgia';
  ctx.fillStyle = '#ffd98f';
  if (Math.sin(g.time * 3) > -0.35) ctx.fillText('Hold Space to charge your first cast', 800, 238);
  ctx.textAlign = 'left';
}

function drawMessage(ctx, g) {
  ctx.font = '21px Georgia';
  const w = ctx.measureText(g.message).width + 44;
  const x = (W - w) / 2;
  ctx.fillStyle = `rgba(16,19,35,${0.85 * Math.min(1, 3.2 - g.messageAge)})`;
  ctx.beginPath();
  ctx.roundRect(x, 632, w, 42, 21);
  ctx.fill();
  ctx.fillStyle = '#ffe9c4';
  ctx.textAlign = 'center';
  ctx.fillText(g.message, W / 2, 660);
  ctx.textAlign = 'left';
}
