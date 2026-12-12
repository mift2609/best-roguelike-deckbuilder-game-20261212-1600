// Combat rules for Verdant Ruin. Pure state transitions on the game object G;
// rendering and animation live in render.js / main.js. Every effect also records
// floating-text FX and a log line so the UI can show exactly what happened.
import { CFG } from './config.js';
import { cardDef, isTargeted, makeCard } from './cards.js';
import { spawnEnemy } from './enemies.js';

export function fx(G, target, text, cls = 'dmg') {
  G.fx.push({ id: ++G.fxSeq, target, text, cls });
}
export function log(G, text) {
  G.log.unshift(text);
  G.log = G.log.slice(0, 4);
}
const st = (o, k) => o.status[k] || 0;
function addStatus(G, who, key, amount, target) {
  if (!amount) return;
  who.status[key] = st(who, key) + amount;
  const names = { strength: 'Strength', weak: 'Weak', vulnerable: 'Vulnerable', poison: 'Blight', thorns: 'Thorns', regen: 'Regrowth', ritual: 'Photosynthesis', bark: 'Barkheart' };
  fx(G, target, `+${amount} ${names[key] || key}`, key === 'poison' ? 'poison' : 'buff');
}

export function startCombat(G, enemyIds, kind) {
  const floorScale = Math.max(0, (G.floor - 2) * 2);
  G.combat = {
    kind, turn: 0, energy: 0, maxEnergy: CFG.energyPerTurn,
    enemies: enemyIds.map((id) => spawnEnemy(id, G.rng, kind === 'boss' ? 0 : floorScale)),
    drawPile: G.rng.shuffle(G.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaustPile: [],
    playerBlock: 0, playerStatus: {}, firstAttackUsed: false, over: false,
  };
  if (G.relics.includes('brasskey')) G.combat.playerBlock += 6;
  if (G.relics.includes('thornring')) G.combat.playerStatus.thorns = 2;
  for (const e of G.combat.enemies) rollIntent(G, e);
  log(G, kind === 'boss' ? 'The Conservator turns its crowned head toward you…' :
    kind === 'elite' ? 'An elite guardian bars the way!' : 'Blighted creatures stir among the pots!');
  startPlayerTurn(G, true);
}

function rollIntent(G, e) {
  e.intent = e.pattern[e.moveIndex % e.pattern.length];
  e.moveIndex++;
}

export function drawCards(G, n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = G.rng.shuffle(c.discard);
      c.discard = [];
      log(G, 'Discard pile shuffled into draw pile.');
    }
    if (c.hand.length >= 10) { c.discard.push(c.drawPile.pop()); continue; }
    c.hand.push(c.drawPile.pop());
  }
}

export function startPlayerTurn(G, first = false) {
  const c = G.combat;
  c.turn++;
  G.stats.turns++;
  // Blight ticks on enemies at the start of your turn.
  for (const e of c.enemies) {
    if (e.hp > 0 && st(e, 'poison') > 0) {
      const dmg = st(e, 'poison');
      e.status.poison = dmg - 1;
      damageEnemy(G, e, dmg, true);
      log(G, `Blight withers ${e.name} for ${dmg}.`);
    }
  }
  if (checkEnd(G)) return;
  c.playerBlock = first ? c.playerBlock : 0;
  const ps = c.playerStatus;
  if (st({ status: ps }, 'bark')) { c.playerBlock += ps.bark; fx(G, 'player', `+${ps.bark} Block`, 'block'); }
  if (ps.regen) healPlayer(G, ps.regen);
  if (ps.poison > 0) { const d = ps.poison; ps.poison = d - 1; hurtPlayer(G, d, true); log(G, `Blight burns you for ${d}.`); }
  if (G.hp <= 0) { checkEnd(G); return; }
  c.maxEnergy = CFG.energyPerTurn + (ps.ritual || 0);
  c.energy = c.maxEnergy + (first && G.relics.includes('mothwing') ? 1 : 0);
  let draw = CFG.handSize + (first && G.relics.includes('seedpouch') ? 1 : 0);
  if (G.relics.includes('clockheart') && c.turn % 3 === 0) draw += 2;
  drawCards(G, draw);
  G.banner = first ? 'Your turn' : `Turn ${c.turn}`;
}

