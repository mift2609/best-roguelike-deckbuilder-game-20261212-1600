// The card pool of Verdant Ruin. Effects are plain data; combat.js interprets them.
// Fields: dmg/hits, block, draw, energy, strength, weak, vuln, poison, thorns, heal,
// aoe (all enemies), exhaust, retain, power (persistent status), xcost, bonusVuln.
export const CARDS = {
  prune:       { name: 'Prune',          type: 'attack', rarity: 'starter',  cost: 1, icon: 'shears', hue: 96,  dmg: 6,  up: { dmg: 9 } },
  canopy:      { name: 'Canopy Guard',   type: 'skill',  rarity: 'starter',  cost: 1, icon: 'leaf',   hue: 140, block: 5, up: { block: 8 } },
  seedling:    { name: 'Seedling',       type: 'skill',  rarity: 'starter',  cost: 0, icon: 'sprout', hue: 110, draw: 1, up: { draw: 2 } },
  thornlash:   { name: 'Thorn Lash',     type: 'attack', rarity: 'common',   cost: 1, icon: 'thorn',  hue: 84,  dmg: 4, hits: 2, up: { dmg: 6 } },
  sapshield:   { name: 'Sap Shield',     type: 'skill',  rarity: 'common',   cost: 1, icon: 'drop',   hue: 168, block: 8, up: { block: 11 } },
  rootbind:    { name: 'Rootbind',       type: 'attack', rarity: 'common',   cost: 1, icon: 'root',   hue: 60,  dmg: 5, weak: 1, up: { dmg: 7, weak: 2 } },
  sporeburst:  { name: 'Spore Burst',    type: 'skill',  rarity: 'common',   cost: 1, icon: 'spore',  hue: 276, poison: 4, up: { poison: 6 } },
  quicksprout: { name: 'Quick Sprout',   type: 'skill',  rarity: 'common',   cost: 0, icon: 'sprout', hue: 120, draw: 2, exhaust: true, up: { draw: 3 } },
  barkskin:    { name: 'Barkskin',       type: 'skill',  rarity: 'common',   cost: 2, icon: 'bark',   hue: 34,  block: 14, up: { block: 19 } },
  vinewhip:    { name: 'Vine Whip',      type: 'attack', rarity: 'common',   cost: 1, icon: 'vine',   hue: 100, dmg: 7, draw: 1, up: { dmg: 10 } },
  dewdrinker:  { name: 'Dew Drinker',    type: 'skill',  rarity: 'common',   cost: 1, icon: 'drop',   hue: 196, heal: 6, exhaust: true, up: { heal: 9 } },
  seedbomb:    { name: 'Seed Bomb',      type: 'attack', rarity: 'common',   cost: 1, icon: 'bomb',   hue: 46,  dmg: 7, aoe: true, up: { dmg: 10 } },
  sunbath:     { name: 'Sunbath',        type: 'skill',  rarity: 'common',   cost: 0, icon: 'sun',    hue: 44,  energy: 1, exhaust: true, up: { energy: 2 } },
  thornmail:   { name: 'Thornmail',      type: 'power',  rarity: 'uncommon', cost: 1, icon: 'thorn',  hue: 330, power: { thorns: 3 }, up: { power: { thorns: 5 } } },
  graft:       { name: 'Grafting',       type: 'skill',  rarity: 'uncommon', cost: 1, icon: 'graft',  hue: 20,  strength: 2, exhaust: true, up: { strength: 3 } },
  blighttouch: { name: 'Blight Touch',   type: 'attack', rarity: 'uncommon', cost: 1, icon: 'spore',  hue: 292, dmg: 4, poison: 3, vuln: 1, up: { dmg: 6, poison: 4, vuln: 2 } },
  ambush:      { name: 'Ambush Bloom',   type: 'attack', rarity: 'uncommon', cost: 1, icon: 'flower', hue: 318, dmg: 8, bonusVuln: 8, up: { dmg: 11, bonusVuln: 11 } },
  leechvine:   { name: 'Leech Vine',     type: 'attack', rarity: 'uncommon', cost: 1, icon: 'vine',   hue: 350, dmg: 8, heal: 4, up: { dmg: 11, heal: 6 } },
  ironbark:    { name: 'Ironbark',       type: 'skill',  rarity: 'uncommon', cost: 1, icon: 'bark',   hue: 210, block: 9, retain: true, up: { block: 13 } },
  pollencloud: { name: 'Pollen Cloud',   type: 'skill',  rarity: 'uncommon', cost: 1, icon: 'spore',  hue: 52,  aoe: true, weak: 1, vuln: 1, exhaust: true, up: { weak: 2, vuln: 2 } },
  regrowth:    { name: 'Regrowth',       type: 'power',  rarity: 'uncommon', cost: 1, icon: 'flower', hue: 150, power: { regen: 2 }, up: { power: { regen: 3 } } },
  harvest:     { name: 'Harvest',        type: 'attack', rarity: 'uncommon', cost: 'X', icon: 'scythe', hue: 38, dmg: 5, xcost: true, up: { dmg: 7 } },
  stormpetals: { name: 'Storm Petals',   type: 'attack', rarity: 'rare',     cost: 2, icon: 'flower', hue: 262, dmg: 3, hits: 4, up: { dmg: 4 } },
  cataclysm:   { name: 'Glasshouse Fall',type: 'attack', rarity: 'rare',     cost: 3, icon: 'bomb',   hue: 8,   dmg: 18, aoe: true, up: { dmg: 24 } },
  everbloom:   { name: 'Everbloom',      type: 'skill',  rarity: 'rare',     cost: 2, icon: 'flower', hue: 130, heal: 10, strength: 2, exhaust: true, up: { heal: 14, strength: 3 } },
  photosynth:  { name: 'Photosynthesis', type: 'power',  rarity: 'rare',     cost: 2, icon: 'sun',    hue: 90,  power: { ritual: 1 }, up: { cost: 1 } },
  worldtree:   { name: 'Worldtree Heart',type: 'power',  rarity: 'rare',     cost: 2, icon: 'tree',   hue: 160, power: { bark: 6, regen: 1 }, up: { power: { bark: 9, regen: 2 } } },
  thorncrown:  { name: 'Thorn Crown',    type: 'attack', rarity: 'rare',     cost: 2, icon: 'crown',  hue: 44,  dmg: 12, thorns: 3, up: { dmg: 16, thorns: 5 } },
};
export const STARTER_DECK = ['prune', 'prune', 'prune', 'prune', 'prune', 'canopy', 'canopy', 'canopy', 'canopy', 'seedling'];
export const POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
let uid = 1;
export function makeCard(id, upgraded = false) { return { uid: uid++, id, upgraded }; }
export function cardDef(card) {
  const base = CARDS[card.id];
  if (!card.upgraded) return base;
  return { ...base, ...(base.up || {}), name: base.name + '+' };
}
export function isTargeted(def) {
  return (def.dmg || def.poison || def.weak || def.vuln) && !def.aoe;
}
// Human rules text, generated from the effect data so it can never drift from behaviour.
export function cardText(def) {
  const parts = [];
  if (def.dmg) parts.push(`Deal <b>${def.dmg}</b>${def.hits > 1 ? ` × ${def.hits}` : ''} damage${def.aoe ? ' to <b>ALL</b> enemies' : ''}${def.xcost ? ' per Energy spent' : ''}.`);
  if (def.bonusVuln) parts.push(`+<b>${def.bonusVuln}</b> if target is Vulnerable.`);
  if (def.block) parts.push(`Gain <b>${def.block}</b> Block.`);
  if (def.poison) parts.push(`Apply <b>${def.poison}</b> Blight${def.aoe ? ' to ALL' : ''}.`);
  if (def.weak) parts.push(`Apply <b>${def.weak}</b> Weak${def.aoe ? ' to ALL' : ''}.`);
  if (def.vuln) parts.push(`Apply <b>${def.vuln}</b> Vulnerable${def.aoe ? ' to ALL' : ''}.`);
  if (def.strength) parts.push(`Gain <b>${def.strength}</b> Strength.`);
  if (def.thorns) parts.push(`Gain <b>${def.thorns}</b> Thorns.`);
  if (def.heal) parts.push(`Heal <b>${def.heal}</b> HP.`);
  if (def.draw) parts.push(`Draw <b>${def.draw}</b> card${def.draw > 1 ? 's' : ''}.`);
  if (def.energy) parts.push(`Gain <b>${def.energy}</b> Energy.`);
  if (def.power) {
    const p = def.power;
    if (p.thorns) parts.push(`Gain <b>${p.thorns}</b> Thorns.`);
    if (p.regen) parts.push(`Heal <b>${p.regen}</b> HP each turn.`);
    if (p.ritual) parts.push(`Gain <b>${p.ritual}</b> Energy each turn.`);
    if (p.bark) parts.push(`Gain <b>${p.bark}</b> Block each turn.`);
  }
  if (def.retain) parts.push('<i>Retain.</i>');
  if (def.exhaust) parts.push('<i>Exhaust.</i>');
  return parts.join(' ');
}
// Small original line-art icons drawn as inline SVG paths.
const ICON_PATHS = {
  shears: 'M14 6 L40 40 M40 6 L14 40 M12 44 a6 6 0 1 0 .1 0 M42 44 a6 6 0 1 0 .1 0',
  leaf: 'M40 8 C18 10 10 24 12 44 C32 42 42 28 40 8 Z M14 42 C22 30 30 20 38 12',
  sprout: 'M27 46 V28 M27 28 C18 28 12 20 12 10 C22 12 27 18 27 28 M27 24 C36 24 42 16 42 6 C32 8 27 14 27 24',
  thorn: 'M10 44 C20 30 30 20 44 8 M20 34 l-8 2 M28 26 l-8 0 M36 18 l-7 -2',
  drop: 'M27 6 C27 6 12 26 12 36 a15 12 0 0 0 30 0 C42 26 27 6 27 6 Z',
  root: 'M27 6 V22 M27 22 C20 28 14 30 8 44 M27 22 C27 32 24 38 20 46 M27 22 C34 28 40 30 46 44',
  spore: 'M27 12 a8 8 0 1 0 .1 0 M12 30 a6 6 0 1 0 .1 0 M42 32 a6 6 0 1 0 .1 0 M22 44 a5 5 0 1 0 .1 0',
  bark: 'M14 6 h26 v42 h-26 Z M22 6 v42 M32 6 v42 M14 20 h26 M14 34 h26',
  vine: 'M10 44 C10 28 44 30 44 16 C44 6 30 6 28 14 C26 22 38 24 40 16',
  bomb: 'M27 18 a16 16 0 1 0 .1 0 M27 18 C27 10 32 6 40 6 M40 6 l2 -3 M40 6 l4 1',
  sun: 'M27 16 a11 11 0 1 0 .1 0 M27 4 v6 M27 44 v6 M4 27 h6 M44 27 h6 M11 11 l4 4 M39 39 l4 4 M43 11 l-4 4 M15 39 l-4 4',
  graft: 'M16 48 V26 M16 26 C16 16 24 12 30 6 M30 6 l10 4 M16 34 C24 34 30 38 38 46',
  flower: 'M27 24 a6 6 0 1 0 .1 0 M27 8 a6 8 0 1 0 .1 0 M12 20 a8 6 0 1 0 .1 0 M42 20 a8 6 0 1 0 .1 0 M18 40 a7 6 0 1 0 .1 0 M36 40 a7 6 0 1 0 .1 0',
  scythe: 'M14 48 C20 30 34 16 48 12 C40 26 26 38 12 40 M14 48 l-4 2',
  tree: 'M27 48 V30 M27 30 C16 30 10 20 14 12 C18 4 36 4 40 12 C44 20 38 30 27 30 Z',
  crown: 'M8 40 L12 16 L22 30 L27 10 L32 30 L42 16 L46 40 Z M8 46 h38',
};
export function cardArt(def) {
  const p = ICON_PATHS[def.icon] || ICON_PATHS.leaf;
  return `<svg viewBox="0 0 54 54" class="card-art-svg" aria-hidden="true"><path d="${p}" fill="none" stroke="hsla(${def.hue},75%,82%,.95)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
export function rewardChoices(rng, count = 3) {
  const out = [];
  const guard = new Set();
  while (out.length < count) {
    const roll = rng.next();
    const rarity = roll < 0.08 ? 'rare' : roll < 0.38 ? 'uncommon' : 'common';
    const options = POOL.filter((id) => CARDS[id].rarity === rarity && !guard.has(id));
    if (!options.length) continue;
    const id = rng.pick(options);
    guard.add(id); out.push(id);
  }
  return out;
}
export function cardPrice(id) {
  return { common: 45, uncommon: 75, rare: 150, starter: 30 }[CARDS[id].rarity];
}
