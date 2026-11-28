// Every picture in the game, drawn with the canvas alone: the turkey,
// the farmer, the oven, the carving knife and the farm, barn and
// kitchen they run through. No images, no fonts from the network; the
// only text is drawn with the system's own fonts.

import { GROUND_Y, PALETTE, VIEW } from './config.js';

/** The turkey: a brown body, a fanned tail, a red wattle, mid-stride. */
export function drawTurkey(ctx, x, y, width, height, runPhase, sliding) {
  const bodyY = y + height * 0.55;
  const bodyRx = width * 0.42;
  const bodyRy = height * (sliding ? 0.3 : 0.42);
  // The fanned tail, five feathers.
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i++) {
    const angle = -Math.PI / 2 + i * 0.32;
    const tx = x + width * 0.16 + Math.cos(angle) * width * 0.42;
    const ty = bodyY - height * 0.2 + Math.sin(angle) * height * 0.5;
    ctx.beginPath();
    ctx.ellipse(tx, ty, width * 0.09, height * 0.3, angle + Math.PI / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // The body.
  ctx.fillStyle = '#6b4226';
  ctx.beginPath();
  ctx.ellipse(x + width * 0.5, bodyY, bodyRx, bodyRy, 0, 0, Math.PI * 2);
  ctx.fill();
  // The wing.
  ctx.fillStyle = '#4e2e18';
  ctx.beginPath();
  ctx.ellipse(x + width * 0.48, bodyY + height * 0.02, width * 0.24, height * 0.2, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // The head and beak, at the front.
  const headX = x + width * 0.86;
  const headY = y + height * (sliding ? 0.42 : 0.18);
  ctx.fillStyle = '#6b4226';
  ctx.beginPath();
  ctx.arc(headX, headY, width * 0.16, 0, Math.PI * 2);
  ctx.fill();
  // The wattle.
  ctx.fillStyle = PALETTE.red;
  ctx.beginPath();
  ctx.ellipse(headX + width * 0.06, headY + height * 0.16, width * 0.05, height * 0.1, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // The beak.
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(headX + width * 0.1, headY - height * 0.04);
  ctx.lineTo(headX + width * 0.3, headY + height * 0.02);
  ctx.lineTo(headX + width * 0.1, headY + height * 0.08);
  ctx.closePath();
  ctx.fill();
  // The eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(headX + width * 0.05, headY - height * 0.05, width * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(headX + width * 0.06, headY - height * 0.05, width * 0.022, 0, Math.PI * 2);
  ctx.fill();
  // The legs, alternating with the run.
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const step = Math.sin(runPhase) * width * 0.12;
  ctx.beginPath();
  ctx.moveTo(x + width * 0.4, bodyY + bodyRy * 0.8);
  ctx.lineTo(x + width * 0.4 + step, y + height);
  ctx.moveTo(x + width * 0.58, bodyY + bodyRy * 0.8);
  ctx.lineTo(x + width * 0.58 - step, y + height);
  ctx.stroke();
}

/** The farmer: overalls, a straw hat, an angry stride, chasing from the left. */
export function drawFarmer(ctx, x, y, width, height, runPhase, searching) {
  const step = Math.sin(runPhase) * width * 0.14;
  // The legs.
  ctx.strokeStyle = '#3b4a6b';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + width * 0.4, y + height * 0.55);
  ctx.lineTo(x + width * 0.4 + step, y + height);
  ctx.moveTo(x + width * 0.6, y + height * 0.55);
  ctx.lineTo(x + width * 0.6 - step, y + height);
  ctx.stroke();
  // The overalls.
  ctx.fillStyle = '#3b4a6b';
  ctx.fillRect(x + width * 0.28, y + height * 0.34, width * 0.44, height * 0.26);
  // The shirt.
  ctx.fillStyle = '#c94f32';
  ctx.fillRect(x + width * 0.26, y + height * 0.22, width * 0.48, height * 0.18);
  // The arms, reaching forward when chasing, shading his eyes when searching.
  ctx.strokeStyle = '#c94f32';
  ctx.lineWidth = 10;
  ctx.beginPath();
  if (searching) {
    ctx.moveTo(x + width * 0.7, y + height * 0.26);
    ctx.lineTo(x + width * 0.86, y + height * 0.08);
  } else {
    ctx.moveTo(x + width * 0.7, y + height * 0.26);
    ctx.lineTo(x + width * 0.95, y + height * 0.34);
    ctx.moveTo(x + width * 0.3, y + height * 0.26);
    ctx.lineTo(x + width * 0.55, y + height * 0.34);
  }
  ctx.stroke();
  // The head.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x + width * 0.5, y + height * 0.12, width * 0.17, 0, Math.PI * 2);
  ctx.fill();
  // The moustache.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x + width * 0.38, y + height * 0.15, width * 0.24, height * 0.03);
  // The straw hat.
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(x + width * 0.5, y + height * 0.05, width * 0.3, height * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + width * 0.36, y - height * 0.04, width * 0.28, height * 0.09);
}

/** A corn cob: golden kernels on a green husk, worth points and a metre of gap. */
export function drawCorn(ctx, x, y, size, bob) {
  const cy = y + Math.sin(bob) * 4;
  ctx.fillStyle = '#3f7a34';
  ctx.beginPath();
  ctx.ellipse(x + size * 0.5, cy + size * 0.55, size * 0.34, size * 0.16, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.ellipse(x + size * 0.5, cy + size * 0.4, size * 0.3, size * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d99a06';
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.beginPath();
      ctx.arc(x + size * (0.32 + col * 0.18), cy + size * (0.2 + row * 0.2), size * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** A wooden fence to jump: two rails and two posts. */
export function drawFence(ctx, x, y, width, height) {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x, y + height * 0.55, width * 0.1, height * 0.45);
  ctx.fillRect(x + width * 0.9, y + height * 0.55, width * 0.1, height * 0.45);
  ctx.fillStyle = '#9c6b3f';
  ctx.fillRect(x, y + height * 0.15, width, height * 0.12);
  ctx.fillRect(x, y + height * 0.45, width, height * 0.12);
}

/** A hay bale to jump, and a haystack to hide in: golden, round, strawy. */
export function drawHay(ctx, x, y, width, height, stack) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(x + width * 0.5, y + height * 0.55, width * 0.5, height * (stack ? 0.45 : 0.32), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b9822e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + width * 0.5 + i * width * 0.14, y + height * 0.2);
    ctx.lineTo(x + width * 0.5 + i * width * 0.18, y + height * 0.85);
    ctx.stroke();
  }
  if (stack) {
    ctx.fillStyle = '#c98f2e';
    ctx.beginPath();
    ctx.moveTo(x + width * 0.1, y + height * 0.55);
    ctx.lineTo(x + width * 0.5, y - height * 0.1);
    ctx.lineTo(x + width * 0.9, y + height * 0.55);
    ctx.closePath();
    ctx.fill();
  }
}

/** A low beam to slide under. */
export function drawBeam(ctx, x, y, width, height) {
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x, y, width, height * 0.3);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x, y + height * 0.3, width, height * 0.08);
  ctx.fillStyle = '#8a5a34';
  ctx.fillRect(x + width * 0.06, y + height * 0.38, width * 0.08, height * 0.62);
  ctx.fillRect(x + width * 0.86, y + height * 0.38, width * 0.08, height * 0.62);
}

/** A pitchfork stuck in the ground to jump. */
export function drawPitchfork(ctx, x, y, width, height) {
  ctx.strokeStyle = '#8f8f8f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + width * 0.5, y + height * 0.35);
  ctx.lineTo(x + width * 0.5, y + height);
  ctx.stroke();
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + width * (0.5 + i * 0.2), y + height * 0.35);
    ctx.lineTo(x + width * (0.5 + i * 0.2), y);
    ctx.stroke();
  }
}

