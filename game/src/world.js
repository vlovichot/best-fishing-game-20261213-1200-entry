// Game state and rules for Dusk Catch. Rendering lives in render.js;
// this module only advances the simulation so it can be reasoned about
// (and tested) without a canvas.

import { pickSpecies, rollCatch, RODS, BAITS } from './fish.js';

export const WATER_Y = 452;          // surface line in the 1280x720 scene
export const PIER_X = 300;           // where the angler stands
export const ROD_TIP = { x: 392, y: 300 };
export const DAY_SECONDS = 150;

export function newGame() {
  return {
    phase: 'idle',            // idle | charging | casting | waiting | bite | reeling | caught | dayover
    time: 0,
    day: 1,
    dayLeft: DAY_SECONDS,
    coins: 0,
    dayEarned: 0,
    goal: 60,
    rodTier: 0,
    baitTier: 0,
    power: 0,                 // cast charge 0..1
    powerDir: 1,
    bobber: null,             // {x, y, vx, vy, landed}
    castPower: 0,
    waitFor: 0,               // seconds until a bite
    biteWindow: 0,
    hooked: null,             // {species, kg, coins}
    tension: 0.5,             // 0 slack .. 1 snapping
    strain: 0,                // seconds spent in the red
    progress: 0,              // reel-in progress 0..1
    fishX: 0,                 // hooked fish position
    fishY: 0,
    holding: false,
    catchCard: null,          // last catch, shown big
    cardAge: 0,
    log: [],                  // every catch this session
    journal: {},              // species id -> {count, bestKg}
    shadows: makeShadows(),
    ripples: [],
    message: '',
    messageAge: 99,
  };
}

function makeShadows() {
  const out = [];
  for (let i = 0; i < 7; i++) {
    out.push({
      x: 480 + Math.random() * 720,
      y: WATER_Y + 46 + Math.random() * 190,
      dir: Math.random() < 0.5 ? -1 : 1,
      speed: 14 + Math.random() * 30,
      size: 0.45 + Math.random() * 0.55,
      phase: Math.random() * 6.28,
    });
  }
  return out;
}

export function say(g, text) {
  g.message = text;
  g.messageAge = 0;
}

export function pressDown(g) {
  g.holding = true;
  if (g.phase === 'idle') {
    g.phase = 'charging';
    g.power = 0;
    g.powerDir = 1;
  } else if (g.phase === 'bite') {
    hookFish(g);
  } else if (g.phase === 'caught' && g.cardAge > 0.6) {
    g.phase = 'idle';
    g.catchCard = null;
  } else if (g.phase === 'dayover') {
    nextDay(g);
  }
}

export function pressUp(g) {
  g.holding = false;
  if (g.phase === 'charging') castLine(g);
}

function castLine(g) {
  const rod = RODS[g.rodTier];
  g.castPower = Math.min(1, g.power * rod.cast);
  const targetX = 470 + g.castPower * 730;
  const flight = 0.85;
  g.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y,
    vx: (targetX - ROD_TIP.x) / flight,
    vy: (WATER_Y - ROD_TIP.y) / flight - 0.5 * 620 * flight,
    landed: false,
  };
  g.phase = 'casting';
}

function hookFish(g) {
  const species = pickSpecies(g.castPower, g.baitTier);
  g.hooked = rollCatch(species);
  g.phase = 'reeling';
  g.tension = 0.45;
  g.strain = 0;
  g.progress = 0;
  g.fishX = g.bobber.x;
  g.fishY = WATER_Y + 60;
  say(g, `Hooked! Something ${species.fight > 0.8 ? 'heavy' : 'lively'} is on the line…`);
}

function landFish(g) {
  const c = g.hooked;
  g.coins += c.coins;
  g.dayEarned += c.coins;
  g.log.push({ name: c.species.name, kg: c.kg, coins: c.coins, day: g.day });
  const j = g.journal[c.species.id] ?? { count: 0, bestKg: 0 };
  j.count += 1;
  j.bestKg = Math.max(j.bestKg, c.kg);
  g.journal[c.species.id] = j;
  g.catchCard = c;
  g.cardAge = 0;
  g.hooked = null;
  g.bobber = null;
  g.phase = 'caught';
}

function loseFish(g, why) {
  say(g, why);
  g.hooked = null;
  g.bobber = null;
  g.phase = 'idle';
}

