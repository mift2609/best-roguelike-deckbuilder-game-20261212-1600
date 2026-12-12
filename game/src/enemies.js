// Enemies of the blighted clockwork greenhouse, with readable intent patterns.
// Intent kinds: attack {dmg,hits}, defend {block}, buff {strength}, debuff {weak/vuln on player},
// summon {kind}, poison {amount on player}.
export const ENEMIES = {
  sproutling: { name: 'Blight Sprout', hp: 28, kind: 'sprout', hue: 110, scale: 0.82,
    pattern: [{ k: 'attack', dmg: 6 }, { k: 'attack', dmg: 4, hits: 2 }, { k: 'buff', strength: 2 }] },
  moth: { name: 'Rust Moth', hp: 24, kind: 'moth', hue: 32, scale: 0.8,
    pattern: [{ k: 'debuff', weak: 1 }, { k: 'attack', dmg: 7 }, { k: 'attack', dmg: 5, hits: 2 }] },
  beetle: { name: 'Gear Beetle', hp: 42, kind: 'beetle', hue: 200, scale: 0.95,
    pattern: [{ k: 'defend', block: 10 }, { k: 'attack', dmg: 9 }, { k: 'attack', dmg: 12 }] },
  thornimp: { name: 'Thorn Imp', hp: 30, kind: 'imp', hue: 330, scale: 0.85,
    pattern: [{ k: 'attack', dmg: 3, hits: 3 }, { k: 'poison', amount: 2 }, { k: 'attack', dmg: 8 }] },
  snail: { name: 'Glass Snail', hp: 48, kind: 'snail', hue: 176, scale: 1.0,
    pattern: [{ k: 'defend', block: 14 }, { k: 'attack', dmg: 11 }, { k: 'debuff', vuln: 2 }] },
  brute: { name: 'Fungus Brute', hp: 58, kind: 'brute', hue: 270, scale: 1.12,
    pattern: [{ k: 'attack', dmg: 13 }, { k: 'buff', strength: 3 }, { k: 'attack', dmg: 7, hits: 2 }] },
  warden: { name: 'Warden of Rust', hp: 86, kind: 'warden', hue: 18, scale: 1.25, elite: true,
    pattern: [{ k: 'attack', dmg: 11 }, { k: 'defend', block: 16 }, { k: 'attack', dmg: 6, hits: 3 }, { k: 'buff', strength: 2 }] },
  matriarch: { name: 'Thorn Matriarch', hp: 78, kind: 'matriarch', hue: 318, scale: 1.22, elite: true,
    pattern: [{ k: 'poison', amount: 3 }, { k: 'attack', dmg: 10 }, { k: 'summon', summon: 'sproutling' }, { k: 'attack', dmg: 5, hits: 3 }] },
  conservator: { name: 'The Blighted Conservator', hp: 150, kind: 'boss', hue: 140, scale: 1.55, boss: true,
    pattern: [{ k: 'attack', dmg: 14 }, { k: 'debuff', weak: 1, vuln: 1 }, { k: 'attack', dmg: 7, hits: 3 },
              { k: 'defend', block: 20 }, { k: 'summon', summon: 'moth' }, { k: 'attack', dmg: 20 }] },
};
export const NORMAL_POOLS = [
  ['sproutling'], ['moth', 'sproutling'], ['beetle'], ['thornimp', 'moth'],
  ['snail'], ['brute'], ['sproutling', 'sproutling', 'moth'], ['beetle', 'thornimp'],
  ['brute', 'moth'], ['snail', 'thornimp'],
];
export function spawnEnemy(id, rng, floorScale = 0) {
  const def = ENEMIES[id];
  const hp = def.hp + rng.int(-3, 4) + floorScale;
  return {
    id, name: def.name, kind: def.kind, hue: def.hue, scale: def.scale,
    hp, maxHp: hp, block: 0, status: {}, pattern: def.pattern,
    moveIndex: rng.int(0, def.pattern.length - 1), intent: null, flash: 0, dead: false,
  };
}
export function intentLabel(intent, enemy) {
  if (!intent) return { icon: '?', text: '', tip: 'Unknown intent' };
  const str = enemy.status.strength || 0;
  switch (intent.k) {
    case 'attack': {
      const d = intent.dmg + str;
      return { icon: '⚔', text: intent.hits > 1 ? `${d}×${intent.hits}` : `${d}`,
        tip: `Will attack for ${d}${intent.hits > 1 ? ` damage ${intent.hits} times` : ' damage'}` };
    }
    case 'defend': return { icon: '🛡', text: `${intent.block}`, tip: `Will gain ${intent.block} Block` };
    case 'buff': return { icon: '⬆', text: `+${intent.strength}`, tip: `Will gain ${intent.strength} Strength` };
    case 'debuff': return { icon: '🌀', text: '', tip: `Will apply ${intent.weak ? intent.weak + ' Weak ' : ''}${intent.vuln ? intent.vuln + ' Vulnerable' : ''} to you` };
    case 'poison': return { icon: '☣', text: `${intent.amount}`, tip: `Will apply ${intent.amount} Blight to you` };
    case 'summon': return { icon: '✚', text: '', tip: 'Will summon a minion' };
    default: return { icon: '?', text: '', tip: '' };
  }
}
// Original inline-SVG creature art: layered shapes, glowing eyes, clockwork details.
export function enemyArt(e) {
  const h = e.hue;
  const body = `hsl(${h},45%,34%)`, dark = `hsl(${h},50%,20%)`, lite = `hsl(${h},65%,58%)`, glow = '#ffd76a';
  const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${glow}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#201408"/>`;
  const gear = (x, y, r) => `<g class="gear" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#c9973f" stroke-width="4" stroke-dasharray="5 4"/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="#c9973f"/></g>`;
  let inner = '';
  switch (e.kind) {
    case 'sprout':
      inner = `<path d="M60 118 C56 88 58 70 60 54" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/>
        <path d="M60 56 C40 58 28 44 28 24 C48 26 60 38 60 56Z" fill="${lite}"/>
        <path d="M60 50 C78 54 92 42 94 20 C74 20 60 32 60 50Z" fill="${body}"/>
        <ellipse cx="60" cy="96" rx="26" ry="24" fill="${body}"/>${eye(50, 92)}${eye(70, 92)}
        <path d="M50 108 q10 6 20 0" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="42" cy="78" r="5" fill="#b04a8a"/><circle cx="80" cy="84" r="4" fill="#b04a8a"/>`;
      break;
    case 'moth':
      inner = `<ellipse cx="34" cy="62" rx="30" ry="18" fill="${lite}" transform="rotate(-28 34 62)"/>
        <ellipse cx="86" cy="62" rx="30" ry="18" fill="${lite}" transform="rotate(28 86 62)"/>
        <circle cx="30" cy="56" r="7" fill="${dark}"/><circle cx="90" cy="56" r="7" fill="${dark}"/>
        <ellipse cx="60" cy="78" rx="15" ry="30" fill="${body}"/>${eye(54, 56)}${eye(66, 56)}
        <path d="M54 44 C46 30 38 26 30 24 M66 44 C74 30 82 26 90 24" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>${gear(60, 84, 10)}`;
      break;
    case 'beetle':
      inner = `<ellipse cx="60" cy="82" rx="38" ry="32" fill="${body}"/>
        <path d="M60 50 V114 M28 70 q32 14 64 0" stroke="${dark}" stroke-width="4" fill="none"/>
        <circle cx="60" cy="46" r="16" fill="${dark}"/>${eye(53, 44)}${eye(67, 44)}
        <path d="M46 34 C38 20 28 16 18 16 M74 34 C82 20 92 16 102 16" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M26 96 l-16 12 M94 96 l16 12 M30 112 l-12 10 M90 112 l12 10" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>${gear(60, 82, 13)}`;
      break;
    case 'imp':
      inner = `<path d="M60 34 C34 44 30 84 44 112 L76 112 C90 84 86 44 60 34Z" fill="${body}"/>
        <path d="M38 44 L22 18 L48 32 M82 44 L98 18 L72 32" fill="${dark}"/>
        ${eye(48, 66, 5)}${eye(72, 66, 5)}
        <path d="M46 90 q14 10 28 0 l-5 8 l-6 -7 l-6 7 l-6 -7 Z" fill="#f4ead2"/>
        <path d="M34 84 l-18 10 M86 84 l18 10" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="60" cy="52" r="5" fill="#ff7ab0"/>`;
      break;
    case 'snail':
      inner = `<path d="M18 112 C30 92 58 88 84 96 C100 100 104 112 96 116 L26 116 C16 116 14 116 18 112Z" fill="${lite}"/>
        <circle cx="58" cy="66" r="38" fill="${body}"/>
        <path d="M58 66 m-26 0 a26 26 0 1 1 26 26 a18 18 0 1 0 -18 -18 a10 10 0 1 1 10 10" fill="none" stroke="${dark}" stroke-width="5"/>
        <path d="M88 92 C96 74 94 58 88 46 M102 96 C108 80 108 64 104 52" stroke="${lite}" stroke-width="6" fill="none" stroke-linecap="round"/>
        ${eye(88, 42)}${eye(104, 48)}`;
      break;
    case 'brute':
      inner = `<path d="M60 52 C26 52 14 30 22 16 C34 -2 86 -2 98 16 C106 30 94 52 60 52Z" fill="${body}"/>
        <circle cx="40" cy="26" r="7" fill="${lite}"/><circle cx="72" cy="18" r="9" fill="${lite}"/><circle cx="86" cy="36" r="5" fill="${lite}"/>
        <path d="M42 52 h36 l6 58 h-48 Z" fill="${dark}"/>${eye(50, 72, 5)}${eye(70, 72, 5)}
        <path d="M48 92 h24" stroke="#f4ead2" stroke-width="5" stroke-linecap="round"/>
        <path d="M38 66 l-20 26 M82 66 l20 26" stroke="${dark}" stroke-width="11" stroke-linecap="round"/>`;
      break;
    case 'warden':
      inner = `<path d="M34 116 V58 a26 26 0 0 1 52 0 V116 Z" fill="${body}"/>
        <path d="M34 78 h52 M34 96 h52" stroke="${dark}" stroke-width="5"/>
        <circle cx="60" cy="40" r="20" fill="${dark}"/>${eye(52, 40, 5)}${eye(68, 40, 5)}
        <path d="M44 24 l-8 -16 M76 24 l8 -16" stroke="#c9973f" stroke-width="6" stroke-linecap="round"/>
        <path d="M30 66 l-20 34 M90 66 l20 34" stroke="${dark}" stroke-width="12" stroke-linecap="round"/>${gear(60, 86, 15)}`;
      break;
    case 'matriarch':
      inner = `<path d="M60 118 C44 92 40 60 60 34 C80 60 76 92 60 118Z" fill="${body}"/>
        ${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="${60 + 30 * Math.cos(a * Math.PI / 180)}" cy="${40 + 24 * Math.sin(a * Math.PI / 180)}" rx="17" ry="11" fill="${lite}" transform="rotate(${a} ${60 + 30 * Math.cos(a * Math.PI / 180)} ${40 + 24 * Math.sin(a * Math.PI / 180)})"/>`).join('')}
        <circle cx="60" cy="42" r="17" fill="${dark}"/>${eye(53, 40, 4.5)}${eye(67, 40, 4.5)}
        <path d="M50 54 q10 7 20 0" stroke="#ffb3d1" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M44 86 l-24 8 M76 86 l24 8 M48 104 l-18 14 M72 104 l18 14" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>`;
      break;
    default: // boss: the Conservator — crowned clockwork tree-keeper
      inner = `<path d="M60 124 L38 124 C42 96 46 74 52 58 L68 58 C74 74 78 96 82 124 Z" fill="${dark}"/>
        <path d="M52 66 C34 60 20 46 15 28 M68 66 C86 60 100 46 105 28" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/>
        <circle cx="14" cy="25" r="10" fill="${lite}"/><circle cx="106" cy="25" r="10" fill="${lite}"/>
        <path d="M36 40 L41 16 L52 31 L60 9 L68 31 L79 16 L84 40 Z" fill="#e0aa3e" stroke="#8a5f14" stroke-width="2"/>
        <circle cx="60" cy="33" r="4" fill="#b04a8a"/>
        <ellipse cx="60" cy="66" rx="25" ry="27" fill="${body}"/>${eye(50, 62, 5.5)}${eye(70, 62, 5.5)}
        <path d="M47 80 q13 9 26 0" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M40 84 l-26 20 M80 84 l26 20" stroke="${dark}" stroke-width="10" stroke-linecap="round"/>
        <circle cx="45" cy="104" r="6" fill="#b04a8a"/><circle cx="77" cy="112" r="5" fill="#b04a8a"/>${gear(60, 106, 12)}`;
  }
  return `<svg viewBox="0 0 120 128" class="enemy-svg" aria-hidden="true">${inner}</svg>`;
}
export function playerArt() {
  return `<svg viewBox="0 0 120 128" class="enemy-svg" aria-hidden="true">
    <path d="M60 122 L44 74 h32 Z" fill="#315c4d"/>
    <path d="M44 74 C40 52 48 40 60 40 C72 40 80 52 76 74 Z" fill="#e8b04b"/>
    <circle cx="60" cy="30" r="17" fill="#f0c8a0"/>
    <path d="M34 28 a26 12 0 0 1 52 0 Z" fill="#7a4a21"/><rect x="30" y="26" width="60" height="6" rx="3" fill="#5d3717"/>
    ${''}<circle cx="54" cy="30" r="2.6" fill="#241a10"/><circle cx="66" cy="30" r="2.6" fill="#241a10"/>
    <path d="M54 39 q6 4 12 0" stroke="#8a5a34" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M46 58 l-22 20 M74 58 l20 -14" stroke="#e8b04b" stroke-width="10" stroke-linecap="round"/>
    <path d="M94 44 l10 -16 M104 28 l-8 2 M104 28 l-2 8" stroke="#cfd8dc" stroke-width="5" stroke-linecap="round"/>
    <rect x="38" y="70" width="44" height="9" rx="4" fill="#5d3717"/>
    <circle cx="60" cy="74" r="5" fill="#57c7d4"/>
    <path d="M50 122 l4 -18 M70 122 l-4 -18" stroke="#263238" stroke-width="9" stroke-linecap="round"/>
  </svg>`;
}
