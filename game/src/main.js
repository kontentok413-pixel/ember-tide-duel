// Main browser entrypoint: game loop, responsive DPI scaling, AI turn pacing, and ?shot mode.

import { VIEWPORT } from './config.js';
import { createBattleState, playCard, startTurn } from './battle.js';
import { chooseNextOpponentCard } from './opponent.js';
import { createEffectsState, recordCardPlayEffects, triggerOutcomeParticles, updateEffects } from './effects.js';
import { renderScene } from './render.js';
import { attachInput } from './input.js';
import { stageShotScene } from './shots.js';
import { sound } from './audio.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const seedParam = Number(params.get('seed'));
let currentSeed = Number.isFinite(seedParam) && seedParam > 0 ? Math.floor(seedParam) : 7;

const fx = createEffectsState();
const hitboxes = {
  playBtn: null,
  endTurnBtn: null,
  playAgainBtn: null,
  titleBtn: null,
  helpBtn: null,
  muteBtn: null,
  restartBtn: null,
  closeHelpBtn: null,
  handCards: [],
};

let state = shotParam ? stageShotScene(shotParam, currentSeed, fx) : createBattleState(currentSeed);
let aiTimer = 0;

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function handlePlayEvents(events) {
  if (!events) return;
  sound.playCardPlay(events.card.suit);
  if (events.damage.total > 0) sound.playHit(events.damage.total >= 6);
  if (events.shield > 0) sound.playShield();
  if (events.heal > 0) sound.playHeal();
  if (events.combo) sound.playCombo();
  recordCardPlayEffects(fx, events);

  if (state.screen === 'victory') {
    sound.playVictory();
    triggerOutcomeParticles(fx, 'victory');
    announce('Victory! You defeated The Cartographer.');
  } else if (state.screen === 'defeat') {
    sound.playDefeat();
    triggerOutcomeParticles(fx, 'defeat');
    announce('Defeat. The Cartographer won the duel.');
  }
}

const actions = {
  startDuel() {
    sound.playTurnBanner();
    state = createBattleState(currentSeed);
    state.screen = 'battle';
    fx.celebrating = null;
    fx.particles = [];
    fx.popups = [];
    aiTimer = 0;
    announce('Duel started. Your turn with 3 energy.');
  },
  restartDuel() {
    currentSeed += 1;
    this.startDuel();
  },
  goTitle() {
    sound.playClick();
    state = createBattleState(currentSeed);
    state.screen = 'title';
    fx.celebrating = null;
    fx.particles = [];
    fx.popups = [];
    aiTimer = 0;
  },
  toggleHelp() {
    sound.playClick();
    state.helpOpen = !state.helpOpen;
  },
  toggleMute() {
    const muted = sound.toggleMute();
    if (!muted) sound.playClick();
    announce(muted ? 'Sound muted.' : 'Sound enabled.');
  },
  playPlayerCard(handIndex) {
    if (state.screen !== 'battle' || state.activeSide !== 'player' || state.winner !== null) return;
    const events = playCard(state, 'player', handIndex);
    if (!events) {
      sound.playClick();
      announce('Not enough energy for that card.');
      return;
    }
    state.hoveredHandIndex = -1;
    handlePlayEvents(events);
  },
  endPlayerTurn() {
    if (state.screen !== 'battle' || state.activeSide !== 'player' || state.winner !== null) return;
    sound.playTurnBanner();
    state.hoveredHandIndex = -1;
    startTurn(state, 'opponent');
    aiTimer = 0.55;
    announce("Cartographer's turn.");
  },
};

attachInput(canvas, () => state, hitboxes, actions);

function stepOpponentTurn(dt) {
  if (state.screen !== 'battle' || state.activeSide !== 'opponent' || state.winner !== null) return;
  aiTimer -= dt;
  if (aiTimer > 0) return;

  const choice = chooseNextOpponentCard(state);
  if (choice !== -1) {
    const events = playCard(state, 'opponent', choice);
    handlePlayEvents(events);
    aiTimer = 0.62;
    return;
  }

  sound.playTurnBanner();
  startTurn(state, 'player');
  announce(`Turn ${state.turn}. Your turn with ${state.player.energy} energy.`);
}

function drawFrame() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = Math.max(1, Math.floor(canvas.clientWidth * dpr));
  const ch = Math.max(1, Math.floor(canvas.clientHeight * dpr));
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
  }

  ctx.save();
  ctx.fillStyle = '#080c14';
  ctx.fillRect(0, 0, cw, ch);

  const scale = Math.min(cw / VIEWPORT.width, ch / VIEWPORT.height);
  const offsetX = (cw - VIEWPORT.width * scale) / 2;
  const offsetY = (ch - VIEWPORT.height * scale) / 2;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  renderScene(ctx, state, fx, hitboxes, sound.muted);
  ctx.restore();
}

let lastTs = performance.now();
function loop(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
  lastTs = now;

  if (!shotParam) {
    stepOpponentTurn(dt);
    updateEffects(fx, dt);
  }
  drawFrame();
  if (!shotParam) requestAnimationFrame(loop);
}

drawFrame();
if (!shotParam) requestAnimationFrame(loop);
