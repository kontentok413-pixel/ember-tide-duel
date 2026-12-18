// Deterministic screenshot scene setup behind ?shot=battle|title|victory|defeat.

import { getCardById } from './cards.js';
import { createBattleState } from './battle.js';

function makeCard(id, suffix) {
  return { ...getCardById(id), uid: `shot_${id}_${suffix}` };
}

function seedStaticParticles(fx, coords) {
  fx.particles = coords.map(([x, y, size, color, life]) => ({
    x,
    y,
    vx: 0,
    vy: 0,
    size,
    color,
    life,
    maxLife: 1,
    gravity: 0,
  }));
}

export function stageShotScene(shotName, seed, fx) {
  const state = createBattleState(seed);

  if (shotName === 'title') {
    state.screen = 'title';
    fx.elapsed = 1.1;
    return state;
  }

  state.screen = 'battle';
  state.turn = 6;
  state.activeSide = 'player';

  state.opponent.life = 17;
  state.opponent.shield = 4;
  state.opponent.energy = 1;
  state.opponent.maxEnergy = 6;
  state.opponent.deck.length = 11;
  state.opponent.discard.length = 6;
  state.opponent.hand = [
    makeCard('tide_surge', 'o1'),
    makeCard('basalt_ward', 'o2'),
    makeCard('ash_flare', 'o3'),
    makeCard('thorn_lash', 'o4'),
  ];
  state.opponent.playedThisTurn = [
    makeCard('rip_current', 'op1'),
    makeCard('tide_surge', 'op2'),
    makeCard('basalt_ward', 'op3'),
  ];

  state.player.life = 24;
  state.player.shield = 6;
  state.player.energy = 4;
  state.player.maxEnergy = 6;
  state.player.deck.length = 10;
  state.player.discard.length = 7;
  state.player.playedThisTurn = [
    makeCard('cinder_bolt', 'pp1'),
    makeCard('ash_flare', 'pp2'),
  ];
  state.player.turnSuits = { ember: 2, tide: 0, leaf: 0, stone: 0 };
  state.player.combosTriggered = { ember: true, tide: false, leaf: false, stone: false };
  state.player.damageDealt = 22;
  state.player.cardsPlayed = 13;
  state.player.combosCount = 3;

  state.player.hand = [
    makeCard('solar_pyre', 'ph1'),
    makeCard('tide_surge', 'ph2'),
    makeCard('canopy_mend', 'ph3'),
    makeCard('ley_prism', 'ph4'),
    makeCard('briar_sap', 'ph5'),
  ];

  state.activeComboBanner = {
    suit: 'ember',
    title: 'EMBER RESONANCE ×2',
    detail: '+3 Bonus DMG',
    by: 'player',
  };

  state.log = [
    'You played Ash Flare (6 dmg) [Ember Resonance!].',
    'You played Cinder Bolt (5 dmg).',
    'Turn 6: Your turn (6 energy).',
    'Cartographer played Basalt Ward (+6 shd).',
    'Cartographer played Tide Surge (4 dmg, +1 card).',
  ];

  if (shotName === 'victory') {
    state.screen = 'victory';
    state.winner = 'player';
    state.turn = 8;
    state.opponent.life = 0;
    state.opponent.shield = 0;
    state.player.life = 14;
    state.player.damageDealt = 38;
    state.player.combosCount = 4;
    state.player.cardsPlayed = 19;
    seedStaticParticles(fx, [
      [220, 120, 5, '#ffd166', 0.95],
      [265, 195, 4, '#ff6b2b', 0.85],
      [340, 105, 6, '#89f2b6', 0.9],
      [430, 82, 4, '#ffb067', 0.92],
      [510, 112, 5, '#ffd166', 0.88],
      [780, 96, 5, '#ffd166', 0.92],
      [865, 130, 4, '#ff6b2b', 0.85],
      [950, 105, 6, '#89f2b6', 0.95],
      [1025, 185, 5, '#ffb067', 0.88],
      [1055, 290, 4, '#ffd166', 0.8],
      [230, 560, 4, '#ffd166', 0.82],
      [275, 610, 5, '#89f2b6', 0.85],
      [995, 565, 5, '#ff6b2b', 0.9],
      [1040, 615, 4, '#ffd166', 0.84],
    ]);
    return state;
  }

  if (shotName === 'defeat') {
    state.screen = 'defeat';
    state.winner = 'opponent';
    state.turn = 9;
    state.player.life = 0;
    state.player.shield = 0;
    state.opponent.life = 11;
    state.player.damageDealt = 21;
    state.player.combosCount = 2;
    state.player.cardsPlayed = 16;
    seedStaticParticles(fx, [
      [240, 150, 4, '#2da9ff', 0.78],
      [285, 215, 5, '#a78bfa', 0.82],
      [350, 110, 4, '#64748b', 0.74],
      [890, 125, 5, '#2da9ff', 0.82],
      [970, 165, 4, '#a78bfa', 0.78],
      [1025, 240, 4, '#64748b', 0.72],
      [255, 585, 4, '#2da9ff', 0.7],
      [1015, 595, 5, '#a78bfa', 0.78],
    ]);
    return state;
  }

  // Battle cover shot: subtle ember accents on played cards & banner edge, away from text
  seedStaticParticles(fx, [
    [545, 360, 4, '#ff6b2b', 0.88],
    [562, 348, 3, '#ffb067', 0.85],
    [575, 368, 4, '#ff6b2b', 0.82],
    [682, 285, 3.5, '#ffb067', 0.88],
    [986, 288, 3, '#ff6b2b', 0.82],
  ]);

  return state;
}
