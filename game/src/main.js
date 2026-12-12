// Verdant Ruin — game state, screen flow and input wiring.
// Screens: title → map → (combat | rest | shop | event | treasure) → reward → map … → boss.
import { CFG } from './config.js';
import { makeRng, seedFromString } from './random.js';
import { CARDS, POOL, STARTER_DECK, makeCard, cardDef, isTargeted, rewardChoices, cardPrice } from './cards.js';
import { NORMAL_POOLS } from './enemies.js';
import { RELIC_IDS } from './relics.js';
import { generateMap, EVENTS } from './map.js';
import { startCombat, playCard, endPlayerTurn, enemyAct, startPlayerTurn, canPlay, checkEnd, log } from './combat.js';
import { render } from './render.js';
import { sfx, toggleMute } from './audio.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const defaultSeed = params.get('seed') || String(Math.floor(Math.random() * 90000) + 10000);

const G = {
  screen: 'title', seedLabel: defaultSeed, rng: makeRng(seedFromString(defaultSeed)),
  hp: CFG.maxHp, maxHp: CFG.maxHp, gold: CFG.startGold, floor: 0,
  deck: [], relics: [], map: null, currentNodeId: null, combat: null,
  selected: null, pileView: null, deckView: false, help: false, busy: false,
  reward: null, shop: null, shopMode: null, event: null, eventResult: null,
  pendingCard: null, restMode: null, treasureGold: 0, treasureRelic: null,
  fx: [], fxSeq: 0, log: [], banner: '', bannerSeq: 0, shake: 0,
  stats: { turns: 0, cardsPlayed: 0, kills: 0, seconds: 0, startedAt: 0 },
};
window.__game = G; // handy for automated play tests

function draw() { render(G, root); }
function banner(text) { G.banner = text; G.bannerSeq++; setTimeout(() => { if (G.banner === text) { G.banner = ''; draw(); } }, 1300); }
function clearFxSoon() {
  const ids = G.fx.map((f) => f.id);
  setTimeout(() => { G.fx = G.fx.filter((f) => !ids.includes(f.id)); G.shake = 0; draw(); }, 1250);
}

function newRun(seedLabel) {
  G.seedLabel = seedLabel || G.seedLabel;
  G.rng = makeRng(seedFromString(G.seedLabel));
  G.hp = G.maxHp = CFG.maxHp;
  G.gold = CFG.startGold;
  G.floor = 0;
  G.deck = STARTER_DECK.map((id) => makeCard(id));
  G.relics = [];
  G.map = generateMap(G.rng);
  G.currentNodeId = null;
  G.combat = null; G.selected = null; G.log = []; G.fx = [];
  G.stats = { turns: 0, cardsPlayed: 0, kills: 0, seconds: 0, startedAt: Date.now() };
  G.screen = 'map';
  sfx.power();
  draw();
}

function giveRelic(id) {
  if (!id || G.relics.includes(id)) return false;
  G.relics.push(id);
  if (id === 'ironroot') { G.maxHp += 12; G.hp += 12; }
  return true;
}
function randomRelic() {
  const left = RELIC_IDS.filter((id) => !G.relics.includes(id));
  return left.length ? G.rng.pick(left) : null;
}
function addCardByRarity(rarity) {
  const options = rarity === 'rare' ? POOL.filter((id) => CARDS[id].rarity === 'rare') : [rarity];
  const card = makeCard(G.rng.pick(options));
  G.deck.push(card);
  G.pendingCard = card;
  return card;
}

