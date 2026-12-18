// Particles, floating combat popups, screen shake, and smooth card tweens.

import { SUITS } from './config.js';

export function createEffectsState() {
  return {
    particles: [],
    popups: [],
    cardPulses: new Map(),
    shakeTime: 0,
    shakePower: 0,
    flashTime: 0,
    flashColor: '#ff6b2b',
    elapsed: 0,
    celebrating: null,
  };
}

export function spawnParticles(fx, x, y, color, count = 16, speed = 150) {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const vel = speed * (0.45 + Math.random() * 0.75);
    fx.particles.push({
      x,
      y,
      vx: Math.cos(angle) * vel,
      vy: Math.sin(angle) * vel - 30,
      size: 2.5 + Math.random() * 4,
      life: 0.45 + Math.random() * 0.45,
      maxLife: 0.9,
      color,
      gravity: 160,
    });
  }
}

export function spawnPopup(fx, x, y, text, color) {
  fx.popups.push({
    x,
    y,
    vy: -46,
    text,
    color,
    life: 1.05,
    maxLife: 1.05,
  });
}

export function triggerShake(fx, power = 7, duration = 0.22) {
  fx.shakePower = Math.max(fx.shakePower, power);
  fx.shakeTime = Math.max(fx.shakeTime, duration);
}

export function triggerOutcomeParticles(fx, mode) {
  fx.celebrating = mode;
}

export function recordCardPlayEffects(fx, events) {
  const suitColor = SUITS[events.card.suit].primary;
  const targetY = events.enemyKey === 'opponent' ? 120 : 580;
  const actorY = events.sideKey === 'player' ? 580 : 120;
  const plateX = 140;
  fx.cardPulses.set(events.card.uid, 0.28);

  if (events.damage.total > 0) {
    spawnParticles(fx, plateX, targetY, suitColor, events.damage.total >= 6 ? 24 : 14, 175);
    spawnPopup(fx, plateX + 18, targetY - 12, `-${events.damage.total} DMG`, '#ff7c4d');
    if (events.damage.total >= 5) triggerShake(fx, events.damage.total >= 8 ? 10 : 6, 0.24);
  }
  if (events.shield > 0) {
    spawnParticles(fx, plateX, actorY, '#a78bfa', 12, 115);
    spawnPopup(fx, plateX - 24, actorY - 18, `+${events.shield} SHD`, '#c4b5fd');
  }
  if (events.heal > 0) {
    spawnParticles(fx, plateX, actorY, '#2fd178', 12, 115);
    spawnPopup(fx, plateX + 36, actorY - 18, `+${events.heal} HP`, '#6ee7b7');
  }
  if (events.combo) {
    spawnParticles(fx, 660, 300, events.combo.bright, 28, 220);
    spawnPopup(fx, 660, 275, `${events.combo.comboTitle}!`, events.combo.bright);
    triggerShake(fx, 5, 0.18);
  }
}

export function updateEffects(fx, dt) {
  fx.elapsed += dt;
  if (fx.shakeTime > 0) {
    fx.shakeTime = Math.max(0, fx.shakeTime - dt);
    if (fx.shakeTime === 0) fx.shakePower = 0;
  }

  if (fx.celebrating && fx.particles.length < 70 && Math.random() < dt * 28) {
    const palette = fx.celebrating === 'victory'
      ? ['#ffb067', '#ff6b2b', '#ffd166', '#89f2b6']
      : ['#2da9ff', '#a78bfa', '#64748b'];
    const color = palette[Math.floor(Math.random() * palette.length)];
    fx.particles.push({
      x: 160 + Math.random() * 960,
      y: fx.celebrating === 'victory' ? -10 : 80 + Math.random() * 500,
      vx: (Math.random() - 0.5) * 65,
      vy: fx.celebrating === 'victory' ? 85 + Math.random() * 95 : 25 + Math.random() * 55,
      size: 3 + Math.random() * 4.5,
      life: 2.2,
      maxLife: 2.2,
      color,
      gravity: 12,
    });
  }

  for (const [uid, remaining] of fx.cardPulses.entries()) {
    const next = remaining - dt;
    if (next <= 0) fx.cardPulses.delete(uid);
    else fx.cardPulses.set(uid, next);
  }

  for (let i = fx.particles.length - 1; i >= 0; i -= 1) {
    const p = fx.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    p.life -= dt;
    if (p.life <= 0) fx.particles.splice(i, 1);
  }

  for (let i = fx.popups.length - 1; i >= 0; i -= 1) {
    const pop = fx.popups[i];
    pop.y += pop.vy * dt;
    pop.life -= dt;
    if (pop.life <= 0) fx.popups.splice(i, 1);
  }
}

export function drawEffects(ctx, fx) {
  for (const p of fx.particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const pop of fx.popups) {
    const alpha = Math.max(0, Math.min(1, pop.life / pop.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 22px "Liberation Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(8, 11, 18, 0.9)';
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}
