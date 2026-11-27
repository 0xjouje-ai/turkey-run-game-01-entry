// Gobble Dash — the turkey: position, jumping, hiding and getting hit.
// One job: the player's body and its physics. It never draws the world.
import { PHYSICS, VIEW, LIVES } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = PHYSICS.turkeyX;
    this.y = VIEW.groundY; // feet on the ground
    this.vy = 0;
    this.jumpsUsed = 0;
    this.grounded = true;
    this.hiding = false;
    this.hiddenUntil = 0;
    this.lives = LIVES.start;
    this.invulnerableUntil = 0;
    this.runPhase = 0;
    this.blinkTimer = 2;
    this.blink = false;
  }

  get width() { return 64; }
  get height() { return this.hiding ? 46 : 92; }
  get hurtbox() {
    return { x: this.x - 26, y: this.y - this.height, w: 52, h: this.height - 4 };
  }

  jump(now) {
    if (this.hiding) return 'hidden';
    if (this.grounded) {
      this.vy = PHYSICS.jumpVelocity;
      this.grounded = false;
      this.jumpsUsed = 1;
      return 'jump';
    }
    if (this.jumpsUsed < 2) {
      this.vy = PHYSICS.doubleJumpVelocity;
      this.jumpsUsed = 2;
      return 'double';
    }
    return 'none';
  }

  // Duck into a haystack. While hidden the farmer searches and loses ground.
  hide(now, seconds) {
    if (!this.grounded || this.hiding) return false;
    this.hiding = true;
    this.hiddenUntil = now + seconds;
    return true;
  }

  unhide() {
    this.hiding = false;
  }

  isInvulnerable(now) {
    return now < this.invulnerableUntil;
  }

  // A hit costs a life and a burst of invulnerability.
  // Returns 'hit' (a life was lost), 'invulnerable' (no life lost, the
  // turkey is still flashing from the last hit) or 'dead' (no lives left).
  takeHit(now) {
    if (this.isInvulnerable(now)) return 'invulnerable';
    this.lives -= 1;
    this.invulnerableUntil = now + LIVES.invulnerableSeconds;
    return this.lives > 0 ? 'hit' : 'dead';
  }

  update(dt, now, speed) {
    if (!this.grounded) {
      this.vy += PHYSICS.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= VIEW.groundY) {
        this.y = VIEW.groundY;
        this.vy = 0;
        this.grounded = true;
        this.jumpsUsed = 0;
      }
    }
    if (this.hiding && now >= this.hiddenUntil) this.hiding = false;
    this.runPhase += dt * (speed / 28);
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blink = !this.blink;
      this.blinkTimer = this.blink ? 0.12 : 2 + Math.random() * 2.5;
    }
  }
}
