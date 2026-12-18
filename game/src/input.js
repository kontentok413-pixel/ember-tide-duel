// Mouse and keyboard input handling mapped onto logical 1280x720 coordinates.

import { VIEWPORT } from './config.js';

function hitTest(rect, x, y) {
  return Boolean(rect && x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h);
}

export function attachInput(canvas, getState, hitboxes, actions) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEWPORT.width, rect.height / VIEWPORT.height);
    const drawW = VIEWPORT.width * scale;
    const drawH = VIEWPORT.height * scale;
    const offsetX = (rect.width - drawW) / 2;
    const offsetY = (rect.height - drawH) / 2;
    return {
      x: (event.clientX - rect.left - offsetX) / scale,
      y: (event.clientY - rect.top - offsetY) / scale,
    };
  }

  function findHoveredHandIndex(x, y) {
    for (let i = hitboxes.handCards.length - 1; i >= 0; i -= 1) {
      if (hitTest(hitboxes.handCards[i], x, y)) return hitboxes.handCards[i].index;
    }
    return -1;
  }

  canvas.addEventListener('pointermove', (event) => {
    const state = getState();
    const pt = toLogical(event);
    if (state.screen === 'battle' && !state.helpOpen) {
      const idx = findHoveredHandIndex(pt.x, pt.y);
      state.hoveredHandIndex = idx;
      const overButton =
        hitTest(hitboxes.endTurnBtn, pt.x, pt.y) ||
        hitTest(hitboxes.helpBtn, pt.x, pt.y) ||
        hitTest(hitboxes.muteBtn, pt.x, pt.y) ||
        hitTest(hitboxes.restartBtn, pt.x, pt.y);
      canvas.style.cursor = idx !== -1 || overButton ? 'pointer' : 'default';
    } else {
      const overModalBtn =
        hitTest(hitboxes.playBtn, pt.x, pt.y) ||
        hitTest(hitboxes.playAgainBtn, pt.x, pt.y) ||
        hitTest(hitboxes.titleBtn, pt.x, pt.y) ||
        hitTest(hitboxes.closeHelpBtn, pt.x, pt.y);
      canvas.style.cursor = overModalBtn ? 'pointer' : 'default';
    }
  });

  canvas.addEventListener('pointerleave', () => {
    getState().hoveredHandIndex = -1;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const state = getState();
    const pt = toLogical(event);

    if (state.helpOpen) {
      if (hitTest(hitboxes.closeHelpBtn, pt.x, pt.y)) actions.toggleHelp();
      return;
    }

    if (state.screen === 'title') {
      if (hitTest(hitboxes.playBtn, pt.x, pt.y)) actions.startDuel();
      return;
    }

    if (state.screen === 'victory' || state.screen === 'defeat') {
      if (hitTest(hitboxes.playAgainBtn, pt.x, pt.y)) actions.restartDuel();
      else if (hitTest(hitboxes.titleBtn, pt.x, pt.y)) actions.goTitle();
      return;
    }

    if (hitTest(hitboxes.helpBtn, pt.x, pt.y)) {
      actions.toggleHelp();
      return;
    }
    if (hitTest(hitboxes.muteBtn, pt.x, pt.y)) {
      actions.toggleMute();
      return;
    }
    if (hitTest(hitboxes.restartBtn, pt.x, pt.y)) {
      actions.restartDuel();
      return;
    }
    if (hitTest(hitboxes.endTurnBtn, pt.x, pt.y)) {
      actions.endPlayerTurn();
      return;
    }

    const idx = findHoveredHandIndex(pt.x, pt.y);
    if (idx !== -1) actions.playPlayerCard(idx);
  });

  window.addEventListener('keydown', (event) => {
    const state = getState();
    const key = event.key;

    if (key === 'h' || key === 'H') {
      if (state.screen === 'battle') {
        event.preventDefault();
        actions.toggleHelp();
      }
      return;
    }
    if (key === 'Escape' && state.helpOpen) {
      event.preventDefault();
      actions.toggleHelp();
      return;
    }
    if (key === 'm' || key === 'M') {
      event.preventDefault();
      actions.toggleMute();
      return;
    }
    if (key === 'r' || key === 'R') {
      event.preventDefault();
      actions.restartDuel();
      return;
    }

    if (state.helpOpen) return;

    if (key === ' ' || key === 'Enter') {
      event.preventDefault();
      if (state.screen === 'title') actions.startDuel();
      else if (state.screen === 'battle') actions.endPlayerTurn();
      else actions.restartDuel();
      return;
    }

    if (state.screen === 'battle' && key >= '1' && key <= '7') {
      const idx = Number(key) - 1;
      if (idx < state.player.hand.length) {
        event.preventDefault();
        actions.playPlayerCard(idx);
      }
    }
  });
}
