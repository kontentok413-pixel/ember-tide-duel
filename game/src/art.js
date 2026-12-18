// Procedural vector card art, distinct suit glyphs, card backs, and hero medallions.

import { SUITS } from './config.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Draw one of the 4 suit glyphs, distinct in both colour and silhouette.
 */
export function drawSuitGlyph(ctx, suitId, cx, cy, r) {
  const suit = SUITS[suitId];
  ctx.save();
  ctx.translate(cx, cy);

  if (suitId === 'ember') {
    // Flame silhouette
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.bezierCurveTo(r * 0.65, -r * 0.45, r * 0.95, r * 0.15, r * 0.62, r * 0.68);
    ctx.bezierCurveTo(r * 0.35, r * 1.02, -r * 0.35, r * 1.02, -r * 0.62, r * 0.68);
    ctx.bezierCurveTo(-r * 0.95, r * 0.15, -r * 0.55, -r * 0.25, -r * 0.22, -r * 0.52);
    ctx.bezierCurveTo(-r * 0.22, -r * 0.2, -r * 0.06, -r * 0.55, 0, -r);
    ctx.closePath();
    ctx.fillStyle = suit.primary;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#ffd6b0';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -r * 0.25);
    ctx.bezierCurveTo(r * 0.32, r * 0.1, r * 0.36, r * 0.58, 0, r * 0.72);
    ctx.bezierCurveTo(-r * 0.36, r * 0.58, -r * 0.32, r * 0.1, 0, -r * 0.25);
    ctx.fillStyle = '#ffe5b4';
    ctx.fill();
  } else if (suitId === 'tide') {
    // Curling wave crest silhouette
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, r * 0.55);
    ctx.bezierCurveTo(-r * 0.85, -r * 0.55, -r * 0.05, -r * 1.02, r * 0.62, -r * 0.62);
    ctx.bezierCurveTo(r * 0.92, -r * 0.42, r * 0.85, 0, r * 0.42, -r * 0.08);
    ctx.bezierCurveTo(r * 0.12, -r * 0.15, r * 0.22, -r * 0.42, r * 0.42, -r * 0.38);
    ctx.bezierCurveTo(r * 0.05, -r * 0.48, -r * 0.22, -r * 0.05, -r * 0.08, r * 0.28);
    ctx.bezierCurveTo(r * 0.15, r * 0.48, r * 0.55, r * 0.38, r * 0.85, r * 0.55);
    ctx.lineTo(r * 0.85, r * 0.82);
    ctx.lineTo(-r * 0.85, r * 0.82);
    ctx.closePath();
    ctx.fillStyle = suit.primary;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#bce6ff';
    ctx.stroke();
  } else if (suitId === 'leaf') {
    // Pointed botanical leaf silhouette
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.bezierCurveTo(r * 0.85, -r * 0.45, r * 0.88, r * 0.45, 0, r * 0.92);
    ctx.bezierCurveTo(-r * 0.88, r * 0.45, -r * 0.85, -r * 0.45, 0, -r);
    ctx.closePath();
    ctx.fillStyle = suit.primary;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#c8ffe0';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -r * 0.65);
    ctx.lineTo(0, r * 0.82);
    ctx.moveTo(0, -r * 0.12);
    ctx.lineTo(r * 0.38, -r * 0.35);
    ctx.moveTo(0, r * 0.25);
    ctx.lineTo(-r * 0.4, 0);
    ctx.strokeStyle = '#e7fff1';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else {
    // Faceted crystal diamond silhouette
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.78, -r * 0.12);
    ctx.lineTo(r * 0.48, r * 0.85);
    ctx.lineTo(-r * 0.48, r * 0.85);
    ctx.lineTo(-r * 0.78, -r * 0.12);
    ctx.closePath();
    ctx.fillStyle = suit.primary;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#efe7ff';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.24, -r * 0.12);
    ctx.lineTo(0, r * 0.85);
    ctx.lineTo(-r * 0.24, -r * 0.12);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.fill();
  }

  ctx.restore();
}

