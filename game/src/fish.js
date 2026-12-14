// The lake's fish: ten species from pond minnow to the lantern koi.
// rarity is a weight; minCast is how far the bobber must land (0..1)
// before the species will bite there. value is coins per kilogram.

export const SPECIES = [
  { id: 'minnow',  name: 'Pond Minnow',   rarity: 30, minCast: 0.00, kg: [0.05, 0.3],  value: 14,  body: '#b8c7c9', belly: '#e8f0ee', fin: '#7d9296', fight: 0.25 },
  { id: 'perch',   name: 'Dusk Perch',    rarity: 24, minCast: 0.05, kg: [0.2, 0.9],   value: 22,  body: '#7fa653', belly: '#e6e3b8', fin: '#c96f2e', fight: 0.4 },
  { id: 'roach',   name: 'Silver Roach',  rarity: 20, minCast: 0.10, kg: [0.15, 0.7],  value: 20,  body: '#aebfd0', belly: '#f2f5f7', fin: '#d98a4b', fight: 0.35 },
  { id: 'trout',   name: 'Ember Trout',   rarity: 14, minCast: 0.25, kg: [0.4, 1.8],   value: 38,  body: '#8a7a5c', belly: '#f0dfc0', fin: '#b3542e', fight: 0.65 },
  { id: 'pike',    name: 'Reed Pike',     rarity: 10, minCast: 0.35, kg: [0.8, 3.4],   value: 34,  body: '#5d7350', belly: '#d8ddba', fin: '#42543a', fight: 0.8 },
  { id: 'catfish', name: 'Mud Catfish',   rarity: 8,  minCast: 0.30, kg: [1.0, 4.5],   value: 30,  body: '#5c5a6e', belly: '#b9b4c4', fin: '#3f3d4e', fight: 0.75 },
  { id: 'salmon',  name: 'Copper Salmon', rarity: 6,  minCast: 0.55, kg: [1.2, 4.0],   value: 55,  body: '#c47b52', belly: '#f4dcc4', fin: '#8a4a2c', fight: 0.95 },
  { id: 'sturgeon',name: 'Old Sturgeon',  rarity: 3.5,minCast: 0.65, kg: [3.0, 9.0],   value: 62,  body: '#6e7683', belly: '#cfd4da', fin: '#4a505c', fight: 1.1 },
  { id: 'moonfish',name: 'Moonfish',      rarity: 2.2,minCast: 0.75, kg: [0.6, 1.6],   value: 120, body: '#cfd8ec', belly: '#ffffff', fin: '#93a7d4', fight: 0.9 },
  { id: 'koi',     name: 'Lantern Koi',   rarity: 1.2,minCast: 0.85, kg: [0.8, 2.2],   value: 220, body: '#e8862e', belly: '#ffe3b8', fin: '#c23b2a', fight: 1.05 },
];

export function pickSpecies(castPower, baitTier, rand = Math.random) {
  const pool = SPECIES.filter((s) => castPower >= s.minCast);
  const weights = pool.map((s) => s.rarity * (1 + baitTier * 0.35 * (s.value / 60)));
  let roll = rand() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[0];
}

export function rollCatch(species, rand = Math.random) {
  const [lo, hi] = species.kg;
  const kg = lo + (hi - lo) * Math.pow(rand(), 1.6);
  const coins = Math.max(1, Math.round(kg * species.value));
  return { species, kg, coins };
}

export const RODS = [
  { name: 'Bamboo Rod',    price: 0,   reel: 1.0,  cast: 1.0 },
  { name: 'Willow Rod',    price: 90,  reel: 1.25, cast: 1.08 },
  { name: 'Carbon Rod',    price: 240, reel: 1.55, cast: 1.16 },
  { name: 'Lantern Rod',   price: 520, reel: 1.9,  cast: 1.25 },
];

export const BAITS = [
  { name: 'Bread Crumb',   price: 0,   bite: 1.0 },
  { name: 'Worms',         price: 60,  bite: 1.35 },
  { name: 'Glow Lure',     price: 180, bite: 1.8 },
  { name: 'Moon Moth',     price: 400, bite: 2.4 },
];
