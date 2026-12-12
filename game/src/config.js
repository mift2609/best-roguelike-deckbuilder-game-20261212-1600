// Shared tuning constants and small formatting helpers for Verdant Ruin.
export const CFG = {
  maxHp: 72,
  startGold: 99,
  energyPerTurn: 3,
  handSize: 5,
  mapRows: 8,
  restHealPct: 0.3,
  removePrice: 75,
};
export const RARITY = {
  starter: { label: 'Starter', color: '#9db8a4' },
  common: { label: 'Common', color: '#cfd8c3' },
  uncommon: { label: 'Uncommon', color: '#57c7d4' },
  rare: { label: 'Rare', color: '#f2b544' },
};
export const TYPE_ICON = { attack: '⚔', skill: '✦', power: '♛' };
export const STATUS_INFO = {
  strength: ['💪', 'Strength: attacks deal +N damage'],
  weak: ['🌀', 'Weak: deals 25% less attack damage'],
  vulnerable: ['◎', 'Vulnerable: takes 50% more attack damage'],
  poison: ['☣', 'Blight: loses N HP at turn start, then N-1'],
  thorns: ['🌵', 'Thorns: attackers take N damage'],
  regen: ['✿', 'Regrowth: heals N HP each turn'],
  ritual: ['☀', 'Photosynthesis: +N energy each turn'],
  bark: ['🛡', 'Barkheart: gains N Block each turn'],
};
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
