// Gobble Dash — obstacles: what the turkey must jump, dodge or hide from.
// One job: spawn the stage's dangers, move them, and test collisions.
// Kinds: fence / hayBale / pumpkin (jump), crate / pitchfork (jump),
// oven (jump the flame jet), knife (swinging blade, time it), pot (jump).
import { VIEW } from './config.js';

const KINDS = {
  fence:    { w: 90,  h: 64,  jumpable: true,  score: 0 },
  hayBale:  { w: 84,  h: 74,  jumpable: true,  score: 0 },
  pumpkin:  { w: 56,  h: 52,  jumpable: true,  score: 0, rolls: true },
  crate:    { w: 78,  h: 78,  jumpable: true,  score: 0 },
  pitchfork:{ w: 30,  h: 96,  jumpable: true,  score: 0 },
  oven:     { w: 120, h: 110, jumpable: true,  score: 0, hot: true },
  knife:    { w: 26,  h: 150, jumpable: true,  score: 0, cleaver: true },
  pot:      { w: 96,  h: 70,  jumpable: true,  score: 0, hot: true },
};

export class ObstacleField {
  constructor(random) {
    this.random = random; // seeded in screenshot mode, Math.random in play
    this.items = [];
    this.nextSpawnX = 900;
  }

  reset() {
    this.items = [];
    this.nextSpawnX = 900;
  }

  // Pick the next danger for the stage, leaving a fair gap after the last one.
  spawn(stage, speed) {
    const kinds = stage.obstacleKinds;
    const kind = kinds[Math.floor(this.random() * kinds.length)];
    const spec = KINDS[kind];
    const [minGap, maxGap] = stage.spawnGap;
    const gap = minGap + this.random() * (maxGap - minGap);
    const x = this.nextSpawnX + gap;
    const item = {
      kind,
      x,
      w: spec.w,
      h: spec.h,
      jumpable: spec.jumpable,
      rolls: !!spec.rolls,
      cleaver: !!spec.cleaver,
      hot: !!spec.hot,
      // The cleaver hangs from the ceiling rail. When the turkey comes
      // close it drops onto the board, sticks there a moment (jump it!),
      // then retracts. A shadow on the floor telegraphs where it will land.
      cleaverState: 'armed',
      cleaverY: 150, // blade tip height: 150 = tucked at the rail
      stateTimer: 0,
      // Ovens fire their flame jet on a timer the player can learn.
      flameOn: false,
      flameTimer: 1.2 + this.random() * 1.4,
      // Haystacks are hiding spots, spawned beside some obstacles.
      haystack: this.random() < 0.45 ? { x: x - 190 - this.random() * 120, w: 120, h: 86 } : null,
      passed: false,
    };
    this.items.push(item);
    this.nextSpawnX = x;
    return item;
  }

  update(dt, speed, now, turkeyX = 300) {
    const dx = speed * dt;
    for (const item of this.items) {
      item.x -= dx;
      if (item.haystack) item.haystack.x -= dx;
      if (item.rolls) item.x -= 40 * dt; // pumpkins roll back toward the turkey
      if (item.cleaver) {
        // The cleaver's state machine: armed -> dropping -> stuck -> up.
        item.stateTimer -= dt;
        if (item.cleaverState === 'armed' && item.x - turkeyX < 340 && item.x > turkeyX) {
          item.cleaverState = 'dropping';
        } else if (item.cleaverState === 'dropping') {
          item.cleaverY += 3000 * dt;
          if (item.cleaverY >= VIEW.groundY - 8) {
            item.cleaverY = VIEW.groundY - 8;
            item.cleaverState = 'stuck';
            item.stateTimer = 1.2;
          }
        } else if (item.cleaverState === 'stuck' && item.stateTimer <= 0) {
          item.cleaverState = 'retracting';
        } else if (item.cleaverState === 'retracting') {
          item.cleaverY -= 1500 * dt;
          if (item.cleaverY <= 150) {
            item.cleaverY = 150;
            item.cleaverState = 'armed';
          }
        }
      }
      if (item.hot) {
        item.flameTimer -= dt;
        if (item.flameTimer <= 0) {
          item.flameOn = !item.flameOn;
          item.flameTimer = item.flameOn ? 0.9 : 1.4;
        }
      }
    }
    this.nextSpawnX -= dx;
    // Keep spawning ahead of the screen and drop what scrolled past.
    const lastX = this.items.length ? this.items[this.items.length - 1].x : this.nextSpawnX;
    if (lastX < VIEW.width + 500) this.pendingSpawn = true;
    this.items = this.items.filter((item) => item.x + item.w > -160);
  }