function enterNode(node) {
  node.visited = true;
  G.currentNodeId = node.id;
  G.floor = node.row;
  G.selected = null; G.log = []; G.fx = [];
  const go = (screen) => { G.screen = screen; draw(); };
  switch (node.type) {
    case 'battle': case 'elite': case 'boss': {
      const pool = node.type === 'boss' ? ['conservator']
        : node.type === 'elite' ? [G.rng.pick(['warden', 'matriarch'])]
        : NORMAL_POOLS[Math.min(NORMAL_POOLS.length - 1, node.row + G.rng.int(0, 3))];
      startCombat(G, pool, node.type);
      banner(node.type === 'boss' ? '♛ The Conservator' : node.type === 'elite' ? 'Elite!' : 'Battle!');
      sfx.turn();
      go('combat');
      break;
    }
    case 'rest': G.restMode = null; go('rest'); break;
    case 'shop': {
      const cards = rewardChoices(G.rng, 3).map((id) => ({ id, price: cardPrice(id) + G.rng.int(-5, 10), sold: false }));
      G.shop = { cards, relic: randomRelic(), relicPrice: 160, removed: false };
      G.shopMode = null;
      go('shop');
      break;
    }
    case 'event': G.event = G.rng.pick(EVENTS); G.eventResult = null; G.pendingCard = null; go('event'); break;
    case 'treasure': {
      G.treasureGold = G.rng.int(45, 85);
      G.gold += G.treasureGold;
      G.treasureRelic = G.rng.chance(0.6) ? randomRelic() : null;
      if (G.treasureRelic) giveRelic(G.treasureRelic);
      sfx.gold();
      go('treasure');
      break;
    }
  }
}

function combatWon() {
  const kind = G.combat.kind;
  G.stats.kills += G.combat.enemies.length;
  let gold = kind === 'boss' ? 0 : kind === 'elite' ? G.rng.int(55, 80) : G.rng.int(18, 38);
  if (G.relics.includes('gildedbee')) gold = Math.floor(gold * 1.25);
  G.gold += gold;
  if (G.relics.includes('dewvial')) G.hp = Math.min(G.maxHp, G.hp + 2);
  const relic = kind === 'elite' ? randomRelic() : null;
  if (relic) giveRelic(relic);
  G.reward = { kind, gold, relic, cards: rewardChoices(G.rng, 3) };
  G.combat = null;
  G.screen = 'reward';
  sfx.win(); if (gold) setTimeout(() => sfx.gold(), 350);
  draw();
}
function combatLost() {
  G.stats.seconds = Math.floor((Date.now() - G.stats.startedAt) / 1000);
  G.screen = 'defeat';
  sfx.lose();
  draw();
}
function afterCombatCheck() {
  const result = checkEnd(G);
  if (result === 'win') { setTimeout(combatWon, 750); return true; }
  if (result === 'lose') { setTimeout(combatLost, 750); return true; }
  return false;
}

function tryPlay(index, target) {
  const card = G.combat.hand[index];
  if (!card) return;
  const def = cardDef(card);
  if (!canPlay(G, card)) { log(G, `Not enough Energy for ${def.name}.`); sfx.click(); draw(); return; }
  if (isTargeted(def) && !target) {
    G.selected = G.selected === index ? null : index;
    sfx.click(); draw(); return;
  }
  G.selected = null;
  const before = G.combat.enemies.filter((e) => e.hp > 0).length;
  playCard(G, index, target);
  sfx.play();
  if (def.dmg) setTimeout(() => sfx.hit(), 90);
  if (def.block) setTimeout(() => sfx.block(), 90);
  if (def.heal) setTimeout(() => sfx.heal(), 90);
  if (def.type === 'power') setTimeout(() => sfx.power(), 90);
  if (G.combat.enemies.filter((e) => e.hp > 0).length < before) setTimeout(() => sfx.die(), 160);
  draw(); clearFxSoon();
  afterCombatCheck();
}

function endTurn() {
  if (G.screen !== 'combat' || G.busy || G.combat.over) return;
  G.busy = true; G.selected = null;
  endPlayerTurn(G);
  banner('Enemy turn');
  sfx.turn(); draw();
  const actors = G.combat.enemies.filter((e) => e.hp > 0);
  let i = 0;
  const step = () => {
    if (G.hp <= 0) { G.busy = false; afterCombatCheck(); return; }
    if (i >= actors.length) {
      G.busy = false;
      startPlayerTurn(G);
      banner(`Turn ${G.combat.turn}`);
      sfx.draw(); draw(); clearFxSoon();
      afterCombatCheck();
      return;
    }
    const e = actors[i++];
    if (e.hp > 0) {
      const wasHp = G.hp;
      enemyAct(G, e);
      if (G.hp < wasHp) sfx.hit(); else sfx.click();
      draw(); clearFxSoon();
    }
    setTimeout(step, 620);
  };
  setTimeout(step, 560);
}

