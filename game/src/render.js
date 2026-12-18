// Scene compositor for Title, Battle, Victory, Defeat, and Help screens at 1280x720.

import { LAYOUT, SUIT_ORDER, SUITS, VIEWPORT } from './config.js';
import { drawCard, drawCardBack, drawHeroEmblem, drawSuitGlyph, roundRectPath } from './art.js';
import { canPlayCard } from './battle.js';
import { computeOpponentIntent } from './opponent.js';
import { drawEffects } from './effects.js';

function drawWrappedLines(ctx, text, x, y, maxW, lineH, maxLines = 3) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxW) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  lines.slice(0, maxLines).forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineH);
  });
  return Math.min(lines.length, maxLines);
}

function drawTableBackdrop(ctx) {
  const { width, height } = VIEWPORT;
  const bg = ctx.createRadialGradient(width * 0.52, height * 0.45, 80, width * 0.5, height * 0.5, 780);
  bg.addColorStop(0, '#192438');
  bg.addColorStop(0.55, '#101827');
  bg.addColorStop(1, '#080c14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle nautical astrolabe rings in background
  ctx.save();
  ctx.strokeStyle = 'rgba(196, 155, 82, 0.08)';
  ctx.lineWidth = 1.5;
  for (const radius of [170, 290, 420]) {
    ctx.beginPath();
    ctx.arc(LAYOUT.arenaX + LAYOUT.arenaW / 2, height * 0.42, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawButton(ctx, rect, label, sublabel, style = {}) {
  const {
    fillTop = '#d98a2b',
    fillBottom = '#945011',
    border = '#ffd88a',
    textColor = '#fff9ed',
    disabled = false,
    fontSize = 20,
  } = style;

  ctx.save();
  if (disabled) ctx.globalAlpha = 0.52;
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  grad.addColorStop(0, fillTop);
  grad.addColorStop(1, fillBottom);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = 2;
  ctx.strokeStyle = border;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.font = `bold ${fontSize}px "Liberation Sans", sans-serif`;
  const centerY = sublabel ? rect.y + rect.h * 0.42 : rect.y + rect.h * 0.5;
  ctx.fillText(label, rect.x + rect.w / 2, centerY);

  if (sublabel) {
    ctx.fillStyle = 'rgba(255, 244, 214, 0.85)';
    ctx.font = 'bold 12px "Liberation Mono", monospace';
    ctx.fillText(sublabel, rect.x + rect.w / 2, rect.y + rect.h * 0.72);
  }
  ctx.restore();
}

function drawHeroPlate(ctx, fighter, who, y, h, intent = null) {
  const x = LAYOUT.leftX;
  const w = LAYOUT.leftW;
  const isPlayer = who === 'player';

  ctx.save();
  roundRectPath(ctx, x, y, w, h, 14);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, isPlayer ? '#1b2234' : '#152033');
  grad.addColorStop(1, '#0d121d');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isPlayer ? '#c9883b' : '#4a85b5';
  ctx.stroke();

  // Emblem & Name
  drawHeroEmblem(ctx, who, x + 38, y + 38, 24);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 15px "Liberation Serif", Georgia, serif';
  ctx.fillText(isPlayer ? 'THE KEEPER' : 'CARTOGRAPHER', x + 72, y + 28);

  ctx.font = 'bold 12px "Liberation Sans", sans-serif';
  if (isPlayer) {
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('YOU · PLAYER', x + 72, y + 48);
  } else if (intent) {
    ctx.fillStyle = SUITS[intent.suit].bright;
    ctx.fillText(`Intent: ${intent.label}`, x + 72, y + 48);
  }

  // Big Life Total + Bar
  const barX = x + 14;
  const barY = y + 74;
  const barW = w - 28;
  const barH = 32;
  roundRectPath(ctx, barX, barY, barW, barH, 8);
  ctx.fillStyle = '#090d16';
  ctx.fill();

  const ratio = Math.max(0, Math.min(1, fighter.life / fighter.maxLife));
  if (ratio > 0) {
    roundRectPath(ctx, barX + 2, barY + 2, Math.max(10, (barW - 4) * ratio), barH - 4, 6);
    const hpGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    hpGrad.addColorStop(0, isPlayer ? '#dc2626' : '#0284c7');
    hpGrad.addColorStop(1, isPlayer ? '#f97316' : '#38bdf8');
    ctx.fillStyle = hpGrad;
    ctx.fill();
  }
  roundRectPath(ctx, barX, barY, barW, barH, 8);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = 'bold 20px "Liberation Sans", sans-serif';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(6, 10, 18, 0.9)';
  ctx.strokeText(`LIFE  ${fighter.life} / ${fighter.maxLife}`, x + w / 2, barY + barH / 2 + 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`LIFE  ${fighter.life} / ${fighter.maxLife}`, x + w / 2, barY + barH / 2 + 1);

  // Shield & Energy Row
  const rowY = y + 118;
  roundRectPath(ctx, x + 14, rowY, 96, 36, 8);
  ctx.fillStyle = fighter.shield > 0 ? '#271e4a' : '#111726';
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = fighter.shield > 0 ? '#a78bfa' : '#2d3748';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = fighter.shield > 0 ? '#e9ddff' : '#64748b';
  ctx.font = 'bold 16px "Liberation Sans", sans-serif';
  ctx.fillText(`SHD  ${fighter.shield}`, x + 62, rowY + 19);

  roundRectPath(ctx, x + 120, rowY, 106, 36, 8);
  ctx.fillStyle = '#241a0b';
  ctx.fill();
  ctx.strokeStyle = '#f59e0b';
  ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 16px "Liberation Sans", sans-serif';
  ctx.fillText(`NRG  ${fighter.energy}/${fighter.maxEnergy}`, x + 173, rowY + 19);

  // Deck & Discard Footer
  const footY = y + h - 24;
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 13px "Liberation Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`DECK: ${fighter.deck.length}`, x + 16, footY);
  ctx.textAlign = 'right';
  ctx.fillText(`DISC: ${fighter.discard.length}`, x + w - 16, footY);

  ctx.restore();
}

function drawCombatLog(ctx, state) {
  const x = LAYOUT.leftX;
  const y = LAYOUT.logBoxY;
  const w = LAYOUT.leftW;
  const h = LAYOUT.logBoxH;

  ctx.save();
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fillStyle = 'rgba(13, 19, 31, 0.9)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#2d3a54';
  ctx.stroke();

  ctx.fillStyle = '#e2c07d';
  ctx.font = 'bold 13px "Liberation Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('BATTLE LOG', x + 14, y + 20);

  ctx.beginPath();
  ctx.moveTo(x + 12, y + 34);
  ctx.lineTo(x + w - 12, y + 34);
  ctx.strokeStyle = 'rgba(226, 192, 125, 0.25)';
  ctx.stroke();

  let cursorY = y + 52;
  state.log.slice(0, 5).forEach((entry, idx) => {
    ctx.fillStyle = idx === 0 ? '#f8fafc' : '#94a3b8';
    ctx.font = idx === 0 ? 'bold 12px "Liberation Sans", sans-serif' : '11.5px "Liberation Sans", sans-serif';
    const used = drawWrappedLines(ctx, entry, x + 14, cursorY, w - 28, 15, 2);
    cursorY += used * 15 + 7;
  });

  ctx.restore();
}

function drawRightSidebar(ctx, state, hitboxes, muted) {
  const x = LAYOUT.rightX;
  const w = LAYOUT.rightW;

  // Top utility buttons: Help, Mute, Restart
  const btnW = 62;
  const btnH = 38;
  const helpRect = { x, y: 16, w: btnW, h: btnH };
  const muteRect = { x: x + btnW + 8, y: 16, w: btnW, h: btnH };
  const newRect = { x: x + (btnW + 8) * 2, y: 16, w: btnW, h: btnH };
  hitboxes.helpBtn = helpRect;
  hitboxes.muteBtn = muteRect;
  hitboxes.restartBtn = newRect;

  const utilStyle = {
    fillTop: '#24314a',
    fillBottom: '#151d2e',
    border: '#5a7299',
    fontSize: 12,
  };
  drawButton(ctx, helpRect, '[H] HELP', null, utilStyle);
  drawButton(ctx, muteRect, muted ? '[M] OFF' : '[M] SFX', null, utilStyle);
  drawButton(ctx, newRect, '[R] NEW', null, utilStyle);

  // Suit Resonance Guide
  const guideY = 68;
  const guideH = 332;
  roundRectPath(ctx, x, guideY, w, guideH, 12);
  ctx.fillStyle = 'rgba(13, 19, 31, 0.92)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#33425e';
  ctx.stroke();

  ctx.fillStyle = '#e2c07d';
  ctx.font = 'bold 13px "Liberation Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SUIT RESONANCE (2×)', x + w / 2, guideY + 20);

  const actor = state.activeSide === 'player' ? state.player : state.opponent;
  SUIT_ORDER.forEach((suitId, idx) => {
    const suit = SUITS[suitId];
    const rowY = guideY + 40 + idx * 70;
    const count = actor.turnSuits[suitId];
    const triggered = actor.combosTriggered[suitId];

    roundRectPath(ctx, x + 10, rowY, w - 20, 62, 9);
    ctx.fillStyle = triggered ? suit.dark : count === 1 ? 'rgba(255,255,255,0.06)' : '#0f1624';
    ctx.fill();
    ctx.lineWidth = triggered || count === 1 ? 2 : 1;
    ctx.strokeStyle = triggered ? suit.bright : count === 1 ? suit.primary : '#263248';
    ctx.stroke();

    drawSuitGlyph(ctx, suitId, x + 30, rowY + 31, 13);

    ctx.textAlign = 'left';
    ctx.fillStyle = suit.bright;
    ctx.font = 'bold 13px "Liberation Sans", sans-serif';
    ctx.fillText(`${suit.name} (${suit.shape})`, x + 50, rowY + 20);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '12px "Liberation Sans", sans-serif';
    ctx.fillText(suit.comboSummary, x + 50, rowY + 40);

    if (triggered || count === 1) {
      ctx.textAlign = 'right';
      ctx.fillStyle = triggered ? '#fef08a' : suit.bright;
      ctx.font = 'bold 11px "Liberation Mono", monospace';
      ctx.fillText(triggered ? 'ACTIVE' : '1/2', x + w - 16, rowY + 20);
    }
  });

  // Visual Deck Pile indicator
  const pileY = 414;
  const pileH = 138;
  roundRectPath(ctx, x, pileY, w, pileH, 12);
  ctx.fillStyle = 'rgba(13, 19, 31, 0.9)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#33425e';
  ctx.stroke();

  drawCardBack(ctx, x + 22, pileY + 18, 66, 94);
  drawCardBack(ctx, x + 26, pileY + 14, 66, 94);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 12px "Liberation Sans", sans-serif';
  ctx.fillText('YOUR DECK', x + 106, pileY + 40);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px "Liberation Sans", sans-serif';
  ctx.fillText(String(state.player.deck.length), x + 106, pileY + 72);
  ctx.fillStyle = '#64748b';
  ctx.font = '12px "Liberation Sans", sans-serif';
  ctx.fillText(`Discard: ${state.player.discard.length}`, x + 106, pileY + 102);

  // Big End Turn button
  hitboxes.endTurnBtn = LAYOUT.endTurnRect;
  const isPlayerTurn = state.activeSide === 'player' && state.winner === null;
  const endTitle = state.winner !== null ? 'DUEL OVER' : isPlayerTurn ? 'END TURN' : 'OPPONENT TURN';
  const endSub = state.winner !== null ? (state.winner === 'player' ? 'Victory' : 'Defeat') : isPlayerTurn ? '[SPACE / ENTER]' : 'Resolving...';
  drawButton(
    ctx,
    LAYOUT.endTurnRect,
    endTitle,
    endSub,
    {
      fillTop: isPlayerTurn ? '#e08b28' : '#2a364d',
      fillBottom: isPlayerTurn ? '#8f470c' : '#182030',
      border: isPlayerTurn ? '#ffe099' : '#4a5a78',
      disabled: !isPlayerTurn,
      fontSize: isPlayerTurn ? 22 : 17,
    },
  );
}

function drawArena(ctx, state, fx, hitboxes) {
  const { arenaX, arenaW } = LAYOUT;
  const centerX = arenaX + arenaW / 2;

  // Opponent Hand (Card Backs + Count Pill)
  const oppCount = state.opponent.hand.length;
  const backW = LAYOUT.oppBackW;
  const backH = LAYOUT.oppBackH;
  const spacing = Math.min(82, (arenaW - 220) / Math.max(1, oppCount));
  const totalOppW = oppCount > 0 ? (oppCount - 1) * spacing + backW : 0;
  const oppStartX = centerX - totalOppW / 2 - 48;
  for (let i = 0; i < oppCount; i += 1) {
    drawCardBack(ctx, oppStartX + i * spacing, LAYOUT.oppHandY, backW, backH);
  }

  const badgeX = oppCount > 0 ? oppStartX + totalOppW + 18 : centerX - 85;
  roundRectPath(ctx, badgeX, LAYOUT.oppHandY + 28, 160, 42, 10);
  ctx.fillStyle = 'rgba(13, 21, 36, 0.92)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#5a89bd';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#bae6fd';
  ctx.font = 'bold 14px "Liberation Sans", sans-serif';
  ctx.fillText(`OPP HAND: ${oppCount}`, badgeX + 80, LAYOUT.oppHandY + 49);

  // Center Battlefield Table
  roundRectPath(ctx, arenaX, LAYOUT.tableY, arenaW, LAYOUT.tableH, 18);
  const feltGrad = ctx.createLinearGradient(arenaX, LAYOUT.tableY, arenaX, LAYOUT.tableY + LAYOUT.tableH);
  feltGrad.addColorStop(0, '#121d2e');
  feltGrad.addColorStop(0.5, '#172336');
  feltGrad.addColorStop(1, '#121b2a');
  ctx.fillStyle = feltGrad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#785d32';
  ctx.stroke();

  // Opponent Played Row
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 12px "Liberation Sans", sans-serif';
  ctx.fillText("CARTOGRAPHER'S PLAYS", arenaX + 18, LAYOUT.oppRowY + 14);

  const oppPlays = state.opponent.playedThisTurn.slice(-5);
  oppPlays.forEach((card, idx) => {
    const pulse = fx.cardPulses.get(card.uid) ?? 0;
    const lift = (pulse / 0.28) * -10;
    const cx = arenaX + 18 + idx * (LAYOUT.tableCardW + 14);
    drawCard(ctx, card, cx, LAYOUT.oppRowY + 24 + lift, LAYOUT.tableCardW, LAYOUT.tableCardH - 18, {
      playable: true,
      hovered: pulse > 0,
      compact: true,
    });
  });
  if (oppPlays.length === 0) {
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.font = 'italic 14px "Liberation Sans", sans-serif';
    ctx.fillText('No cards played yet this turn', arenaX + 18, LAYOUT.oppRowY + 78);
  }

  // Center Turn & Combo Banner
  roundRectPath(ctx, arenaX + 14, LAYOUT.bannerY, arenaW - 28, LAYOUT.bannerH, 9);
  const combo = state.activeComboBanner;
  if (combo) {
    const suit = SUITS[combo.suit];
    ctx.fillStyle = suit.dark;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = suit.bright;
    ctx.stroke();
  } else {
    ctx.fillStyle = '#0c1320';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#364663';
    ctx.stroke();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 14px "Liberation Sans", sans-serif';
  const turnLabel = state.activeSide === 'player' ? 'YOUR TURN' : "CARTOGRAPHER'S TURN";
  ctx.fillText(`TURN ${state.turn} · ${turnLabel}`, arenaX + 30, LAYOUT.bannerY + 18);

  ctx.textAlign = 'right';
  if (combo) {
    const comboText = `${combo.title} · ${combo.detail}!`;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px "Liberation Sans", sans-serif';
    const textW = ctx.measureText(comboText).width;
    drawSuitGlyph(ctx, combo.suit, arenaX + arenaW - 26 - textW - 16, LAYOUT.bannerY + 17, 9.5);
    ctx.fillText(comboText, arenaX + arenaW - 26, LAYOUT.bannerY + 18);
  } else {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px "Liberation Sans", sans-serif';
    ctx.fillText('Play 2 cards of the same suit in a turn to trigger Resonance', arenaX + arenaW - 30, LAYOUT.bannerY + 18);
  }

  // Player Played Row
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fdba74';
  ctx.font = 'bold 12px "Liberation Sans", sans-serif';
  ctx.fillText('YOUR PLAYS THIS TURN', arenaX + 18, LAYOUT.playerRowY + 14);

  const playerPlays = state.player.playedThisTurn.slice(-5);
  playerPlays.forEach((card, idx) => {
    const pulse = fx.cardPulses.get(card.uid) ?? 0;
    const lift = (pulse / 0.28) * 10;
    const cx = arenaX + 18 + idx * (LAYOUT.tableCardW + 14);
    drawCard(ctx, card, cx, LAYOUT.playerRowY + 24 + lift, LAYOUT.tableCardW, LAYOUT.tableCardH - 18, {
      playable: true,
      hovered: pulse > 0,
      compact: true,
    });
  });
  if (playerPlays.length === 0) {
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.font = 'italic 14px "Liberation Sans", sans-serif';
    ctx.fillText('Click a card below (or press 1–7) to play onto the table', arenaX + 18, LAYOUT.playerRowY + 78);
  }

  // Player Hand (up to 7 cards, centered, hovered card raised & drawn on top)
  const hand = state.player.hand;
  const cardW = LAYOUT.handCardW;
  const cardH = LAYOUT.handCardH;
  const step = hand.length <= 5 ? cardW + 14 : Math.floor((arenaW - cardW - 12) / Math.max(1, hand.length - 1));
  const totalHandW = hand.length > 0 ? (hand.length - 1) * step + cardW : 0;
  const startX = centerX - totalHandW / 2;

  hitboxes.handCards = [];
  let hoveredEntry = null;
  for (let i = 0; i < hand.length; i += 1) {
    const card = hand[i];
    const playable = canPlayCard(state, 'player', i);
    const hovered = i === state.hoveredHandIndex;
    const x = startX + i * step;
    const archOffset = Math.abs(i - (hand.length - 1) / 2) * 3;
    const y = LAYOUT.playerHandY + archOffset + (hovered ? -18 : playable ? -4 : 4);
    const rect = { x, y, w: cardW, h: cardH, index: i };
    hitboxes.handCards.push(rect);
    if (hovered) {
      hoveredEntry = { card, rect, playable };
    } else {
      drawCard(ctx, card, x, y, cardW, cardH, {
        playable,
        hovered: false,
        hotkey: i + 1,
      });
    }
  }
  if (hoveredEntry) {
    const { card, rect, playable } = hoveredEntry;
    drawCard(ctx, card, rect.x, rect.y, rect.w, rect.h, {
      playable,
      hovered: true,
      hotkey: rect.index + 1,
    });
  }
}

function drawTitleScreen(ctx, hitboxes, elapsed) {
  drawTableBackdrop(ctx);

  // Decorative floating suit emblems
  SUIT_ORDER.forEach((suitId, idx) => {
    const x = 180 + idx * 305;
    const y = 110 + Math.sin(elapsed * 1.4 + idx) * 8;
    ctx.save();
    ctx.globalAlpha = 0.25;
    drawSuitGlyph(ctx, suitId, x, y, 36);
    ctx.restore();
  });

  // Central Card Emblem
  drawHeroEmblem(ctx, 'player', 595, 118, 36);
  drawHeroEmblem(ctx, 'opponent', 685, 118, 36);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 54px "Liberation Serif", Georgia, serif';
  ctx.fillText('EMBER & TIDE DUEL', VIEWPORT.width / 2, 198);

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 20px "Liberation Sans", sans-serif';
  ctx.fillText('A Tactical 1v1 Card Duel vs. The Cartographer', VIEWPORT.width / 2, 242);

  // 4-Suit Showcase Strip
  const cardW = 246;
  const gap = 24;
  const stripX = (VIEWPORT.width - (cardW * 4 + gap * 3)) / 2;
  SUIT_ORDER.forEach((suitId, idx) => {
    const suit = SUITS[suitId];
    const sx = stripX + idx * (cardW + gap);
    const sy = 282;
    roundRectPath(ctx, sx, sy, cardW, 134, 14);
    ctx.fillStyle = suit.surface;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = suit.primary;
    ctx.stroke();

    drawSuitGlyph(ctx, suitId, sx + cardW / 2, sy + 38, 22);
    ctx.fillStyle = suit.bright;
    ctx.font = 'bold 18px "Liberation Serif", Georgia, serif';
    ctx.fillText(`${suit.name} (${suit.shape})`, sx + cardW / 2, sy + 82);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '14px "Liberation Sans", sans-serif';
    ctx.fillText(`2× Resonance: ${suit.comboSummary}`, sx + cardW / 2, sy + 109);
  });

  // How-to-play box
  const infoW = 820;
  const infoX = (VIEWPORT.width - infoW) / 2;
  roundRectPath(ctx, infoX, 438, infoW, 130, 14);
  ctx.fillStyle = 'rgba(13, 20, 34, 0.9)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#475569';
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 16px "Liberation Sans", sans-serif';
  ctx.fillText('HOW TO PLAY', VIEWPORT.width / 2, 464);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '15px "Liberation Sans", sans-serif';
  ctx.fillText('1. Both duelists start with 30 Life. Energy grows from 3 up to 8 each turn; draw 2 cards per turn.', VIEWPORT.width / 2, 494);
  ctx.fillText('2. Click cards in your hand (or press 1–7) to attack, build Shield, heal, or draw cards.', VIEWPORT.width / 2, 520);
  ctx.fillText('3. Play 2 cards of the SAME SUIT in one turn to trigger Resonance! Press Space/Enter to End Turn.', VIEWPORT.width / 2, 546);

  const playRect = { x: VIEWPORT.width / 2 - 160, y: 592, w: 320, h: 74 };
  hitboxes.playBtn = playRect;
  drawButton(ctx, playRect, 'BEGIN DUEL', '[PRESS SPACE OR CLICK]', {
    fillTop: '#eb932a',
    fillBottom: '#9e4e0e',
    border: '#ffe5a3',
    fontSize: 24,
  });
}

function drawEndModal(ctx, state, hitboxes) {
  const isWin = state.screen === 'victory';
  ctx.save();
  ctx.fillStyle = 'rgba(6, 9, 16, 0.72)';
  ctx.fillRect(0, 0, VIEWPORT.width, VIEWPORT.height);

  const modalW = 660;
  const modalH = 440;
  const mx = (VIEWPORT.width - modalW) / 2;
  const my = (VIEWPORT.height - modalH) / 2;

  roundRectPath(ctx, mx, my, modalW, modalH, 20);
  const grad = ctx.createLinearGradient(mx, my, mx, my + modalH);
  grad.addColorStop(0, isWin ? '#291a10' : '#121d33');
  grad.addColorStop(1, '#0b101b');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = isWin ? '#fbbf24' : '#60a5fa';
  ctx.stroke();

  drawHeroEmblem(ctx, isWin ? 'player' : 'opponent', VIEWPORT.width / 2, my + 62, 34);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isWin ? '#fde68a' : '#93c5fd';
  ctx.font = 'bold 46px "Liberation Serif", Georgia, serif';
  ctx.fillText(isWin ? 'VICTORY!' : 'DEFEAT', VIEWPORT.width / 2, my + 128);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '18px "Liberation Sans", sans-serif';
  ctx.fillText(
    isWin
      ? 'The Cartographer outmaneuvered — the duel is yours!'
      : 'Lost to the rising tide — The Cartographer claims the table.',
    VIEWPORT.width / 2,
    my + 168,
  );

  // 4-Stat Grid
  const stats = [
    { label: 'TURNS', value: String(state.turn) },
    { label: 'DAMAGE DEALT', value: String(state.player.damageDealt) },
    { label: 'COMBOS', value: String(state.player.combosCount) },
    { label: 'CARDS PLAYED', value: String(state.player.cardsPlayed) },
  ];
  const tileW = 136;
  const tileGap = 16;
  const rowX = VIEWPORT.width / 2 - (tileW * 4 + tileGap * 3) / 2;
  stats.forEach((stat, idx) => {
    const tx = rowX + idx * (tileW + tileGap);
    const ty = my + 204;
    roundRectPath(ctx, tx, ty, tileW, 96, 12);
    ctx.fillStyle = 'rgba(10, 15, 25, 0.85)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = isWin ? 'rgba(251, 191, 36, 0.45)' : 'rgba(96, 165, 250, 0.45)';
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px "Liberation Sans", sans-serif';
    ctx.fillText(stat.label, tx + tileW / 2, ty + 28);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px "Liberation Sans", sans-serif';
    ctx.fillText(stat.value, tx + tileW / 2, ty + 64);
  });

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 15px "Liberation Sans", sans-serif';
  ctx.fillText(
    `Remaining Life — You: ${state.player.life}/30   |   Cartographer: ${state.opponent.life}/30`,
    VIEWPORT.width / 2,
    my + 328,
  );

  const againRect = { x: VIEWPORT.width / 2 - 220, y: my + 356, w: 220, h: 58 };
  const titleRect = { x: VIEWPORT.width / 2 + 20, y: my + 356, w: 200, h: 58 };
  hitboxes.playAgainBtn = againRect;
  hitboxes.titleBtn = titleRect;

  drawButton(ctx, againRect, 'PLAY AGAIN', '[SPACE / R]', {
    fillTop: isWin ? '#eb932a' : '#2563eb',
    fillBottom: isWin ? '#9e4e0e' : '#1e3a8a',
    border: isWin ? '#ffe5a3' : '#93c5fd',
    fontSize: 20,
  });
  drawButton(ctx, titleRect, 'TITLE SCREEN', null, {
    fillTop: '#293548',
    fillBottom: '#161f2e',
    border: '#64748b',
    fontSize: 17,
  });

  ctx.restore();
}

function drawHelpOverlay(ctx, hitboxes) {
  ctx.save();
  ctx.fillStyle = 'rgba(5, 8, 14, 0.78)';
  ctx.fillRect(0, 0, VIEWPORT.width, VIEWPORT.height);

  const mw = 740;
  const mh = 490;
  const mx = (VIEWPORT.width - mw) / 2;
  const my = (VIEWPORT.height - mh) / 2;

  roundRectPath(ctx, mx, my, mw, mh, 18);
  ctx.fillStyle = '#111929';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#e2c07d';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 28px "Liberation Serif", Georgia, serif';
  ctx.fillText('DUELIST CODEX & CONTROLS', VIEWPORT.width / 2, my + 42);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '15px "Liberation Sans", sans-serif';
  const rules = [
    '• Objective: Drop The Cartographer from 30 Life to 0 before your own Life hits 0.',
    '• Energy & Cards: Start at 3 Energy on Turn 1 (+1 max each turn, up to 8). Draw 2 cards per turn.',
    '• Shield: Absorbs incoming damage through your opponent’s turn; clears when your next turn begins.',
    '• Suit Resonance: Play 2 cards of the same suit in a single turn to unlock its Resonance bonus!',
    '• Controls: Click cards or press 1–7 to play | Space/Enter to End Turn | M Mute | R New Duel | H/Esc Close.',
  ];
  rules.forEach((line, i) => {
    ctx.fillText(line, mx + 34, my + 90 + i * 32);
  });

  SUIT_ORDER.forEach((suitId, idx) => {
    const suit = SUITS[suitId];
    const rowY = my + 258 + idx * 42;
    drawSuitGlyph(ctx, suitId, mx + 52, rowY, 13);
    ctx.fillStyle = suit.bright;
    ctx.font = 'bold 15px "Liberation Sans", sans-serif';
    ctx.fillText(`${suit.name} (${suit.shape}):`, mx + 80, rowY);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '15px "Liberation Sans", sans-serif';
    ctx.fillText(suit.comboSummary, mx + 240, rowY);
  });

  const closeRect = { x: VIEWPORT.width / 2 - 110, y: my + mh - 64, w: 220, h: 46 };
  hitboxes.closeHelpBtn = closeRect;
  drawButton(ctx, closeRect, 'CLOSE [H / ESC]', null, {
    fillTop: '#d98a2b',
    fillBottom: '#945011',
    border: '#ffd88a',
    fontSize: 16,
  });
  ctx.restore();
}

export function renderScene(ctx, state, fx, hitboxes, muted) {
  hitboxes.playBtn = null;
  hitboxes.endTurnBtn = null;
  hitboxes.playAgainBtn = null;
  hitboxes.titleBtn = null;
  hitboxes.helpBtn = null;
  hitboxes.muteBtn = null;
  hitboxes.restartBtn = null;
  hitboxes.closeHelpBtn = null;
  hitboxes.handCards = [];

  ctx.save();
  if (fx.shakeTime > 0 && fx.shakePower > 0) {
    const dx = (Math.random() - 0.5) * fx.shakePower * 2;
    const dy = (Math.random() - 0.5) * fx.shakePower * 2;
    ctx.translate(dx, dy);
  }

  if (state.screen === 'title') {
    drawTitleScreen(ctx, hitboxes, fx.elapsed);
  } else {
    drawTableBackdrop(ctx);
    const intent = computeOpponentIntent(state);
    drawHeroPlate(ctx, state.opponent, 'opponent', LAYOUT.oppPlateY, LAYOUT.oppPlateH, intent);
    drawCombatLog(ctx, state);
    drawHeroPlate(ctx, state.player, 'player', LAYOUT.playerPlateY, LAYOUT.playerPlateH);
    drawArena(ctx, state, fx, hitboxes);
    drawRightSidebar(ctx, state, hitboxes, muted);
    drawEffects(ctx, fx);

    if (state.screen === 'victory' || state.screen === 'defeat') {
      drawEndModal(ctx, state, hitboxes);
      drawEffects(ctx, fx);
    }
    if (state.helpOpen) {
      drawHelpOverlay(ctx, hitboxes);
    }
  }

  ctx.restore();
}
