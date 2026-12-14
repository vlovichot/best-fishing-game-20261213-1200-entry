// Dusk Catch entry point: input, the frame loop, HUD, log and shop panels,
// and small WebAudio chimes (no audio files, everything is synthesized).

import { newGame, update, pressDown, pressUp, buy } from './world.js';
import { draw } from './render.js';
import { SPECIES, RODS, BAITS } from './fish.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const g = newGame();
window.DuskCatch = g; // handy for poking the game from devtools

let soundOn = true;
let audio = null;
function chime(freq, dur = 0.14, type = 'sine', gain = 0.06) {
  if (!soundOn) return;
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, audio.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
  osc.connect(amp).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + dur);
}

let lastPhase = g.phase;
function phaseSounds() {
  if (g.phase === lastPhase) return;
  if (g.phase === 'casting') chime(520, 0.18, 'triangle');
  if (g.phase === 'bite') { chime(980, 0.12); setTimeout(() => chime(1240, 0.14), 90); }
  if (g.phase === 'caught') [660, 880, 1180].forEach((f, i) => setTimeout(() => chime(f, 0.2), i * 110));
  if (g.phase === 'dayover') chime(330, 0.5, 'triangle');
  lastPhase = g.phase;
}

const panel = document.getElementById('panel');
const panelTitle = document.getElementById('panel-title');
const panelBody = document.getElementById('panel-body');

function openLog() {
  panelTitle.textContent = '📖 Catch log';
  const rows = SPECIES.map((s) => {
    const j = g.journal[s.id];
    return `<tr><td>${j ? '🐟' : '·'} ${s.name}</td><td class="num">${j ? j.count : '—'}</td><td class="num">${j ? j.bestKg.toFixed(2) + ' kg' : 'not yet'}</td><td class="num">${s.value}🪙/kg</td></tr>`;
  }).join('');
  const recent = g.log.slice(-6).reverse()
    .map((l) => `<tr><td>Day ${l.day}</td><td>${l.name}</td><td class="num">${l.kg.toFixed(2)} kg</td><td class="num">${l.coins}🪙</td></tr>`)
    .join('');
  panelBody.innerHTML = `
    <table><tr><th>Species</th><th class="num">Caught</th><th class="num">Best</th><th class="num">Value</th></tr>${rows}</table>
    <p class="total">Season: ${g.log.length} fish · purse ${g.coins}🪙 · today ${g.dayEarned}🪙 / ${g.goal}🪙 goal</p>
    ${recent ? `<table>${recent}</table>` : '<p class="muted">No fish yet — the lake is waiting.</p>'}`;
  panel.hidden = false;
}

function openShop() {
  panelTitle.textContent = '🏮 Pier shop';
  const item = (kind, table, tier) => {
    const cur = table[tier];
    const next = table[tier + 1];
    const label = kind === 'rod' ? 'Rod' : 'Bait';
    const note = kind === 'rod'
      ? `reel ×${cur.reel}${next ? ` → ×${next.reel}` : ''}, cast ×${cur.cast}${next ? ` → ×${next.cast}` : ''}`
      : `bites ×${cur.bite}${next ? ` → ×${next.bite}` : ''}, rarer fish`;
    return `<div class="shop-item"><div><b>${label}: ${cur.name}</b><small>${note}</small></div>
      ${next ? `<button data-buy="${kind}" ${g.coins < next.price ? 'disabled' : ''}>${next.name} · ${next.price}🪙</button>` : '<span class="muted">best there is</span>'}
    </div>`;
  };
  panelBody.innerHTML = `
    <p class="total">Purse: ${g.coins}🪙</p>
    ${item('rod', RODS, g.rodTier)}
    ${item('bait', BAITS, g.baitTier)}
    <p class="muted">Farther casts reach rarer water: Moonfish and the Lantern Koi only bite on long casts with good bait.</p>`;
  panel.hidden = false;
  panelBody.querySelectorAll('[data-buy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (buy(g, btn.dataset.buy)) { chime(1320, 0.18); openShop(); }
    });
  });
}

document.getElementById('btn-log').addEventListener('click', openLog);
document.getElementById('btn-shop').addEventListener('click', openShop);
document.getElementById('panel-close').addEventListener('click', () => { panel.hidden = true; });
document.getElementById('btn-sound').addEventListener('click', (e) => {
  soundOn = !soundOn;
  e.currentTarget.textContent = soundOn ? '🔊' : '🔇';
});

function isPanelClick(e) {
  return e.target.closest('#panel, #hud button');
}
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !e.repeat) { e.preventDefault(); pressDown(g); }
  if (e.code === 'KeyL') openLog();
  if (e.code === 'KeyS') openShop();
  if (e.code === 'Escape') panel.hidden = true;
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') pressUp(g);
});
canvas.addEventListener('pointerdown', (e) => { if (!isPanelClick(e)) pressDown(g); });
window.addEventListener('pointerup', () => pressUp(g));

const hudDay = document.getElementById('hud-day');
const hudCoins = document.getElementById('hud-coins');
const hudCaught = document.getElementById('hud-caught');
const hudGoal = document.getElementById('hud-goal');

let prev = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - prev) / 1000);
  prev = now;
  update(g, dt);
  phaseSounds();
  draw(ctx, g);
  const mm = Math.floor(g.dayLeft / 60);
  const ss = String(Math.floor(g.dayLeft % 60)).padStart(2, '0');
  hudDay.textContent = `🌅 Day ${g.day} · ${mm}:${ss}`;
  hudCoins.textContent = `🪙 ${g.coins}`;
  hudCaught.textContent = `🎣 ${g.log.length} caught`;
  hudGoal.textContent = `Goal ${g.dayEarned}/${g.goal}🪙`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