function nextDay(g) {
  g.day += 1;
  g.dayLeft = DAY_SECONDS;
  g.dayEarned = 0;
  g.goal = Math.round(g.goal * 1.45);
  g.phase = 'idle';
  g.catchCard = null;
  say(g, `Day ${g.day} — the lanterns are lit again. Goal ${g.goal}🪙.`);
}

export function buy(g, kind) {
  const table = kind === 'rod' ? RODS : BAITS;
  const tier = kind === 'rod' ? g.rodTier : g.baitTier;
  const next = table[tier + 1];
  if (!next || g.coins < next.price) return false;
  g.coins -= next.price;
  if (kind === 'rod') g.rodTier += 1; else g.baitTier += 1;
  say(g, `Bought the ${next.name}!`);
  return true;
}

export function update(g, dt) {
  g.time += dt;
  g.messageAge += dt;
  g.cardAge += dt;

  for (const s of g.shadows) {
    s.x += s.dir * s.speed * dt;
    s.phase += dt * 3;
    if (s.x < 430) s.dir = 1;
    if (s.x > 1240) s.dir = -1;
    // curious fish drift toward a waiting bobber
    if (g.phase === 'waiting' && g.bobber && Math.abs(s.x - g.bobber.x) < 260) {
      s.dir = s.x < g.bobber.x ? 1 : -1;
    }
  }
  g.ripples = g.ripples.filter((r) => (r.age += dt) < 1.6);

  if (g.phase !== 'dayover') {
    g.dayLeft -= dt;
    if (g.dayLeft <= 0) {
      g.dayLeft = 0;
      g.phase = 'dayover';
      g.bobber = null;
      g.hooked = null;
      return;
    }
  }

  switch (g.phase) {
    case 'charging':
      g.power += g.powerDir * dt * 0.9;
      if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
      if (g.power <= 0) { g.power = 0; g.powerDir = 1; }
      break;
    case 'casting': {
      const b = g.bobber;
      b.vy += 620 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y >= WATER_Y) {
        b.y = WATER_Y;
        b.landed = true;
        g.phase = 'waiting';
        const bait = BAITS[g.baitTier];
        g.waitFor = (1.6 + Math.random() * 3.4) / bait.bite;
        g.ripples.push({ x: b.x, age: 0 });
      }
      break;
    }
    case 'waiting':
      g.bobber.y = WATER_Y + Math.sin(g.time * 2.2) * 3;
      g.waitFor -= dt;
      if (g.waitFor <= 0) {
        g.phase = 'bite';
        g.biteWindow = 0.85;
        g.ripples.push({ x: g.bobber.x, age: 0 });
      }
      break;
    case 'bite':
      g.bobber.y = WATER_Y + 9 + Math.sin(g.time * 26) * 3;
      g.biteWindow -= dt;
      if (g.biteWindow <= 0) loseFish(g, 'It slipped the hook… cast again.');
      break;
    case 'reeling': {
      const fight = g.hooked.species.fight;
      const surge = Math.max(0, Math.sin(g.time * 1.7 + g.progress * 9)) * fight;
      if (g.holding) {
        g.tension += dt * (0.55 + surge * 0.75);
        g.progress += dt * 0.16 * RODS[g.rodTier].reel * (g.tension < 0.82 ? 1 : 0.35);
      } else {
        g.tension -= dt * 0.85;
        g.progress -= dt * 0.045 * fight;
      }
      g.tension = Math.max(0, Math.min(1.15, g.tension));
      g.progress = Math.max(0, g.progress);
      if (g.tension > 0.92) g.strain += dt; else g.strain = Math.max(0, g.strain - dt * 2);
      const startX = 470 + g.castPower * 730;
      g.fishX = startX + (PIER_X + 130 - startX) * g.progress + Math.sin(g.time * 5) * 16;
      g.fishY = WATER_Y + 54 + Math.sin(g.time * 3.1) * 26 - g.progress * 30;
      if (Math.random() < dt * 2.2) g.ripples.push({ x: g.fishX, age: 0 });
      if (g.strain > 0.55) loseFish(g, 'Snap! The line broke under the strain.');
      else if (g.progress >= 1) landFish(g);
      break;
    }
    default:
      break;
  }
}