const actions = {
  play() {
    const input = document.getElementById('seed-input');
    newRun(input && input.value.trim() ? input.value.trim() : G.seedLabel);
  },
  help() { G.help = true; draw(); },
  mute() { toggleMute(); draw(); },
  deck() { G.deckView = true; draw(); },
  pile(el) { G.pileView = el.dataset.pile; draw(); },
  'close-overlay'() { G.help = false; G.pileView = null; G.deckView = false; draw(); },
  'overlay-bg'(el, ev) { if (ev.target === el) actions['close-overlay'](); },
  node(el) { sfx.click(); enterNode(G.map.byId[el.dataset.id]); },
  card(el) { if (!G.busy) tryPlay(Number(el.dataset.i), null); },
  enemy(el) {
    if (G.busy || G.selected === null) return;
    tryPlay(G.selected, G.combat.enemies[Number(el.dataset.i)]);
  },
  endturn() { endTurn(); },
  'reward-card'(el) {
    const id = G.reward.cards[Number(el.dataset.i)];
    G.deck.push(makeCard(id));
    sfx.power();
    finishReward();
  },
  'reward-skip'() { finishReward(); },
  'rest-heal'() {
    const pct = G.relics.includes('moonmoss') ? 0.5 : CFG.restHealPct;
    G.hp = Math.min(G.maxHp, G.hp + Math.floor(G.maxHp * pct));
    sfx.heal(); leaveRoom();
  },
  'rest-upgrade'() { G.restMode = 'upgrade'; draw(); },
  'rest-back'() { G.restMode = null; draw(); },
  upgrade(el) {
    G.deck[Number(el.dataset.i)].upgraded = true;
    sfx.power(); leaveRoom();
  },
  'buy-card'(el) {
    const item = G.shop.cards[Number(el.dataset.i)];
    if (item.sold || G.gold < item.price) return;
    G.gold -= item.price; item.sold = true;
    G.deck.push(makeCard(item.id));
    sfx.gold(); draw();
  },
  'buy-relic'() {
    if (!G.shop.relic || G.gold < G.shop.relicPrice) return;
    G.gold -= G.shop.relicPrice;
    giveRelic(G.shop.relic);
    G.shop.relic = null;
    sfx.power(); draw();
  },
  'buy-remove'() { G.shopMode = 'remove'; draw(); },
  'remove-card'(el) {
    if (G.gold < CFG.removePrice) return;
    G.gold -= CFG.removePrice;
    G.deck.splice(Number(el.dataset.i), 1);
    G.shop.removed = true; G.shopMode = null;
    sfx.click(); draw();
  },
  event(el) {
    const choice = G.event.choices[Number(el.dataset.i)];
    if (choice.cost) { if (G.gold < choice.cost) return; G.gold -= choice.cost; }
    G.pendingCard = null;
    G.eventResult = choice.apply(G, giveRelic, addCardByRarity);
    if (G.hp <= 0) { combatLost(); return; }
    sfx.heal(); draw();
  },
  leave() { leaveRoom(); },
};
function finishReward() {
  const wasBoss = G.reward && G.reward.kind === 'boss';
  G.reward = null;
  if (wasBoss) {
    G.stats.seconds = Math.floor((Date.now() - G.stats.startedAt) / 1000);
    G.screen = 'victory';
    sfx.win(); draw();
  } else leaveRoom();
}
function leaveRoom() {
  G.screen = 'map';
  sfx.click(); draw();
}

root.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (fn) fn(el, ev);
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    if (G.help || G.pileView || G.deckView) actions['close-overlay']();
    else if (G.selected !== null) { G.selected = null; draw(); }
    return;
  }
  if (G.screen !== 'combat' || G.busy) return;
  if (/^[1-9]$/.test(ev.key)) {
    const i = Number(ev.key) - 1;
    if (G.combat.hand[i]) tryPlay(i, null);
  } else if (ev.key === 'Enter' || ev.key === ' ') {
    ev.preventDefault();
    endTurn();
  }
});

/* ---------- deterministic staged states for screenshots (?shot=…) ----------
   These build real runs through the same code paths, then pose them mid-action. */
