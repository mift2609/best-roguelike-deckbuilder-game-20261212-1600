// Branching greenhouse map: 8 floors from the potting shed (bottom) to the Conservator (top).
export const NODE_INFO = {
  battle: { icon: '⚔', label: 'Battle', color: '#e0655a' },
  elite: { icon: '💀', label: 'Elite — relic reward', color: '#b04a8a' },
  rest: { icon: '🔥', label: 'Rest — heal or upgrade', color: '#f2b544' },
  shop: { icon: '🪙', label: 'Shop', color: '#57c7d4' },
  event: { icon: '?', label: 'Mystery event', color: '#9a7bff' },
  treasure: { icon: '🎁', label: 'Treasure', color: '#ffd76a' },
  boss: { icon: '♛', label: 'The Blighted Conservator', color: '#ff4757' },
};
// Row templates (row 0 = first floor). Types are shuffled within a row by the run RNG.
const ROW_TYPES = [
  ['battle', 'battle', 'battle'],
  ['battle', 'event', 'battle', 'shop'],
  ['battle', 'rest', 'elite', 'battle'],
  ['event', 'battle', 'shop', 'battle'],
  ['elite', 'battle', 'treasure', 'event'],
  ['battle', 'elite', 'battle', 'shop'],
  ['rest', 'rest', 'event'],
  ['boss'],
];
export function generateMap(rng) {
  const rows = ROW_TYPES.map((types, r) => {
    const shuffled = rng.shuffle(types);
    return shuffled.map((type, i) => ({
      id: `${r}-${i}`, row: r, col: i, type,
      x: shuffled.length === 1 ? 50 : 14 + (72 * i) / (shuffled.length - 1) + rng.int(-3, 3),
      y: 92 - r * 12.4,
      next: [], visited: false,
    }));
  });
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const above = rows[r + 1].slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(above[0].id);
      if (above[1] && rng.chance(0.55)) node.next.push(above[1].id);
    }
    // Guarantee every node above is reachable from somewhere below.
    for (const up of rows[r + 1]) {
      if (!rows[r].some((n) => n.next.includes(up.id))) {
        const nearest = rows[r].slice().sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return { rows, byId: Object.fromEntries(rows.flat().map((n) => [n.id, n])) };
}
export const EVENTS = [
  {
    id: 'fountain', title: 'The Singing Fountain',
    text: 'A cracked marble fountain hums a tune your grandmother knew. The water glows faintly green — the good green, you think.',
    choices: [
      { label: 'Drink deeply', desc: 'Heal 18 HP', apply: (g) => { g.hp = Math.min(g.maxHp, g.hp + 18); return 'Sweet and cold. Your aches melt away. (+18 HP)'; } },
      { label: 'Bottle it for later', desc: 'Gain a Dew Vial relic (if not owned), else 60 gold', apply: (g, giveRelic) => giveRelic('dewvial') || (g.gold += 60, 'You already carry one — a collector pays 60 gold for the bottle.') },
      { label: 'Walk away', desc: 'Nothing happens', apply: () => 'The tune follows you up the stairs, then fades.' },
    ],
  },
  {
    id: 'gardener', title: 'The Clockwork Gardener',
    text: 'A brass gardener, long wound down, holds pruning shears and a price tag: “ONE MEMORY, OR FIFTY COINS.”',
    choices: [
      { label: 'Pay 50 gold', desc: 'Upgrade a random card', cost: 50, apply: (g) => {
          const up = g.deck.filter((c) => !c.upgraded);
          if (up.length) { const c = up[Math.floor(g.rng.next() * up.length)]; c.upgraded = true; return 'Gears whir. One of your cards comes back sharper than before.'; }
          return 'Every card already gleams. The gardener bows and returns your coins.'; } },
      { label: 'Wind its key instead', desc: 'Lose 6 HP, gain 90 gold', apply: (g) => { g.hp -= 6; g.gold += 90; return 'It wakes with a shriek, clips your sleeve (and skin), then showers you with coins. (-6 HP, +90 gold)'; } },
      { label: 'Leave it sleeping', desc: 'Nothing happens', apply: () => 'Some doors are better left wound down.' },
    ],
  },
  {
    id: 'seedvault', title: 'The Seed Vault',
    text: 'Behind glass: seeds from every floor of the greenhouse, labelled in a careful hand. One drawer is ajar.',
    choices: [
      { label: 'Take the rare seed', desc: 'Add a random Rare card to your deck', apply: (g, _r, addCard) => { addCard('rare'); return 'It sprouts the moment it touches your satchel — a rare bloom joins your deck.'; } },
      { label: 'Sell the drawer contents', desc: 'Gain 110 gold', apply: (g) => { g.gold += 110; return 'The shopkeeper upstairs will pay handsomely. (+110 gold)'; } },
      { label: 'Plant them all here', desc: '+8 Max HP', apply: (g) => { g.maxHp += 8; g.hp += 8; return 'Green shoots race up the wall. You feel rooted, stronger. (+8 Max HP)'; } },
    ],
  },
  {
    id: 'mothshrine', title: 'Shrine of the Pale Moth',
    text: 'Candles burn blue around a stone moth. An offering bowl waits, and so does a whisper: “GIVE, AND BE LIGHTER.”',
    choices: [
      { label: 'Offer 40 gold', desc: 'Remove a random card from your deck', cost: 40, apply: (g) => {
          if (g.deck.length > 5) { g.deck.splice(Math.floor(g.rng.next() * g.deck.length), 1); return 'A card turns to pale ash. Your satchel feels lighter.'; }
          return 'The moth refuses — your deck is already lean.'; } },
      { label: 'Offer blood', desc: 'Lose 8 HP, gain 2 Strength next combat... permanently gain a Grafting card', apply: (g, _r, addCard) => { g.hp -= 8; addCard('graft'); return 'The candles flare. (-8 HP, Grafting added to deck)'; } },
      { label: 'Bow and leave', desc: 'Heal 8 HP', apply: (g) => { g.hp = Math.min(g.maxHp, g.hp + 8); return 'A calm settles over you. (+8 HP)'; } },
    ],
  },
];
