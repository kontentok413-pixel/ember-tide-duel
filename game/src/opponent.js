// Tactical AI for "The Cartographer" and readable intent forecasting.

import { RULES } from './config.js';
import { canPlayCard } from './battle.js';

function scoreCard(state, card) {
  const ai = state.opponent;
  const player = state.player;
  const fx = card.effects;

  let score = 0;
  const effectivePlayerHp = player.life + player.shield;

  // Immediate lethal check
  if (fx.damage >= effectivePlayerHp) score += 200;

  // Damage & shield breaking
  score += fx.damage * 2.2;
  if (player.shield > 0 && fx.damage > 0) score += 1.5;

  // Defensive value scales up when Cartographer is hurt
  const missingHp = ai.maxLife - ai.life;
  const lowHpWeight = ai.life <= 14 ? 2.4 : ai.life <= 22 ? 1.5 : 0.9;
  score += Math.min(missingHp, fx.heal) * 2.1 * lowHpWeight;
  score += fx.shield * (ai.life <= 16 ? 1.7 : 1.15);

  // Card draw and energy tempo
  const roomInHand = Math.max(0, RULES.maxHand - ai.hand.length + 1);
  score += Math.min(roomInHand, fx.draw) * 4.2;
  score += fx.energy * 3.5;

  // Suit Resonance combo awareness
  if (ai.turnSuits[card.suit] === 1 && !ai.combosTriggered[card.suit]) {
    score += 9.5;
  } else if (ai.turnSuits[card.suit] === 0) {
    const partnerInHand = ai.hand.some(
      (other) => other.uid !== card.uid && other.suit === card.suit && other.cost + card.cost <= ai.energy,
    );
    if (partnerInHand) score += 5.5;
  }

  // Slight preference for spending energy smoothly
  score += card.cost * 0.4;
  return score;
}

export function chooseNextOpponentCard(state) {
  const ai = state.opponent;
  let bestIndex = -1;
  let bestScore = -Infinity;

  for (let i = 0; i < ai.hand.length; i += 1) {
    if (!canPlayCard(state, 'opponent', i)) continue;
    const score = scoreCard(state, ai.hand[i]);
    if (score > bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }

  return bestIndex;
}

export function computeOpponentIntent(state) {
  const ai = state.opponent;
  if (ai.life <= 12) return { label: 'Recovering', suit: 'leaf' };

  const counts = { ember: 0, tide: 0, leaf: 0, stone: 0 };
  for (const card of ai.hand) counts[card.suit] += 1;

  if (counts.ember >= 2) return { label: 'Aggressive', suit: 'ember' };
  if (counts.stone >= 2) return { label: 'Fortifying', suit: 'stone' };
  if (counts.tide >= 2) return { label: 'Cycling', suit: 'tide' };
  if (counts.leaf >= 2) return { label: 'Sustaining', suit: 'leaf' };
  return { label: 'Calculating', suit: 'tide' };
}
