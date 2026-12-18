// Original 16-card catalog across 4 suits and 24-card deck builder.

export const CARD_CATALOG = [
  // EMBER (Direct damage & aggression)
  {
    id: 'ash_flare',
    name: 'Ash Flare',
    suit: 'ember',
    cost: 1,
    power: '3 DMG',
    artType: 'spark',
    effects: { damage: 3, shield: 0, heal: 0, draw: 0, energy: 0 },
    text: 'Deal 3 damage.',
  },
  {
    id: 'cinder_bolt',
    name: 'Cinder Bolt',
    suit: 'ember',
    cost: 2,
    power: '5 DMG',
    artType: 'bolt',
    effects: { damage: 5, shield: 0, heal: 0, draw: 0, energy: 0 },
    text: 'Deal 5 damage.',
  },
  {
    id: 'forge_burst',
    name: 'Forge Burst',
    suit: 'ember',
    cost: 3,
    power: '6 DMG',
    artType: 'anvil',
    effects: { damage: 6, shield: 2, heal: 0, draw: 0, energy: 0 },
    text: 'Deal 6 dmg & +2 shd.',
  },
  {
    id: 'solar_pyre',
    name: 'Solar Pyre',
    suit: 'ember',
    cost: 4,
    power: '9 DMG',
    artType: 'sun',
    effects: { damage: 9, shield: 0, heal: 0, draw: 0, energy: 0 },
    text: 'Deal 9 fierce damage.',
  },

  // TIDE (Tempo, damage + draw)
  {
    id: 'rip_current',
    name: 'Rip Current',
    suit: 'tide',
    cost: 1,
    power: '2 DMG',
    artType: 'ripple',
    effects: { damage: 2, shield: 0, heal: 0, draw: 1, energy: 0 },
    text: 'Deal 2 dmg. Draw 1.',
  },
  {
    id: 'tide_surge',
    name: 'Tide Surge',
    suit: 'tide',
    cost: 2,
    power: '4 DMG',
    artType: 'crest',
    effects: { damage: 4, shield: 0, heal: 0, draw: 1, energy: 0 },
    text: 'Deal 4 dmg. Draw 1.',
  },
  {
    id: 'chart_reading',
    name: 'Chart Study',
    suit: 'tide',
    cost: 2,
    power: 'DRAW 2',
    artType: 'scroll',
    effects: { damage: 0, shield: 2, heal: 0, draw: 2, energy: 0 },
    text: 'Draw 2 & +2 shield.',
  },
  {
    id: 'abyssal_gale',
    name: 'Abyssal Gale',
    suit: 'tide',
    cost: 4,
    power: '7 DMG',
    artType: 'maelstrom',
    effects: { damage: 7, shield: 0, heal: 0, draw: 1, energy: 0 },
    text: 'Deal 7 dmg. Draw 1.',
  },

  // LEAF (Healing, drain, balanced sustain)
  {
    id: 'briar_sap',
    name: 'Briar Sap',
    suit: 'leaf',
    cost: 1,
    power: '+3 HP',
    artType: 'sprout',
    effects: { damage: 1, shield: 0, heal: 3, draw: 0, energy: 0 },
    text: 'Heal 3 & 1 dmg.',
  },
  {
    id: 'thorn_lash',
    name: 'Thorn Lash',
    suit: 'leaf',
    cost: 2,
    power: '4 DMG',
    artType: 'vine',
    effects: { damage: 4, shield: 0, heal: 2, draw: 0, energy: 0 },
    text: 'Deal 4 dmg & +2 HP.',
  },
  {
    id: 'canopy_mend',
    name: 'Canopy Mend',
    suit: 'leaf',
    cost: 2,
    power: '+5 HP',
    artType: 'canopy',
    effects: { damage: 0, shield: 2, heal: 5, draw: 0, energy: 0 },
    text: 'Heal 5 & +2 shd.',
  },
  {
    id: 'elder_bloom',
    name: 'Elder Bloom',
    suit: 'leaf',
    cost: 3,
    power: '+4 HP',
    artType: 'lotus',
    effects: { damage: 3, shield: 0, heal: 4, draw: 1, energy: 0 },
    text: 'Heal 4, 3 dmg, draw 1.',
  },

  // STONE (Shields, energy surge, heavy counter)
  {
    id: 'slate_shard',
    name: 'Slate Shard',
    suit: 'stone',
    cost: 1,
    power: '+4 SHD',
    artType: 'shard',
    effects: { damage: 1, shield: 4, heal: 0, draw: 0, energy: 0 },
    text: '+4 shield & 1 dmg.',
  },
  {
    id: 'basalt_ward',
    name: 'Basalt Ward',
    suit: 'stone',
    cost: 2,
    power: '+6 SHD',
    artType: 'pillar',
    effects: { damage: 0, shield: 6, heal: 0, draw: 0, energy: 0 },
    text: 'Gain 6 shield.',
  },
  {
    id: 'ley_prism',
    name: 'Ley Prism',
    suit: 'stone',
    cost: 1,
    power: '+2 NRG',
    artType: 'prism',
    effects: { damage: 0, shield: 2, heal: 0, draw: 0, energy: 2 },
    text: '+2 energy & +2 shd.',
  },
  {
    id: 'monolith_slam',
    name: 'Monolith',
    suit: 'stone',
    cost: 3,
    power: '5 DMG',
    artType: 'monolith',
    effects: { damage: 5, shield: 5, heal: 0, draw: 0, energy: 0 },
    text: 'Deal 5 dmg & +5 shd.',
  },
];

const DECK_RECIPE = [
  ['ash_flare', 2],
  ['cinder_bolt', 2],
  ['forge_burst', 1],
  ['solar_pyre', 1],
  ['rip_current', 2],
  ['tide_surge', 2],
  ['chart_reading', 1],
  ['abyssal_gale', 1],
  ['briar_sap', 2],
  ['thorn_lash', 2],
  ['canopy_mend', 1],
  ['elder_bloom', 1],
  ['slate_shard', 2],
  ['basalt_ward', 2],
  ['ley_prism', 1],
  ['monolith_slam', 1],
];

const CATALOG_MAP = new Map(CARD_CATALOG.map((card) => [card.id, card]));

export function getCardById(id) {
  const found = CATALOG_MAP.get(id);
  if (!found) throw new Error(`Unknown card id: ${id}`);
  return found;
}

export function buildDeck(rng) {
  const cards = [];
  for (const [id, copies] of DECK_RECIPE) {
    const template = getCardById(id);
    for (let i = 0; i < copies; i += 1) {
      cards.push({ ...template, uid: `${id}_${i}_${cards.length}` });
    }
  }
  return rng.shuffle(cards);
}
