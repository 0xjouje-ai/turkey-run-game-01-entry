// Gobble Dash — sprites: every character and prop drawn with canvas paths.
// One job: original Thanksgiving art, no images, no copied characters.
import { PALETTE, VIEW } from './config.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r, color);
}

// The hero: a plump brown turkey with a fanned tail, mid-stride.
// x, y = ground position (feet). runPhase drives the legs; facing always right.
export function drawTurkey(ctx, x, y, runPhase, { jumping = false, hiding = false, blink = false } = {}) {
  ctx.save();
  ctx.translate(x, y);
  if (hiding) ctx.globalAlpha = 0.92;

  // Fanned tail feathers behind the body.
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-26, -34);
    ctx.rotate(i * 0.34);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.turkeyTail : PALETTE.turkeyFeather;
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.ellipse(0, -46, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs: two orange sticks that scissor while running, tucked when jumping.
  const legSwing = jumping ? 0.5 : Math.sin(runPhase) * 0.55;
  ctx.strokeStyle = '#f2a541';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 6, -16);
    const lift = jumping ? -14 : Math.max(0, Math.sin(runPhase + (side > 0 ? Math.PI : 0))) * -10;
    ctx.lineTo(side * 6 + legSwing * 14 * side, lift);
    ctx.stroke();
  }

  // Plump body.
  ellipse(ctx, 0, -38, 30, 26, PALETTE.turkeyBody);
  // Wing that flaps a little as it runs.
  const flap = jumping ? -0.5 : Math.sin(runPhase * 2) * 0.16;
  ctx.save();
  ctx.translate(-4, -38);
  ctx.rotate(flap);
  ellipse(ctx, -6, 0, 18, 11, PALETTE.turkeyWing);
  ctx.restore();

  // Neck and head, bobbing with the run.
  const bob = jumping ? -4 : Math.sin(runPhase * 2) * 2;
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.fillRect(20, -72 + bob, 9, 26);
  circle(ctx, 26, -76 + bob, 13, PALETTE.turkeyHead);
  // Beak, wattle and a worried eye.
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(36, -78 + bob);
  ctx.lineTo(50, -73 + bob);
  ctx.lineTo(36, -69 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(33, -66 + bob, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  if (blink) {
    ctx.strokeStyle = '#2b1808';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, -80 + bob);
    ctx.lineTo(30, -80 + bob);
    ctx.stroke();
  } else {
    circle(ctx, 28, -80 + bob, 3.4, '#fff');
    circle(ctx, 29, -80 + bob, 1.8, '#2b1808');
  }
  ctx.restore();
}

// The farmer: tall, red-cheeked, straw hat, overalls, arms pumping.
// x, y = ground position. huntPhase drives his stride; searchMode slows him.
export function drawFarmer(ctx, x, y, huntPhase, { searching = false, angry = false } = {}) {
  ctx.save();
  ctx.translate(x, y);
  const stride = searching ? Math.sin(huntPhase * 0.6) * 0.3 : Math.sin(huntPhase) * 0.6;

  // Legs in blue overalls.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 5, -34);
    ctx.lineTo(side * 5 + stride * 16 * side, 0);
    ctx.stroke();
  }
  // Torso: blue shirt, overalls bib, red braces.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-14, -72, 28, 40);
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-12, -58, 24, 26);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-9, -72, 4, 16);
  ctx.fillRect(5, -72, 4, 16);
  // Arms pumping forward, reaching for the turkey.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(10, -64);
  ctx.lineTo(30 + stride * 8, -52 + (angry ? -6 : 0));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-10, -64);
  ctx.lineTo(-26 - stride * 8, -50);
  ctx.stroke();
  // Hands.
  circle(ctx, 31 + stride * 8, -52 + (angry ? -6 : 0), 5, PALETTE.farmerSkin);
  circle(ctx, -27 - stride * 8, -50, 5, PALETTE.farmerSkin);
  // Head: skin, white beard, moustache, angry brows, straw hat.
  circle(ctx, 0, -86, 15, PALETTE.farmerSkin);
  circle(ctx, -11, -82, 4, '#e07a5f');
  circle(ctx, 11, -82, 4, '#e07a5f');
  ctx.fillStyle = PALETTE.farmerBeard;
  ctx.beginPath();
  ctx.ellipse(0, -74, 11, 8, 0, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = '#2b1808';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, -94);
  ctx.lineTo(-2, angry ? -90 : -93);
  ctx.moveTo(8, -94);
  ctx.lineTo(2, angry ? -90 : -93);
  ctx.stroke();
  circle(ctx, -6, -88, 2, '#2b1808');
  circle(ctx, 6, -88, 2, '#2b1808');
  // Straw hat with a red band.
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -98, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -102, 12, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-12, -102, 24, 4);
  ctx.restore();
}

// A haystack the turkey can hide in: a golden mound with a dark doorway of straw.
export function drawHaystack(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.hayDark;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w / 2, y - h * 1.5, x + w, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.hay;
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const px = x + w * t;
    const py = y - Math.sin(t * Math.PI) * h * 0.9;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + 8, py - 12);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(43,24,8,0.35)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - 6, w * 0.22, 10, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawFence(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.fence;
  ctx.fillRect(x, y - h, 8, h);
  ctx.fillRect(x + w - 8, y - h, 8, h);
  ctx.fillRect(x, y - h + 8, w, 9);
  ctx.fillRect(x, y - h * 0.55, w, 9);
}

