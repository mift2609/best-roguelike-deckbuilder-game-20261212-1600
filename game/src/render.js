// All screen rendering for Verdant Ruin: title, map, combat, rewards, rest, shop,
// events and end screens. Pure HTML strings from game state; main.js wires events
// through data-act attributes.
import { CFG, RARITY, TYPE_ICON, STATUS_INFO, esc } from './config.js';
import { CARDS, cardDef, cardText, cardArt, isTargeted } from './cards.js';
import { enemyArt, playerArt, intentLabel } from './enemies.js';
import { RELICS } from './relics.js';
import { NODE_INFO } from './map.js';
import { isMuted } from './audio.js';

export function statusChips(status) {
  const chips = Object.entries(status || {})
    .filter(([, v]) => v > 0)
    .map(([k, v]) => {
      const [icon, tip] = STATUS_INFO[k] || ['•', k];
      return `<span class="chip" title="${esc(tip.replace('N', v))}">${icon} ${v}</span>`;
    }).join('');
  return chips ? `<div class="chips">${chips}</div>` : '';
}

export function cardHtml(card, opts = {}) {
  const def = cardDef(card);
  const rarity = RARITY[def.rarity];
  const playable = opts.playable !== false;
  return `<div class="card type-${def.type} ${opts.selected ? 'selected' : ''} ${playable ? '' : 'unplayable'} ${opts.small ? 'small' : ''}"
      style="--hue:${def.hue};--rarity:${rarity.color}" ${opts.attrs || ''} role="button" aria-label="${esc(def.name)}">
    <div class="card-cost ${def.xcost ? 'xcost' : ''}">${def.cost}</div>
    <div class="card-name">${esc(def.name)}</div>
    <div class="card-art">${cardArt(def)}<div class="card-type">${TYPE_ICON[def.type]} ${def.type}</div></div>
    <div class="card-text">${cardText(def)}</div>
    <div class="card-rarity" style="background:${rarity.color}"></div>
  </div>`;
}

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const tone = pct > 50 ? '#7ed957' : pct > 25 ? '#f2b544' : '#ff5a5a';
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%;background:${tone}"></div><span>${Math.max(0, hp)} / ${maxHp}</span></div>`;
}

