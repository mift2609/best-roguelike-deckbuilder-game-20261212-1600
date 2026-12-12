// Relics: passive treasures found from elites, shops and events.
export const RELICS = {
  dewvial:    { name: 'Dew Vial',       icon: '💧', text: 'Heal 2 HP after every battle.' },
  brasskey:   { name: 'Brass Key',      icon: '🗝', text: 'Start each combat with 6 Block.' },
  sunlens:    { name: 'Sun Lens',       icon: '🔆', text: 'Your first attack each combat deals +4 damage.' },
  seedpouch:  { name: 'Seed Pouch',     icon: '🌰', text: 'Draw 1 extra card on turn 1.' },
  ironroot:   { name: 'Ironroot Charm', icon: '🪵', text: '+12 Max HP. (Applied when gained.)' },
  mothwing:   { name: 'Mothwing Cloak', icon: '🦋', text: 'Gain 1 energy on turn 1 of each combat.' },
  gildedbee:  { name: 'Gilded Bee',     icon: '🐝', text: 'Earn 25% more gold from battles.' },
  thornring:  { name: 'Thorn Ring',     icon: '💍', text: 'Start each combat with 2 Thorns.' },
  moonmoss:   { name: 'Moonmoss',       icon: '🌙', text: 'Rest sites heal 50% instead of 30%.' },
  clockheart: { name: 'Clockheart',     icon: '⚙', text: 'Every 3rd turn, draw 2 extra cards.' },
};
export const RELIC_IDS = Object.keys(RELICS);