export function drawHayBale(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.hay;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hayDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - h / 2, w / 2 - 8, h / 2 - 8, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawPumpkin(ctx, x, y, r) {
  ctx.fillStyle = '#e8722a';
  ctx.beginPath();
  ctx.ellipse(x, y - r, r, r * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b9541a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.9);
  ctx.lineTo(x, y - r * 0.1);
  ctx.stroke();
  ctx.fillStyle = '#5d8a3c';
  ctx.fillRect(x - 3, y - r * 2.1, 6, 10);
}

export function drawCrate(ctx, x, y, w, h) {
  ctx.fillStyle = '#a8763e';
  ctx.fillRect(x, y - h, w, h);
  ctx.strokeStyle = '#7a5326';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y - h + 2, w - 4, h - 4);
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x + w, y);
  ctx.moveTo(x + w, y - h);
  ctx.lineTo(x, y);
  ctx.stroke();
}

export function drawPitchfork(ctx, x, y, h) {
  ctx.strokeStyle = '#8f97a3';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h);
  ctx.stroke();
  for (const dx of [-9, 0, 9]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - h - 16);
    ctx.lineTo(x + dx, y - h + 2);
    ctx.stroke();
  }
}

// The oven: a black box with a glowing door and a jet of flame when it fires.
export function drawOven(ctx, x, y, w, h, flameOn, flamePhase) {
  ctx.fillStyle = PALETTE.oven;
  ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = '#2e2e34';
  ctx.fillRect(x + 8, y - h + 8, w - 16, h * 0.45);
  const glow = flameOn ? 0.9 : 0.35;
  ctx.fillStyle = `rgba(255, 123, 36, ${glow})`;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - h + 8 + h * 0.22, (w - 28) / 2, h * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#dfe6ee';
  for (let i = 0; i < 3; i++) circle(ctx, x + 16 + i * 14, y - 12, 4, '#dfe6ee');
  if (flameOn) {
    ctx.fillStyle = PALETTE.ovenFire;
    ctx.beginPath();
    const fh = 34 + Math.sin(flamePhase * 14) * 10;
    ctx.moveTo(x + w / 2 - 22, y - h);
    ctx.quadraticCurveTo(x + w / 2, y - h - fh, x + w / 2 + 22, y - h);
    ctx.closePath();
    ctx.fill();
  }
}

// The carving knife: a big cleaver hanging from a ceiling rail. Its blade
// tip hangs at cleaverY (150 = tucked at the rail, groundY = stuck in the
// board). A dark mark on the floor shows where it will land.
export function drawKnife(ctx, x, cleaverY, state) {
  // Telegraph: a dark chop-mark on the floor while it hangs above.
  if (state === 'armed' || state === 'dropping') {
    ctx.fillStyle = 'rgba(43, 24, 8, 0.35)';
    ctx.beginPath();
    ctx.ellipse(x, VIEW.groundY + 4, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const railY = 110;
  const handleY = cleaverY - 120;
  // Rail and chain from the ceiling down to the handle.
  ctx.fillStyle = '#5b2d1e';
  ctx.fillRect(x - 60, railY - 8, 120, 10);
  ctx.strokeStyle = '#8f97a3';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, railY);
  ctx.lineTo(x, handleY);
  ctx.stroke();
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(x - 8, handleY, 16, 30);
  ctx.fillStyle = PALETTE.knife;
  ctx.beginPath();
  ctx.moveTo(x - 11, handleY + 30);
  ctx.lineTo(x + 11, handleY + 30);
  ctx.lineTo(x, cleaverY);
  ctx.closePath();
  ctx.fill();
  // A glint on the blade.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 4, handleY + 40);
  ctx.lineTo(x - 2, cleaverY - 14);
  ctx.stroke();
}

export function drawPot(ctx, x, y, w, h, bubbling) {
  ctx.fillStyle = '#3d3d46';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - h, w / 2, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x, y - h, w, h - 6);
  ctx.fillStyle = bubbling ? '#ff9f1c' : '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - h, w / 2 - 6, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  if (bubbling) {
    ctx.fillStyle = '#ffd23f';
    circle(ctx, x + w * 0.3, y - h - 8, 4, '#ffd23f');
    circle(ctx, x + w * 0.65, y - h - 13, 5, '#ffd23f');
  }
}

// A corn kernel: golden, worth points. Golden ones are worth five times as much.
export function drawCorn(ctx, x, y, golden, bobPhase) {
  const bob = Math.sin(bobPhase) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(bobPhase * 0.7) * 0.2);
  ctx.fillStyle = golden ? PALETTE.goldenCorn : PALETTE.corn;
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = golden ? '#c96a00' : '#c9a227';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 4, -9);
    ctx.lineTo(i * 4, 9);
    ctx.stroke();
  }
  if (golden) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(3, -12);
    ctx.lineTo(-3, -12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// The forest gate at the end of the run: two pines and a wooden arch.
export function drawForestGate(ctx, x, y) {
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(x - 8, y - 190, 16, 190);
  ctx.fillRect(x + 180, y - 190, 16, 190);
  ctx.fillRect(x - 8, y - 200, 204, 18);
  ctx.fillStyle = '#2f6b2f';
  for (const px of [-60, 250]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(px - 46 + i * 12, y - 60 - i * 48);
      ctx.lineTo(px, y - 130 - i * 48);
      ctx.lineTo(px + 46 - i * 12, y - 60 - i * 48);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#5d3a1e';
    ctx.fillRect(px - 7, y - 62, 14, 62);
    ctx.fillStyle = '#2f6b2f';
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', x + 94, y - 214);
}
