// Pure battle state machine, turn flow, suit combos, and combat resolution.

import { RULES, SUITS } from './config.js';
import { buildDeck } from './cards.js';
import { createRng } from './rng.js';

function createFighter(name, deck) {
  return {
    name,
    life: RULES.startingLife,
    maxLife: RULES.maxLife,
    shield: 0,
    energy: RULES.startEnergy,
    maxEnergy: RULES.startEnergy,
    deck,
    hand: [],
    discard: [],
    playedThisTurn: [],
    turnSuits: { ember: 0, tide: 0, leaf: 0, stone: 0 },
    combosTriggered: { ember: false, tide: false, leaf: false, stone: false },
    damageDealt: 0,
    cardsPlayed: 0,
    combosCount: 0,
  };
}

export function createBattleState(seed = 7) {
  const rng = createRng(seed);
  const player = createFighter('The Keeper', buildDeck(rng));
  const opponent = createFighter('The Cartographer', buildDeck(rng));

  const state = {
    seed,
    rng,
    screen: 'title',
    turn: 1,
    activeSide: 'player',
    winner: null,
    player,
    opponent,
    activeComboBanner: null,
    log: ['Duel ready. Play 2 of a suit in one turn for Resonance.'],
    hoveredHandIndex: -1,
    helpOpen: false,
  };

  drawCards(state, 'player', RULES.openingHand);
  drawCards(state, 'opponent', RULES.openingHand);
  return state;
}

export function addLog(state, entry) {
  state.log.unshift(entry);
  if (state.log.length > 8) state.log.length = 8;
}

export function drawCards(state, sideKey, count) {
  const fighter = state[sideKey];
  let drawn = 0;
  for (let i = 0; i < count; i += 1) {
    if (fighter.hand.length >= RULES.maxHand) break;
    if (fighter.deck.length === 0) {
      if (fighter.discard.length === 0) break;
      fighter.deck = state.rng.shuffle(fighter.discard.splice(0));
      addLog(state, `${fighter.name} reshuffles discard into deck.`);
    }
    const card = fighter.deck.pop();
    if (card) {
      fighter.hand.push(card);
      drawn += 1;
    }
  }
  return drawn;
}

export function canPlayCard(state, sideKey, handIndex) {
  if (state.screen !== 'battle' || state.winner !== null) return false;
  if (state.activeSide !== sideKey) return false;
  const fighter = state[sideKey];
  const card = fighter.hand[handIndex];
  if (!card) return false;
  return fighter.energy >= card.cost;
}

function applyDamage(attacker, defender, amount) {
  if (amount <= 0) return { blocked: 0, lifeLost: 0 };
  const blocked = Math.min(defender.shield, amount);
  defender.shield -= blocked;
  const lifeLost = amount - blocked;
  defender.life = Math.max(0, defender.life - lifeLost);
  attacker.damageDealt += amount;
  return { blocked, lifeLost };
}

function applyHealing(fighter, amount) {
  if (amount <= 0) return 0;
  const before = fighter.life;
  fighter.life = Math.min(fighter.maxLife, fighter.life + amount);
  return fighter.life - before;
}