function stageShot(kind) {
  newRun(params.get('seed') || '7');
  const visit = (row, col = 0) => {
    const node = G.map.rows[row][Math.min(col, G.map.rows[row].length - 1)];
    node.visited = true; G.currentNodeId = node.id; G.floor = row;
    return node;
  };
  if (kind === 'map') {
    visit(0, 1); visit(1, 1); visit(2, 0);
    const here = visit(3, 1);
    G.deck.push(makeCard('thornlash'), makeCard('sporeburst'), makeCard('graft', true), makeCard('seedbomb'));
    G.relics = ['dewvial', 'sunlens', 'seedpouch'];
    G.hp = 54; G.gold = 137;
    G.currentNodeId = here.id;
    G.screen = 'map';
  } else if (kind === 'reward') {
    visit(2, 2);
    G.deck.push(makeCard('thornlash'), makeCard('sapshield'));
    G.relics = ['brasskey', 'gildedbee'];
    G.hp = 47; G.gold = 186;
    G.reward = { kind: 'elite', gold: 72, relic: 'sunlens', cards: ['stormpetals', 'regrowth', 'blighttouch'] };
    giveRelic('sunlens');
    G.screen = 'reward';
  } else if (kind === 'boss') {
    visit(7, 0);
    G.deck.push(makeCard('thornlash', true), makeCard('graft'), makeCard('stormpetals'),
      makeCard('worldtree'), makeCard('sapshield'), makeCard('blighttouch'), makeCard('harvest'));
    G.relics = ['dewvial', 'brasskey', 'sunlens', 'thornring', 'clockheart'];
    G.hp = 58; G.gold = 214;
    startCombat(G, ['conservator', 'moth'], 'boss');
    const c = G.combat;
    c.turn = 4; G.stats.turns = 21;
    c.playerStatus = { strength: 2, thorns: 2, bark: 6, regen: 1 };
    c.playerBlock = 11; c.energy = 3;
    c.enemies[0].hp = 104; c.enemies[0].status = { poison: 5, vulnerable: 1 };
    c.enemies[0].intent = { k: 'attack', dmg: 7, hits: 3 };
    c.enemies[1].hp = 17; c.enemies[1].intent = { k: 'debuff', weak: 1 };
    c.hand = [makeCard('stormpetals'), makeCard('thornlash', true), makeCard('sapshield'),
      makeCard('blighttouch'), makeCard('harvest')];
    G.log = ['Blight withers The Blighted Conservator for 6.', 'You play Grafting.', 'Rust Moth clouds your senses.'];
    G.screen = 'combat';
  } else { // combat (cover shot)
    visit(3, 1);
    G.deck.push(makeCard('thornlash'), makeCard('sporeburst'), makeCard('graft'),
      makeCard('seedbomb'), makeCard('sapshield'), makeCard('vinewhip'));
    G.relics = ['dewvial', 'sunlens', 'seedpouch'];
    G.hp = 51; G.gold = 132;
    startCombat(G, ['brute', 'thornimp', 'moth'], 'battle');
    const c = G.combat;
    c.turn = 3; G.stats.turns = 9;
    c.playerStatus = { strength: 2, thorns: 3 };
    c.playerBlock = 8; c.energy = 3;
    c.enemies[0].hp = 39; c.enemies[0].status = { poison: 4, vulnerable: 1 };
    c.enemies[0].intent = { k: 'attack', dmg: 13 };
    c.enemies[1].hp = 22; c.enemies[1].block = 6; c.enemies[1].intent = { k: 'attack', dmg: 3, hits: 3 };
    c.enemies[2].hp = 24; c.enemies[2].intent = { k: 'debuff', weak: 1 };
    c.hand = [makeCard('thornlash'), makeCard('seedbomb'), makeCard('graft'),
      makeCard('sapshield'), makeCard('vinewhip')];
    c.discard = [makeCard('prune'), makeCard('canopy')];
    G.log = ['You play Spore Burst — Blight spreads.', 'Fungus Brute grows stronger.', 'Thorn Imp seeds blight in your lungs.'];
    G.screen = 'combat';
  }
  G.banner = '';
  draw();
}

if (params.get('shot')) stageShot(params.get('shot'));
else draw();