export function healPlayer(G, amount) {
  const before = G.hp;
  G.hp = Math.min(G.maxHp, G.hp + amount);
  if (G.hp > before) fx(G, 'player', `+${G.hp - before} HP`, 'heal');
}
export function hurtPlayer(G, amount, ignoreBlock = false) {
  const c = G.combat;
  let dmg = amount;
  if (!ignoreBlock && c) {
    const blocked = Math.min(c.playerBlock, dmg);
    c.playerBlock -= blocked;
    dmg -= blocked;
    if (blocked) fx(G, 'player', `Blocked ${blocked}`, 'block');
  }
  if (dmg > 0) {
    G.hp -= dmg;
    fx(G, 'player', `-${dmg}`, 'hurt');
    G.shake = dmg >= 12 ? 2 : 1;
  }
  return dmg;
}
export function damageEnemy(G, e, amount, ignoreBlock = false) {
  let dmg = amount;
  if (!ignoreBlock) {
    const blocked = Math.min(e.block, dmg);
    e.block -= blocked;
    dmg -= blocked;
    if (blocked) fx(G, e, `Blocked ${blocked}`, 'block');
  }
  if (dmg > 0) {
    e.hp -= dmg;
    e.flash = Date.now();
    fx(G, e, `-${dmg}`, dmg >= 14 ? 'bigdmg' : 'dmg');
  }
  if (e.hp <= 0 && !e.dead) {
    e.dead = true;
    e.hp = 0;
    fx(G, e, '✿', 'heal');
    log(G, `${e.name} dissolves into petals.`);
  }
  return dmg;
}

export function canPlay(G, card) {
  const def = cardDef(card);
  if (def.xcost) return G.combat.energy > 0;
  return def.cost <= G.combat.energy;
}