export function playCard(state, sideKey, handIndex) {
  if (!canPlayCard(state, sideKey, handIndex)) return null;

  const actor = state[sideKey];
  const enemyKey = sideKey === 'player' ? 'opponent' : 'player';
  const enemy = state[enemyKey];
  const [card] = actor.hand.splice(handIndex, 1);

  actor.energy -= card.cost;
  actor.cardsPlayed += 1;
  actor.playedThisTurn.push(card);
  actor.discard.push(card);
  actor.turnSuits[card.suit] += 1;

  const events = {
    card,
    sideKey,
    enemyKey,
    damage: { blocked: 0, lifeLost: 0, total: 0 },
    shield: 0,
    heal: 0,
    draw: 0,
    energy: 0,
    combo: null,
  };

  const dmgResult = applyDamage(actor, enemy, card.effects.damage);
  events.damage.blocked += dmgResult.blocked;
  events.damage.lifeLost += dmgResult.lifeLost;
  events.damage.total += card.effects.damage;

  if (card.effects.shield > 0) {
    actor.shield += card.effects.shield;
    events.shield += card.effects.shield;
  }

  if (card.effects.heal > 0) {
    events.heal += applyHealing(actor, card.effects.heal);
  }

  if (card.effects.energy > 0) {
    actor.energy += card.effects.energy;
    events.energy += card.effects.energy;
  }

  if (card.effects.draw > 0) {
    events.draw += drawCards(state, sideKey, card.effects.draw);
  }

  const suitInfo = SUITS[card.suit];
  if (actor.turnSuits[card.suit] >= RULES.comboThreshold && !actor.combosTriggered[card.suit]) {
    actor.combosTriggered[card.suit] = true;
    actor.combosCount += 1;
    const bonus = suitInfo.comboBonus;
    const bonusDmg = applyDamage(actor, enemy, bonus.damage);
    events.damage.blocked += bonusDmg.blocked;
    events.damage.lifeLost += bonusDmg.lifeLost;
    events.damage.total += bonus.damage;
    if (bonus.shield > 0) {
      actor.shield += bonus.shield;
      events.shield += bonus.shield;
    }
    if (bonus.heal > 0) {
      events.heal += applyHealing(actor, bonus.heal);
    }
    if (bonus.energy > 0) {
      actor.energy += bonus.energy;
      events.energy += bonus.energy;
    }
    if (bonus.draw > 0) {
      events.draw += drawCards(state, sideKey, bonus.draw);
    }
    events.combo = suitInfo;
    state.activeComboBanner = {
      suit: card.suit,
      title: `${suitInfo.comboTitle} ×2`,
      detail: suitInfo.comboSummary,
      by: sideKey,
    };
  }

  const actorTag = sideKey === 'player' ? 'You' : 'Cartographer';
  const parts = [];
  if (events.damage.total > 0) parts.push(`${events.damage.total} dmg`);
  if (events.shield > 0) parts.push(`+${events.shield} shd`);
  if (events.heal > 0) parts.push(`+${events.heal} hp`);
  if (events.draw > 0) parts.push(`+${events.draw} card`);
  if (events.energy > 0) parts.push(`+${events.energy} nrg`);
  const comboNote = events.combo ? ` [${events.combo.name} Resonance!]` : '';
  addLog(state, `${actorTag} played ${card.name} (${parts.join(', ') || '0'})${comboNote}.`);

  checkOutcome(state);
  return events;
}

export function startTurn(state, sideKey) {
  if (state.winner !== null) return;
  if (sideKey === 'player') state.turn += 1;
  state.activeSide = sideKey;
  state.activeComboBanner = null;

  const fighter = state[sideKey];
  fighter.shield = 0;
  fighter.maxEnergy = Math.min(RULES.maxEnergy, RULES.startEnergy + state.turn - 1);
  fighter.energy = fighter.maxEnergy;
  fighter.playedThisTurn = [];
  fighter.turnSuits = { ember: 0, tide: 0, leaf: 0, stone: 0 };
  fighter.combosTriggered = { ember: false, tide: false, leaf: false, stone: false };

  drawCards(state, sideKey, RULES.drawPerTurn);
  const label = sideKey === 'player' ? 'Your turn' : "Cartographer's turn";
  addLog(state, `Turn ${state.turn}: ${label} (${fighter.energy} energy).`);
}

export function checkOutcome(state) {
  if (state.opponent.life <= 0) {
    state.winner = 'player';
    state.screen = 'victory';
    return 'victory';
  }
  if (state.player.life <= 0) {
    state.winner = 'opponent';
    state.screen = 'defeat';
    return 'defeat';
  }
  return null;
}