export function hudHtml(G) {
  if (G.screen === 'title') return '';
  const relics = G.relics.map((id) => `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  return `<header class="hud">
    <div class="hud-left"><span class="hud-title">🌿 Verdant Ruin</span>
      <span class="hud-stat" title="Health">❤ ${Math.max(0, G.hp)}/${G.maxHp}</span>
      <span class="hud-stat gold" title="Gold">🪙 ${G.gold}</span>
      <span class="hud-stat" title="Floor">🏺 Floor ${Math.min(G.floor + 1, 8)}/8</span>
      <button class="hud-btn" data-act="deck" title="View your deck">🂠 Deck ${G.deck.length}</button>
    </div>
    <div class="hud-right"><span class="relics">${relics}</span>
      <span class="hud-seed">seed ${esc(G.seedLabel)}</span>
      <button class="hud-btn" data-act="mute" title="Toggle sound">${isMuted() ? '🔇' : '🔊'}</button>
      <button class="hud-btn" data-act="help" title="How to play">?</button>
    </div></header>`;
}

function fxHtml(G, target) {
  return G.fx.filter((f) => f.target === target)
    .map((f, i) => `<div class="fx fx-${f.cls}" style="animation-delay:${i * 0.12}s">${esc(f.text)}</div>`).join('');
}

function combatHtml(G) {
  const c = G.combat;
  const enemies = c.enemies.map((e, i) => {
    const intent = intentLabel(e.intent, e);
    const flash = Date.now() - e.flash < 350;
    return `<div class="enemy ${e.hp <= 0 ? 'dead' : ''} ${G.selected !== null && e.hp > 0 ? 'targetable' : ''}"
        data-act="enemy" data-i="${i}" style="--scale:${e.scale}">
      <div class="intent" title="${esc(intent.tip)}"><span class="intent-icon">${intent.icon}</span>${intent.text ? `<b>${intent.text}</b>` : ''}</div>
      <div class="enemy-art ${flash ? 'flash' : ''}">${enemyArt(e)}${fxHtml(G, e)}</div>
      <div class="enemy-name">${esc(e.name)}</div>
      ${hpBar(e.hp, e.maxHp)}
      <div class="badges">${e.block > 0 ? `<span class="block-badge">🛡 ${e.block}</span>` : ''}${statusChips(e.status)}</div>
    </div>`;
  }).join('');
  const mid = (c.hand.length - 1) / 2;
  const hand = c.hand.map((card, i) => {
    const def = cardDef(card);
    const playable = def.xcost ? c.energy > 0 : def.cost <= c.energy;
    return `<div class="hand-slot" style="transform:rotate(${(i - mid) * 3.5}deg) translateY(${Math.abs(i - mid) * 7}px);z-index:${G.selected === i ? 30 : i}">
      ${cardHtml(card, { playable, selected: G.selected === i, attrs: `data-act="card" data-i="${i}" title="Key ${i + 1}${isTargeted(def) ? ' — then click an enemy' : ''}"` })}
      <div class="key-hint">${i + 1}</div></div>`;
  }).join('');
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? 'full' : ''}"></span>`).join('');
  const selDef = G.selected !== null && c.hand[G.selected] ? cardDef(c.hand[G.selected]) : null;
  return `<main class="screen combat ${G.shake ? 'shake' + G.shake : ''}">
    ${G.banner ? `<div class="banner" key="${G.bannerSeq}">${esc(G.banner)}</div>` : ''}
    <section class="stage">
      <div class="player">
        <div class="enemy-art">${playerArt()}${fxHtml(G, 'player')}</div>
        <div class="enemy-name">You — the Botanist</div>
        ${hpBar(G.hp, G.maxHp)}
        <div class="badges">${c.playerBlock > 0 ? `<span class="block-badge">🛡 ${c.playerBlock}</span>` : ''}${statusChips(c.playerStatus)}</div>
      </div>
      <div class="enemies">${enemies}</div>
    </section>
    <div class="combat-log">${G.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    ${selDef ? `<div class="target-hint">Choose a target for <b>${esc(selDef.name)}</b> — or press Esc</div>` : ''}
    <section class="handbar">
      <div class="pile-wrap">
        <button class="pile" data-act="pile" data-pile="draw" title="View draw pile">🂠<b>${c.drawPile.length}</b><small>Draw</small></button>
        <div class="energy" title="Energy"><div class="orbs">${orbs}</div><b>${c.energy}/${c.maxEnergy}</b><small>Energy</small></div>
      </div>
      <div class="hand">${hand || '<div class="empty-hand">No cards in hand</div>'}</div>
      <div class="pile-wrap right">
        <button class="end-turn" data-act="endturn" ${c.over || G.busy ? 'disabled' : ''}>End Turn ⏎</button>
        <div class="piles-row">
          <button class="pile" data-act="pile" data-pile="discard" title="View discard pile">♻<b>${c.discard.length}</b><small>Discard</small></button>
          <button class="pile" data-act="pile" data-pile="exhaust" title="View exhausted cards">🔥<b>${c.exhaustPile.length}</b><small>Exhaust</small></button>
        </div>
      </div>
    </section>
  </main>`;
}