// Plays hand[index] at targetEnemy (object or null). Returns true if played.
export function playCard(G, index, targetEnemy) {
  const c = G.combat;
  const card = c.hand[index];
  if (!card || c.over) return false;
  const def = cardDef(card);
  if (!canPlay(G, card)) return false;
  if (isTargeted(def) && (!targetEnemy || targetEnemy.hp <= 0)) return false;
  const spent = def.xcost ? c.energy : def.cost;
  c.energy -= spent;
  c.hand.splice(index, 1);
  G.stats.cardsPlayed++;
  const targets = def.aoe ? c.enemies.filter((e) => e.hp > 0) : targetEnemy ? [targetEnemy] : [];
  log(G, `You play ${def.name}.`);
  if (def.dmg) {
    const hits = def.hits || 1;
    for (const t of targets) {
      for (let h = 0; h < hits; h++) {
        if (t.hp <= 0) break;
        let dmg = def.dmg * (def.xcost ? spent : 1) + (c.playerStatus.strength || 0);
        if (def.bonusVuln && st(t, 'vulnerable') > 0) dmg += def.bonusVuln;
        if (!c.firstAttackUsed && G.relics.includes('sunlens')) { dmg += 4; }
        if (st(t, 'vulnerable') > 0) dmg = Math.floor(dmg * 1.5);
        if (c.playerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
        damageEnemy(G, t, dmg);
        if (t.status.thorns > 0) hurtPlayer(G, t.status.thorns);
      }
    }
    c.firstAttackUsed = true;
  }
  for (const t of targets) {
    if (t.hp <= 0) continue;
    if (def.poison) addStatus(G, t, 'poison', def.poison, t);
    if (def.weak) addStatus(G, t, 'weak', def.weak, t);
    if (def.vuln) addStatus(G, t, 'vulnerable', def.vuln, t);
  }
  if (def.block) { c.playerBlock += def.block; fx(G, 'player', `+${def.block} Block`, 'block'); }
  if (def.strength) addStatus(G, { status: c.playerStatus }, 'strength', def.strength, 'player');
  if (def.thorns) addStatus(G, { status: c.playerStatus }, 'thorns', def.thorns, 'player');
  if (def.heal) healPlayer(G, def.heal);
  if (def.energy) { c.energy += def.energy; fx(G, 'player', `+${def.energy} Energy`, 'buff'); }
  if (def.power) for (const [k, v] of Object.entries(def.power)) addStatus(G, { status: c.playerStatus }, k, v, 'player');
  if (def.draw) drawCards(G, def.draw);
  (def.exhaust || def.type === 'power' ? c.exhaustPile : c.discard).push(card);
  checkEnd(G);
  return true;
}

// One enemy acts. Returns a short description for the log.
export function enemyAct(G, e) {
  const c = G.combat;
  if (e.hp <= 0 || c.over) return;
  e.block = 0;
  const intent = e.intent;
  if (!intent) return;
  switch (intent.k) {
    case 'attack': {
      const hits = intent.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = intent.dmg + (e.status.strength || 0);
        if (e.status.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (c.playerStatus.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
        hurtPlayer(G, dmg);
        if (c.playerStatus.thorns > 0) damageEnemy(G, e, c.playerStatus.thorns, true);
        if (G.hp <= 0) break;
      }
      log(G, `${e.name} attacks${hits > 1 ? ` ${hits} times` : ''}!`);
      break;
    }
    case 'defend': e.block += intent.block; fx(G, e, `+${intent.block} Block`, 'block'); log(G, `${e.name} hardens its bark.`); break;
    case 'buff': addStatus(G, e, 'strength', intent.strength, e); log(G, `${e.name} grows stronger.`); break;
    case 'debuff':
      if (intent.weak) addStatus(G, { status: c.playerStatus }, 'weak', intent.weak, 'player');
      if (intent.vuln) addStatus(G, { status: c.playerStatus }, 'vulnerable', intent.vuln, 'player');
      log(G, `${e.name} clouds your senses.`); break;
    case 'poison': addStatus(G, { status: c.playerStatus }, 'poison', intent.amount, 'player'); log(G, `${e.name} seeds blight in your lungs.`); break;
    case 'summon':
      if (c.enemies.filter((x) => x.hp > 0).length < 3) {
        const minion = spawnEnemy(intent.summon, G.rng, 0);
        rollIntent(G, minion);
        c.enemies.push(minion);
        fx(G, minion, 'Summoned!', 'buff');
        log(G, `${e.name} calls a minion from the pots!`);
      } else log(G, `${e.name} calls out — but nothing answers.`);
      break;
  }
  // Weak/Vulnerable tick down after the owner's turn.
  for (const k of ['weak', 'vulnerable']) if (e.status[k] > 0) e.status[k]--;
  rollIntent(G, e);
  checkEnd(G);
}

export function endPlayerTurn(G) {
  const c = G.combat;
  const kept = [];
  for (const card of c.hand) {
    if (cardDef(card).retain) kept.push(card);
    else c.discard.push(card);
  }
  c.hand = kept;
  for (const k of ['weak', 'vulnerable']) if (c.playerStatus[k] > 0) c.playerStatus[k]--;
  G.banner = 'Enemy turn';
}

// Returns 'win' | 'lose' | null and marks combat over.
export function checkEnd(G) {
  const c = G.combat;
  if (!c || c.over) return c && c.result;
  if (G.hp <= 0) { c.over = true; c.result = 'lose'; return 'lose'; }
  if (c.enemies.every((e) => e.hp <= 0)) { c.over = true; c.result = 'win'; return 'win'; }
  return null;
}
export { makeCard };