  // The cleaver's blade box for drawing and collision: from its tip up 150 px.
  knifeBox(item) {
    return { x: item.x - 13, y: item.cleaverY - 150, w: 26, h: 150 };
  }

  // AABB test against the turkey's hurtbox. Knives test their blade tip.
  // Returns the item hit, or null.
  collide(hurtbox, now) {
    for (const item of this.items) {
      if (item.kind === 'knife') {
        // The cleaver only hurts once it is stuck in the board: jump it
        // like any other obstacle. While it hangs or drops it is overhead.
        if (item.cleaverState === 'stuck' || item.cleaverState === 'dropping') {
          const box = this.knifeBox(item);
          if (hurtbox.x + hurtbox.w > box.x + 4 && hurtbox.x < box.x + box.w - 4 &&
              hurtbox.y + hurtbox.h > box.y && hurtbox.y < VIEW.groundY) {
            return item;
          }
        }
        continue;
      }
      const top = VIEW.groundY - item.h;
      const flameTop = item.hot && item.flameOn ? top - 44 : top;
      if (hurtbox.x + hurtbox.w > item.x + 6 && hurtbox.x < item.x + item.w - 6 &&
          hurtbox.y + hurtbox.h > flameTop && hurtbox.y < VIEW.groundY) {
        return item;
      }
    }
    return null;
  }

  // Haystack the turkey is standing beside, if any.
  haystackNear(x) {
    for (const item of this.items) {
      if (!item.haystack) continue;
      const h = item.haystack;
      if (Math.abs(x - (h.x + h.w / 2)) < h.w / 2 + 40) return h;
    }
    return null;
  }
}

// Corn pickups: rows of kernels the turkey gobbles for points.
export class CornField {
  constructor(random) {
    this.random = random;
    this.kernels = [];
    this.nextSpawnX = 700;
  }

  reset() {
    this.kernels = [];
    this.nextSpawnX = 700;
  }

  spawnRow() {
    const n = 3 + Math.floor(this.random() * 3);
    const baseY = VIEW.groundY - 70 - this.random() * 120;
    for (let i = 0; i < n; i++) {
      this.kernels.push({
        x: this.nextSpawnX + i * 54,
        y: baseY,
        golden: this.random() < 0.14,
        taken: false,
        phase: this.random() * Math.PI * 2,
      });
    }
    this.nextSpawnX += n * 54 + 500 + this.random() * 500;
  }

  update(dt, speed) {
    const dx = speed * dt;
    for (const k of this.kernels) k.x -= dx;
    this.nextSpawnX -= dx;
    if (this.nextSpawnX < VIEW.width + 400) this.spawnRow();
    this.kernels = this.kernels.filter((k) => k.x > -60 && !k.taken);
  }

  // Kernels the turkey's beak just touched.
  collect(hurtbox) {
    const got = [];
    for (const k of this.kernels) {
      if (!k.taken && Math.abs(k.x - (hurtbox.x + hurtbox.w / 2)) < 34 &&
          Math.abs(k.y - (hurtbox.y + hurtbox.h / 2)) < 46) {
        k.taken = true;
        got.push(k);
      }
    }
    return got;
  }
}
