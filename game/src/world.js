// Gobble Dash — the world: stages, distance, scenery and the forest gate.
// One job: where the run is, what the stage looks like, and when it ends.
import { STAGES, ESCAPE_DISTANCE, VIEW, PHYSICS } from './config.js';

export function stageFor(distance) {
  for (const stage of STAGES) {
    if (distance < stage.distanceEnd) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function stageIndexFor(distance) {
  return STAGES.findIndex((s) => distance < s.distanceEnd);
}

// Seeded RNG (mulberry32) so screenshot mode renders the same run every time.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class World {
  constructor(random) {
    this.random = random;
    this.reset();
  }

  reset() {
    this.distance = 0; // metres escaped
    this.speed = PHYSICS.runSpeed;
    this.clouds = [];
    for (let i = 0; i < 6; i++) {
      this.clouds.push({
        x: this.random() * VIEW.width,
        y: 40 + this.random() * 140,
        s: 0.6 + this.random() * 0.9,
      });
    }
    this.trees = [];
    for (let i = 0; i < 10; i++) {
      this.trees.push({
        x: this.random() * VIEW.width,
        h: 90 + this.random() * 90,
        w: 40 + this.random() * 30,
      });
    }
    this.hills = [];
    for (let i = 0; i < 4; i++) {
      this.hills.push({ x: i * 360 + this.random() * 120, r: 180 + this.random() * 120 });
    }
    this.gateX = null; // screen x of the forest gate once the kitchen ends
  }

  get stage() {
    return stageFor(this.distance);
  }

  get stageIndex() {
    const i = stageIndexFor(this.distance);
    return i === -1 ? STAGES.length - 1 : i;
  }

  // How far into the current stage, 0..1 (for the farmer's cornering).
  get stageProgress() {
    const s = this.stage;
    return (this.distance - s.distanceStart) / (s.distanceEnd - s.distanceStart);
  }

  get escaped() {
    return this.distance >= ESCAPE_DISTANCE;
  }

  update(dt) {
    this.distance += (this.speed * dt) / 18; // ~18 px per metre
    this.speed = Math.min(
      PHYSICS.maxSpeed,
      PHYSICS.runSpeed + this.distance * PHYSICS.speedGainPerMetre,
    );
    for (const c of this.clouds) {
      c.x -= this.speed * dt * 0.08;
      if (c.x < -120) { c.x = VIEW.width + 60; c.y = 40 + this.random() * 140; }
    }
    for (const t of this.trees) {
      t.x -= this.speed * dt * 0.35;
      if (t.x < -80) { t.x = VIEW.width + 40; t.h = 90 + this.random() * 90; }
    }
    for (const h of this.hills) {
      h.x -= this.speed * dt * 0.12;
      if (h.x < -h.r) h.x = VIEW.width + h.r * 0.4;
    }
    if (this.escaped && this.gateX === null) this.gateX = VIEW.width + 200;
    if (this.gateX !== null) this.gateX -= this.speed * dt;
  }

  drawBackground(ctx) {
    const stage = this.stage;
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    grad.addColorStop(0, stage.skyTop);
    grad.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    // Sun: low autumn sun, always watching.
    ctx.fillStyle = 'rgba(255, 236, 170, 0.95)';
    ctx.beginPath();
    ctx.arc(1080, 110, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 236, 170, 0.35)';
    ctx.beginPath();
    ctx.arc(1080, 110, 78, 0, Math.PI * 2);
    ctx.fill();
    // Clouds.
    ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
    for (const c of this.clouds) {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 52 * c.s, 20 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 34 * c.s, c.y + 6 * c.s, 36 * c.s, 15 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Rolling hills.
    ctx.fillStyle = 'rgba(122, 142, 74, 0.55)';
    for (const h of this.hills) {
      ctx.beginPath();
      ctx.arc(h.x, VIEW.groundY + 30, h.r, Math.PI, 0);
      ctx.fill();
    }
    // Trees drifting past (farmyard and barn) or kitchen windows (kitchen).
    if (this.stage.id === 'kitchen') {
      ctx.fillStyle = 'rgba(60, 32, 16, 0.5)';
      for (let i = 0; i < 4; i++) {
        const wx = ((i * 340 - this.distance * 6) % 1400 + 1400) % 1400 - 60;
        ctx.fillRect(wx, 120, 110, 150);
        ctx.fillStyle = 'rgba(255, 220, 130, 0.75)';
        ctx.fillRect(wx + 14, 140, 82, 110);
        ctx.fillStyle = 'rgba(60, 32, 16, 0.5)';
      }
    } else {
      for (const t of this.trees) {
        ctx.fillStyle = '#5d3a1e';
        ctx.fillRect(t.x - 5, VIEW.groundY - t.h * 0.35, 10, t.h * 0.35);
        ctx.fillStyle = '#4a7a2e';
        ctx.beginPath();
        ctx.moveTo(t.x - t.w / 2, VIEW.groundY - t.h * 0.3);
        ctx.lineTo(t.x, VIEW.groundY - t.h);
        ctx.lineTo(t.x + t.w / 2, VIEW.groundY - t.h * 0.3);
        ctx.closePath();
        ctx.fill();
      }
    }
    // Ground: dirt with a grass lip, and a dashed trail the turkey follows.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, VIEW.groundY, VIEW.width, 14);
    ctx.fillStyle = 'rgba(255, 243, 214, 0.5)';
    const dashOffset = (this.distance * 18) % 90;
    for (let x = -dashOffset; x < VIEW.width; x += 90) {
      ctx.fillRect(x, VIEW.groundY + 58, 46, 6);
    }
  }
}