/** A hot oven to jump: black, glowing, with a round window. */
export function drawOven(ctx, x, y, width, height, flicker) {
  ctx.fillStyle = '#232323';
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(x + width * 0.08, y + height * 0.08, width * 0.84, height * 0.84);
  const glow = 0.55 + Math.sin(flicker) * 0.25;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + glow * 60)}, 20, ${glow})`;
  ctx.beginPath();
  ctx.arc(x + width * 0.5, y + height * 0.42, width * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9c9c9';
  ctx.fillRect(x + width * 0.15, y + height * 0.78, width * 0.7, height * 0.06);
  ctx.fillStyle = '#e2701d';
  ctx.font = `bold ${Math.floor(height * 0.14)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + width * 0.5, y - height * 0.06);
}

/** A carving knife, swinging from above: time the jump under it. */
export function drawKnife(ctx, x, y, width, height, angle) {
  ctx.save();
  ctx.translate(x + width * 0.5, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#c9c9c9';
  ctx.beginPath();
  ctx.moveTo(-width * 0.1, height * 0.15);
  ctx.lineTo(width * 0.1, height * 0.15);
  ctx.lineTo(width * 0.06, height);
  ctx.lineTo(-width * 0.02, height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-width * 0.12, 0, width * 0.24, height * 0.16);
  ctx.restore();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.arc(x + width * 0.5, y, width * 0.08, 0, Math.PI * 2);
  ctx.fill();
}

/** A cooking pot to jump, steam curling from it. */
export function drawPot(ctx, x, y, width, height, phase) {
  ctx.fillStyle = '#4a4a55';
  ctx.beginPath();
  ctx.ellipse(x + width * 0.5, y + height * 0.6, width * 0.5, height * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6a6a78';
  ctx.fillRect(x + width * 0.05, y + height * 0.3, width * 0.9, height * 0.3);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + width * 0.35, y + height * 0.25);
  ctx.quadraticCurveTo(x + width * (0.35 + Math.sin(phase) * 0.08), y - height * 0.1, x + width * 0.5, y - height * 0.2);
  ctx.stroke();
}

/** The farmyard, barn and kitchen rolling past behind the run. */
export function drawBackground(ctx, stage, offset, time) {
  ctx.fillStyle = stage.sky;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  // The sun, and a cloud drifting.
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.arc(1080 - (offset * 0.02) % 120, 90, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const cloudX = 200 - (offset * 0.05) % 1400;
  ctx.beginPath();
  ctx.ellipse(cloudX, 120, 90, 26, 0, 0, Math.PI * 2);
  ctx.ellipse(cloudX + 60, 132, 70, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // The far scenery: a farmhouse, a barn, or a kitchen window, by stage.
  ctx.fillStyle = stage.grass;
  if (stage.name === 'The Farmyard') {
    drawFarmhouse(ctx, 900 - (offset * 0.15) % 1500, 380);
  } else if (stage.name === 'The Barn') {
    drawBarn(ctx, 900 - (offset * 0.15) % 1500, 360);
  } else {
    drawKitchenWindow(ctx, 900 - (offset * 0.15) % 1500, 360);
  }
  // The ground and the grass tufts.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 14);
  ctx.strokeStyle = stage.grass;
  ctx.lineWidth = 3;
  for (let i = 0; i < 24; i++) {
    const gx = (i * 137 - offset * 0.6) % (VIEW.width + 100);
    const x = gx < 0 ? gx + VIEW.width + 100 : gx;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 40);
    ctx.lineTo(x + 6, GROUND_Y + 22);
    ctx.stroke();
  }
  void time;
}

function drawFarmhouse(ctx, x, y) {
  ctx.fillStyle = '#fff6e3';
  ctx.fillRect(x, y, 220, 140);
  ctx.fillStyle = PALETTE.red;
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.lineTo(x + 110, y - 70);
  ctx.lineTo(x + 240, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#233246';
  ctx.fillRect(x + 30, y + 50, 40, 50);
  ctx.fillRect(x + 150, y + 50, 40, 50);
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(x + 90, y + 60, 40, 80);
}

function drawBarn(ctx, x, y) {
  ctx.fillStyle = '#a63d2a';
  ctx.fillRect(x, y, 240, 160);
  ctx.fillStyle = '#7a2b1d';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 120, y - 80);
  ctx.lineTo(x + 240, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff6e3';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 120, y + 20);
  ctx.lineTo(x + 120, y + 160);
  ctx.moveTo(x + 40, y + 90);
  ctx.lineTo(x + 200, y + 90);
  ctx.stroke();
}

function drawKitchenWindow(ctx, x, y) {
  ctx.fillStyle = '#fff6e3';
  ctx.fillRect(x, y, 220, 150);
  ctx.fillStyle = '#9fc6e8';
  ctx.fillRect(x + 30, y + 30, 160, 90);
  ctx.strokeStyle = '#6b4226';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 110, y + 30);
  ctx.lineTo(x + 110, y + 120);
  ctx.moveTo(x + 30, y + 75);
  ctx.lineTo(x + 190, y + 75);
  ctx.stroke();
}