function mapHtml(G) {
  const { rows, byId } = G.map;
  const reachable = G.currentNodeId ? byId[G.currentNodeId].next : rows[0].map((n) => n.id);
  const lines = rows.flat().flatMap((n) => n.next.map((id) => {
    const t = byId[id];
    const taken = n.visited && t.visited;
    const open = reachable.includes(id) && (G.currentNodeId === n.id || !G.currentNodeId);
    return `<line x1="${n.x}" y1="${n.y}" x2="${t.x}" y2="${t.y}" class="map-line ${taken ? 'taken' : ''} ${open ? 'open' : ''}"/>`;
  })).join('');
  const nodes = rows.flat().map((n) => {
    const info = NODE_INFO[n.type];
    const isReach = reachable.includes(n.id) && !n.visited;
    const isHere = G.currentNodeId === n.id;
    return `<button class="map-node ${n.type} ${n.visited ? 'visited' : ''} ${isReach ? 'reachable' : ''} ${isHere ? 'here' : ''}"
      style="left:${n.x}%;top:${n.y}%;--nc:${info.color}" ${isReach ? `data-act="node" data-id="${n.id}"` : 'disabled'}
      title="${esc(info.label)}${isHere ? ' (you are here)' : ''}"><span>${info.icon}</span></button>`;
  }).join('');
  const legend = Object.entries(NODE_INFO).map(([k, v]) =>
    `<span class="legend-item"><i style="background:${v.color}">${v.icon}</i>${esc(v.label.split(' — ')[0])}</span>`).join('');
  return `<main class="screen map-screen">
    <div class="map-head"><h2>The Clockwork Greenhouse</h2>
      <p>${G.currentNodeId ? 'Choose your next room — glowing paths are open.' : 'Eight floors to the Conservator. Choose your first room.'}</p></div>
    <div class="map-wrap">
      <svg class="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
      ${nodes}
      <div class="map-floor-labels">${rows.map((_, r) => `<span style="top:${92 - r * 12.4}%">F${r + 1}</span>`).join('')}</div>
    </div>
    <div class="map-legend">${legend}</div>
  </main>`;
}