function drawArtMotif(ctx, card, cx, cy, w, h) {
  const suit = SUITS[card.suit];
  const r = Math.min(w, h) * 0.34;
  ctx.save();
  ctx.translate(cx, cy);

  // Atmospheric backdrop glow
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.max(w, h) * 0.56);
  glow.addColorStop(0, suit.primary);
  glow.addColorStop(0.55, suit.dark);
  glow.addColorStop(1, '#0c111b');
  ctx.fillStyle = glow;
  ctx.fillRect(-w / 2, -h / 2, w, h);

  // Subtle decorative ring
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, -2, r * 1.18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = suit.bright;
  ctx.fillStyle = suit.bright;
  ctx.lineWidth = 2.4;

  switch (card.artType) {
    case 'bolt':
    case 'spark': {
      ctx.beginPath();
      ctx.moveTo(r * 0.25, -r * 1.05);
      ctx.lineTo(-r * 0.45, r * 0.05);
      ctx.lineTo(r * 0.06, r * 0.05);
      ctx.lineTo(-r * 0.28, r * 0.98);
      ctx.lineTo(r * 0.52, -r * 0.15);
      ctx.lineTo(-r * 0.02, -r * 0.15);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'sun':
    case 'anvil': {
      ctx.beginPath();
      ctx.arc(0, -2, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i += 1) {
        const a = (Math.PI * 2 * i) / 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.72, -2 + Math.sin(a) * r * 0.72);
        ctx.lineTo(Math.cos(a) * r * 1.15, -2 + Math.sin(a) * r * 1.15);
        ctx.stroke();
      }
      break;
    }
    case 'ripple':
    case 'crest':
    case 'maelstrom': {
      for (let ring = 0; ring < 3; ring += 1) {
        ctx.beginPath();
        ctx.arc(0, -2, r * (0.4 + ring * 0.34), ring * 0.6, Math.PI * 1.55 + ring * 0.6);
        ctx.stroke();
      }
      drawSuitGlyph(ctx, 'tide', 0, -2, r * 0.55);
      break;
    }
    case 'scroll': {
      roundRectPath(ctx, -r * 0.78, -r * 0.62, r * 1.56, r * 1.15, 5);
      ctx.fillStyle = 'rgba(20, 42, 68, 0.85)';
      ctx.fill();
      ctx.stroke();
      for (let line = -1; line <= 1; line += 1) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.45, line * r * 0.28);
        ctx.lineTo(r * 0.45, line * r * 0.28);
        ctx.stroke();
      }
      break;
    }
    case 'sprout':
    case 'vine':
    case 'canopy':
    case 'lotus': {
      drawSuitGlyph(ctx, 'leaf', -r * 0.28, 2, r * 0.58);
      drawSuitGlyph(ctx, 'leaf', r * 0.3, -6, r * 0.48);
      break;
    }
    default: {
      // Stone shard / monolith / prism
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.02);
      ctx.lineTo(r * 0.65, 0);
      ctx.lineTo(0, r * 0.92);
      ctx.lineTo(-r * 0.65, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(167, 139, 250, 0.45)';
      ctx.fill();
      ctx.stroke();
      drawSuitGlyph(ctx, 'stone', 0, -2, r * 0.55);
      break;
    }
  }

  ctx.restore();
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const {
    playable = true,
    hovered = false,
    hotkey = null,
    compact = false,
  } = opts;
  const suit = SUITS[card.suit];

  ctx.save();
  if (!playable && !compact) ctx.globalAlpha = 0.56;

  // Drop shadow & playable highlight
  if (hovered) {
    ctx.shadowColor = suit.bright;
    ctx.shadowBlur = 22;
  } else if (playable && !compact) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
  }

  // Card body
  roundRectPath(ctx, x, y, w, h, 11);
  const bodyGrad = ctx.createLinearGradient(x, y, x, y + h);
  bodyGrad.addColorStop(0, suit.surface);
  bodyGrad.addColorStop(1, '#101521');
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = hovered ? 3 : playable ? 2 : 1.5;
  ctx.strokeStyle = hovered ? '#fff0c2' : playable ? suit.bright : '#434d63';
  ctx.stroke();

  // Inner subtle bevel
  roundRectPath(ctx, x + 4, y + 4, w - 8, h - 8, 8);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.stroke();

  // Art window
  const artX = x + 9;
  const artY = y + (compact ? 26 : 32);
  const artW = w - 18;
  const artH = compact ? 52 : 76;
  ctx.save();
  roundRectPath(ctx, artX, artY, artW, artH, 6);
  ctx.clip();
  drawArtMotif(ctx, card, artX + artW / 2, artY + artH / 2, artW, artH);
  ctx.restore();
  roundRectPath(ctx, artX, artY, artW, artH, 6);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.stroke();

  // Top-left Cost Orb
  const orbR = compact ? 13 : 15;
  const orbX = x + 16;
  const orbY = y + 16;
  ctx.beginPath();
  ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
  const orbGrad = ctx.createRadialGradient(orbX - 3, orbY - 4, 2, orbX, orbY, orbR);
  orbGrad.addColorStop(0, '#ffe89e');
  orbGrad.addColorStop(1, '#c97a16');
  ctx.fillStyle = orbGrad;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#fff5d1';
  ctx.stroke();

  ctx.fillStyle = '#14110b';
  ctx.font = `bold ${compact ? 15 : 18}px "Liberation Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card.cost), orbX, orbY + 1);

  // Top-right Suit Glyph badge
  const glyphX = x + w - 18;
  const glyphY = y + 16;
  ctx.beginPath();
  ctx.arc(glyphX, glyphY, compact ? 12 : 14, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10, 14, 23, 0.88)';
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = suit.primary;
  ctx.stroke();
  drawSuitGlyph(ctx, card.suit, glyphX, glyphY, compact ? 8 : 10);

  // Bold Power Value Pill (anchored on bottom of art window)
  const pillW = compact ? w - 22 : w - 28;
  const pillH = compact ? 22 : 24;
  const pillX = x + (w - pillW) / 2;
  const pillY = artY + artH - pillH / 2 + 2;
  roundRectPath(ctx, pillX, pillY, pillW, pillH, 10);
  ctx.fillStyle = '#0c111c';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = suit.primary;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${compact ? 13 : 15}px "Liberation Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.power, x + w / 2, pillY + pillH / 2 + 0.5);

  // Card Name
  const nameY = pillY + pillH + (compact ? 14 : 18);
  ctx.fillStyle = '#f8fafc';
  ctx.font = `bold ${compact ? 12 : 14}px "Liberation Serif", Georgia, serif`;
  ctx.fillText(card.name, x + w / 2, nameY);

  // Effect text for hand cards
  if (!compact) {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12.5px "Liberation Sans", sans-serif';
    const words = card.text.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (ctx.measureText(next).width > w - 20) {
        lines.push(current);
        current = word;
      } else {
        current = next;
      }
    }
    if (current) lines.push(current);
    lines.slice(0, 2).forEach((line, idx) => {
      ctx.fillText(line, x + w / 2, nameY + 19 + idx * 15);
    });
  }

  // Hotkey badge [1..7]
  if (hotkey !== null && !compact) {
    const tagW = 20;
    const tagH = 17;
    const tagX = x + w - tagW - 6;
    const tagY = y + h - tagH - 6;
    roundRectPath(ctx, tagX, tagY, tagW, tagH, 4);
    ctx.fillStyle = playable ? 'rgba(255, 224, 140, 0.2)' : 'rgba(148, 163, 184, 0.14)';
    ctx.fill();
    ctx.strokeStyle = playable ? '#ffd984' : '#64748b';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = playable ? '#ffeab0' : '#94a3b8';
    ctx.font = 'bold 11px "Liberation Mono", monospace';
    ctx.fillText(String(hotkey), tagX + tagW / 2, tagY + tagH / 2 + 0.5);
  }

  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 8);
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#18253d');
  grad.addColorStop(1, '#0d1524');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#c49b52';
  ctx.stroke();

  roundRectPath(ctx, x + 5, y + 5, w - 10, h - 10, 5);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(227, 193, 118, 0.45)';
  ctx.stroke();

  // Compass rose emblem in center
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = Math.min(w, h) * 0.28;
  ctx.strokeStyle = '#e5bd70';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 1.25);
  ctx.lineTo(cx + r * 0.28, cy);
  ctx.lineTo(cx, cy + r * 1.25);
  ctx.lineTo(cx - r * 0.28, cy);
  ctx.closePath();
  ctx.fillStyle = '#d4a656';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx - r * 1.25, cy);
  ctx.lineTo(cx, cy - r * 0.28);
  ctx.lineTo(cx + r * 1.25, cy);
  ctx.lineTo(cx, cy + r * 0.28);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawHeroEmblem(ctx, who, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const bg = ctx.createRadialGradient(cx, cy - r * 0.25, 4, cx, cy, r);
  if (who === 'player') {
    bg.addColorStop(0, '#ff8d4d');
    bg.addColorStop(0.65, '#662811');
    bg.addColorStop(1, '#24110b');
  } else {
    bg.addColorStop(0, '#38bdf8');
    bg.addColorStop(0.65, '#17375e');
    bg.addColorStop(1, '#0b1629');
  }
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = who === 'player' ? '#f6b365' : '#7dd3fc';
  ctx.stroke();

  if (who === 'player') {
    drawSuitGlyph(ctx, 'ember', cx, cy + 1, r * 0.54);
  } else {
    // Astrolabe compass emblem
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.68);
    ctx.lineTo(cx + r * 0.2, cy);
    ctx.lineTo(cx, cy + r * 0.68);
    ctx.lineTo(cx - r * 0.2, cy);
    ctx.closePath();
    ctx.fillStyle = '#e0f2fe';
    ctx.fill();
  }

  ctx.restore();
}