function rewardHtml(G) {
  const r = G.reward;
  return `<main class="screen center-screen"><div class="panel wide">
    <h2>${r.kind === 'boss' ? 'The greenhouse breathes again!' : 'Victory!'}</h2>
    <p class="panel-sub">You gain <b class="gold">🪙 ${r.gold} gold</b>${r.relic ? ` and the relic <b>${RELICS[r.relic].icon} ${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : '.'}</p>
    <h3>Add a card to your deck</h3>
    <div class="choice-row">${r.cards.map((id, i) => cardHtml({ id, upgraded: false }, { attrs: `data-act="reward-card" data-i="${i}"` })).join('')}</div>
    <button class="btn ghost" data-act="reward-skip">Skip — keep the deck lean</button>
  </div></main>`;
}

function restHtml(G) {
  if (G.restMode === 'upgrade') {
    return `<main class="screen center-screen"><div class="panel wide">
      <h2>🔥 Prune &amp; Graft</h2><p class="panel-sub">Choose a card to upgrade permanently.</p>
      <div class="deck-grid">${G.deck.map((card, i) => card.upgraded
        ? `<div class="dim">${cardHtml(card, { small: true })}</div>`
        : cardHtml(card, { small: true, attrs: `data-act="upgrade" data-i="${i}"` })).join('')}</div>
      <button class="btn ghost" data-act="rest-back">Back</button></div></main>`;
  }
  const pct = G.relics.includes('moonmoss') ? 50 : 30;
  const heal = Math.floor(G.maxHp * pct / 100);
  return `<main class="screen center-screen"><div class="panel">
    <h2>🔥 A Quiet Alcove</h2>
    <p class="panel-sub">Rain ticks on the glass above. Your shears rest. Choose one:</p>
    <div class="big-choices">
      <button class="big-choice" data-act="rest-heal"><span>🛏</span><b>Rest</b><small>Heal ${heal} HP (${pct}%)<br>now ${Math.max(0, G.hp)}/${G.maxHp}</small></button>
      <button class="big-choice" data-act="rest-upgrade"><span>✂</span><b>Upgrade</b><small>Improve one card<br>permanently</small></button>
    </div></div></main>`;
}

function shopHtml(G) {
  const s = G.shop;
  return `<main class="screen center-screen"><div class="panel wide">
    <h2>🪙 The Potting-Shed Shop</h2>
    <p class="panel-sub">“Mind the blight, dear.” You have <b class="gold">🪙 ${G.gold}</b>.</p>
    <div class="choice-row">${s.cards.map((item, i) => item.sold
      ? '<div class="sold-slot">SOLD</div>'
      : `<div class="shop-item">${cardHtml({ id: item.id, upgraded: false }, { attrs: `data-act="buy-card" data-i="${i}"` })}
         <div class="price ${G.gold < item.price ? 'cant' : ''}">🪙 ${item.price}</div></div>`).join('')}
    </div>
    <div class="shop-services">
      ${s.relic ? `<button class="btn" data-act="buy-relic" ${G.gold < s.relicPrice ? 'disabled' : ''}>${RELICS[s.relic].icon} ${esc(RELICS[s.relic].name)} — ${esc(RELICS[s.relic].text)} · 🪙 ${s.relicPrice}</button>` : '<span class="dim-note">Relic sold.</span>'}
      <button class="btn" data-act="buy-remove" ${G.gold < CFG.removePrice || s.removed ? 'disabled' : ''}>🗑 Remove a card from your deck · 🪙 ${CFG.removePrice}${s.removed ? ' (done)' : ''}</button>
    </div>
    ${G.shopMode === 'remove' ? `<h3>Choose a card to remove</h3><div class="deck-grid">${G.deck.map((card, i) =>
      cardHtml(card, { small: true, attrs: `data-act="remove-card" data-i="${i}"` })).join('')}</div>` : ''}
    <button class="btn primary" data-act="leave">Leave the shop →</button>
  </div></main>`;
}

function eventHtml(G) {
  const ev = G.event;
  if (G.eventResult) {
    return `<main class="screen center-screen"><div class="panel">
      <h2>${esc(ev.title)}</h2><p class="event-text">${esc(G.eventResult)}</p>
      ${G.pendingCard ? `<div class="choice-row">${cardHtml(G.pendingCard, {})}</div>` : ''}
      <button class="btn primary" data-act="leave">Continue climbing →</button></div></main>`;
  }
  return `<main class="screen center-screen"><div class="panel">
    <h2>? ${esc(ev.title)}</h2><p class="event-text">${esc(ev.text)}</p>
    <div class="event-choices">${ev.choices.map((ch, i) =>
      `<button class="event-choice" data-act="event" data-i="${i}" ${ch.cost && G.gold < ch.cost ? 'disabled' : ''}>
        <b>${esc(ch.label)}</b><small>${esc(ch.desc)}${ch.cost ? ` · 🪙 ${ch.cost}` : ''}</small></button>`).join('')}
    </div></div></main>`;
}

function treasureHtml(G) {
  return `<main class="screen center-screen"><div class="panel">
    <h2>🎁 A Gardener's Cache</h2>
    <p class="event-text">Under a loose flagstone: <b class="gold">🪙 ${G.treasureGold} gold</b>${G.treasureRelic ? ` and <b>${RELICS[G.treasureRelic].icon} ${esc(RELICS[G.treasureRelic].name)}</b> — ${esc(RELICS[G.treasureRelic].text)}` : ''}.</p>
    <button class="btn primary" data-act="leave">Take it and climb →</button></div></main>`;
}

function titleHtml(G) {
  return `<main class="screen title-screen">
    <div class="title-art">${playerArt()}</div>
    <h1>Verdant <span>Ruin</span></h1>
    <p class="tagline">A roguelike deckbuilder in a blighted clockwork greenhouse.<br>
    Climb 8 floors, draft a deck of living cards, and prune the Conservator.</p>
    <div class="title-actions">
      <button class="btn primary huge" data-act="play">▶ &nbsp;Start the climb</button>
      <button class="btn huge" data-act="help">How to play</button>
    </div>
    <label class="seed-box">Run seed <input id="seed-input" value="${esc(G.seedLabel)}" maxlength="24" spellcheck="false">
      <small>same seed = same greenhouse</small></label>
    <div class="title-cards">${['thornlash', 'worldtree', 'stormpetals'].map((id) => cardHtml({ id, upgraded: false }, { small: true })).join('')}</div>
  </main>`;
}

function endHtml(G) {
  const win = G.screen === 'victory';
  const mins = Math.floor(G.stats.seconds / 60), secs = G.stats.seconds % 60;
  const score = G.stats.kills * 100 + G.gold + G.deck.length * 10 + (win ? 1000 + G.hp * 10 : G.floor * 80);
  return `<main class="screen center-screen"><div class="panel end-panel">
    <div class="end-icon">${win ? '🌳' : '🥀'}</div>
    <h2>${win ? 'The Greenhouse Blooms Again' : 'Composted…'}</h2>
    <p class="panel-sub">${win
      ? 'The Conservator crumbles into kind soil. Sunlight pours through clean glass for the first time in a century.'
      : `The blight takes another botanist on floor ${G.floor + 1}. The greenhouse keeps your shears.`}</p>
    <div class="stats-grid">
      <div><b>${G.floor + 1}/8</b><small>Floors climbed</small></div>
      <div><b>${G.stats.turns}</b><small>Turns taken</small></div>
      <div><b>${G.stats.cardsPlayed}</b><small>Cards played</small></div>
      <div><b>${G.stats.kills}</b><small>Creatures pruned</small></div>
      <div><b>${G.deck.length}</b><small>Final deck size</small></div>
      <div><b>${mins}:${String(secs).padStart(2, '0')}</b><small>Run time</small></div>
      <div><b>🪙 ${G.gold}</b><small>Gold held</small></div>
      <div><b>${score}</b><small>Score</small></div>
    </div>
    <p class="panel-sub">Seed <b>${esc(G.seedLabel)}</b></p>
    <button class="btn primary huge" data-act="play">↻ &nbsp;New run</button>
  </div></main>`;
}

function overlayHtml(G) {
  let body = '';
  if (G.help) {
    body = `<h2>How to play</h2>
      <p>Climb the greenhouse map floor by floor. Each room is a battle, elite, rest site, shop, event or treasure — the boss waits on floor 8.</p>
      <ul>
        <li><b>Combat:</b> you have <b>3 Energy</b> per turn and draw 5 cards. Click a card to play it; attacks ask you to click an enemy. Keys <b>1–7</b> select, <b>Enter</b> ends the turn, <b>Esc</b> cancels.</li>
        <li><b>Intents:</b> the bubble above each enemy shows its next move — ⚔ attack, 🛡 defend, ⬆ buff, 🌀 debuff, ☣ blight, ✚ summon. Plan around them!</li>
        <li><b>Block</b> absorbs damage and fades each turn. <b>Blight</b> ticks every turn, <b>Weak</b> softens attacks, <b>Vulnerable</b> amplifies them, <b>Strength</b> boosts every hit — multi-hit cards love it.</li>
        <li>Win battles to draft 1 of 3 cards (or skip). Elites drop <b>relics</b>. Rest to heal or upgrade a card. Spend gold in shops; removing weak starter cards is powerful.</li>
        <li>Death is permanent — but every seed grows a different greenhouse.</li>
      </ul><button class="btn primary" data-act="close-overlay">Back</button>`;
  } else if (G.pileView) {
    const piles = { draw: ['Draw pile', G.combat.drawPile], discard: ['Discard pile', G.combat.discard], exhaust: ['Exhausted', G.combat.exhaustPile] };
    const [title, cards] = piles[G.pileView];
    body = `<h2>${title} (${cards.length})</h2>
      <div class="deck-grid">${cards.map((card) => cardHtml(card, { small: true })).join('') || '<p class="dim-note">Empty.</p>'}</div>
      <button class="btn primary" data-act="close-overlay">Back</button>`;
  } else if (G.deckView) {
    body = `<h2>Your deck (${G.deck.length})</h2>
      <div class="deck-grid">${G.deck.map((card) => cardHtml(card, { small: true })).join('')}</div>
      <button class="btn primary" data-act="close-overlay">Back</button>`;
  }
  return body ? `<div class="overlay" data-act="overlay-bg"><div class="panel overlay-panel">${body}</div></div>` : '';
}

export function render(G, root) {
  const screens = {
    title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
    rest: restHtml, shop: shopHtml, event: eventHtml, treasure: treasureHtml,
    victory: endHtml, defeat: endHtml,
  };
  root.innerHTML = `<div class="bg"><div class="bg-glass"></div><div class="bg-plants"></div><div class="spores">${'<i></i>'.repeat(26)}</div></div>
    ${hudHtml(G)}${(screens[G.screen] || titleHtml)(G)}${overlayHtml(G)}`;
}
export { CARDS };
