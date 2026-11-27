// Gobble Dash — the Game: states, the loop, input, collisions and the HUD.
// One job: run the whole game. Title -> playing -> caught / escaped, with restart.
import { VIEW, PHYSICS, SCORE, PALETTE, ESCAPE_DISTANCE } from './config.js';
import { Turkey } from './turkey.js';
import { Farmer, FarmerState } from './farmer.js';
import { ObstacleField, CornField } from './obstacles.js';
import { World, stageFor, mulberry32 } from './world.js';
import { SoundEngine } from './audio.js';
import {
  drawTurkey, drawFarmer, drawHaystack, drawFence, drawHayBale, drawPumpkin,
  drawCrate, drawPitchfork, drawOven, drawKnife, drawPot, drawCorn, drawForestGate,
} from './sprites.js';

export const GameState = {
  TITLE: 'title',
  PLAYING: 'playing',
  PAUSED: 'paused',
  CAUGHT: 'caught',
  ESCAPED: 'escaped',
};

export class Game {
  constructor(canvas, { seed = null } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.random = seed === null ? Math.random : mulberry32(seed);
    this.sound = new SoundEngine();
    this.world = new World(this.random);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.obstacles = new ObstacleField(this.random);
    this.corn = new CornField(this.random);
    this.state = GameState.TITLE;
    this.score = 0;
    this.best = 0;
    this.cornEaten = 0;
    this.hides = 0;
    this.message = '';
    this.messageUntil = 0;
    this.now = 0;
    this.lastTime = 0;
    this.flash = 0; // red flash timer after a hit
    this.spottedTextUntil = 0;
    this.onStateChange = null;
    this.raf = 0;
    this.shotMode = null;
    try {
      this.best = Number(window.localStorage.getItem('gobble-dash-best') || 0);
    } catch {
      this.best = 0;
    }
  }

  // ---- lifecycle ---------------------------------------------------------

  startRun() {
    this.world.reset();
    this.turkey.reset();
    this.farmer.reset();
    this.obstacles.reset();
    this.corn.reset();
    this.score = 0;
    this.cornEaten = 0;
    this.hides = 0;
    this.state = GameState.PLAYING;
    this.sound.ensure();
    this.sound.startMusic();
    this.sound.gobble();
    this.setState(GameState.PLAYING);
  }

  endRun(escaped) {
    this.state = escaped ? GameState.ESCAPED : GameState.CAUGHT;
    this.sound.stopMusic();
    if (escaped) this.sound.escaped();
    else this.sound.caught();
    if (this.score > this.best) {
      this.best = Math.floor(this.score);
      try { window.localStorage.setItem('gobble-dash-best', String(this.best)); } catch { /* private mode */ }
    }
    this.setState(this.state);
  }

  setState(state) {
    if (this.onStateChange) this.onStateChange(state);
  }

  togglePause() {
    if (this.state === GameState.PLAYING) {
      this.state = GameState.PAUSED;
      this.sound.stopMusic();
      this.setState(GameState.PAUSED);
    } else if (this.state === GameState.PAUSED) {
      this.state = GameState.PLAYING;
      this.sound.startMusic();
      this.setState(GameState.PLAYING);
    }
  }

  // ---- input -------------------------------------------------------------

  pressJump() {
    if (this.state === GameState.TITLE) { this.startRun(); return; }
    if (this.state === GameState.CAUGHT || this.state === GameState.ESCAPED) { this.startRun(); return; }
    if (this.state !== GameState.PLAYING) return;
    const result = this.turkey.jump(this.now);
    if (result === 'jump') this.sound.jump();
    else if (result === 'double') this.sound.doubleJump();
  }

  pressHide() {
    if (this.state !== GameState.PLAYING) return;
    const hay = this.obstacles.haystackNear(this.turkey.x);
    if (!hay) {
      this.showMessage('No haystack here — keep running!', 1.2);
      return;
    }
    if (this.turkey.hide(this.now, 2.2)) {
      this.sound.hideRustle();
      this.hides += 1;
      this.score += SCORE.hideBonus;
      const farmerClose = this.farmer.gap < 130;
      this.farmer.startSearch(this.now, farmerClose ? 1.1 : 2.2, farmerClose);
      if (farmerClose) {
        this.showMessage('SPOTTED! He saw you dive in!', 1.4);
        this.sound.spotted();
      } else {
        this.showMessage('Hidden! The farmer searches… +25', 1.4);
      }
    }
  }

  pressPause() {
    if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) this.togglePause();
  }

  // Mouse: buttons are drawn on the canvas; clicks hit-test them.
  click(x, y) {
    this.sound.ensure();
    if (this.state === GameState.TITLE) {
      if (this.inButton(x, y, this.playButton())) { this.sound.click(); this.startRun(); }
      return;
    }
    if (this.state === GameState.CAUGHT || this.state === GameState.ESCAPED) {
      if (this.inButton(x, y, this.playButton())) { this.sound.click(); this.startRun(); }
      return;
    }
    if (this.state === GameState.PAUSED) {
      if (this.inButton(x, y, this.playButton())) { this.sound.click(); this.togglePause(); }
    }
  }

  inButton(x, y, b) {
    return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  }

  playButton() {
    return { x: VIEW.width / 2 - 190, y: 470, w: 380, h: 64 };
  }

  showMessage(text, seconds) {
    this.message = text;
    this.messageUntil = this.now + seconds;
  }

  // ---- update ------------------------------------------------------------

  update(dt) {
    this.now += dt;
    if (this.flash > 0) this.flash -= dt;
    if (this.state !== GameState.PLAYING) return;

    const speed = this.world.speed;
    this.world.update(dt);
    this.turkey.update(dt, this.now, speed);
    this.farmer.update(dt, this.now, speed, this.world.stage, this.turkey.hiding);
    this.farmer.maybeCorner(this.now, this.world.distance - this.world.stage.distanceStart,
      this.world.stage.distanceEnd - this.world.stage.distanceStart);
    this.obstacles.update(dt, speed, this.now, this.turkey.x);
    if (this.obstacles.pendingSpawn) {
      this.obstacles.pendingSpawn = false;
      this.obstacles.spawn(this.world.stage, speed);
    }
    this.corn.update(dt, speed);

    // Score ticks up with every metre escaped (kept as a float; the HUD
    // shows the whole number).
    this.score += (speed * dt * SCORE.metre) / 18;

    // Corn pickups.
    for (const k of this.corn.collect(this.turkey.hurtbox)) {
      this.cornEaten += 1;
      this.score += k.golden ? SCORE.goldenCorn : SCORE.corn;
      if (k.golden) this.sound.goldenCorn();
      else this.sound.corn();
    }

    // Hitting something costs a life and lets the farmer surge forward.
    if (!this.turkey.hiding) {
      const hit = this.obstacles.collide(this.turkey.hurtbox, this.now);
      if (hit) {
        const result = this.turkey.takeHit(this.now);
        if (result === 'hit') {
          this.sound.thud();
          this.flash = 0.35;
          this.farmer.lunge(70);
          this.showMessage(hit.kind === 'oven' ? 'TOO HOT! The oven singed your tail!' :
            hit.kind === 'knife' ? 'The carving knife nearly got you!' : 'Ouch! The farmer gains on you!', 1.3);
        } else if (result === 'dead') {
          this.endRun(false);
          return;
        }
      }
    }

    // The farmer grabs the turkey when the gap closes.
    if (this.farmer.caughtTurkey && !this.turkey.hiding) {
      this.endRun(false);
      return;
    }
    // Hiding only works while the farmer is far; if he is on top of the stack he finds the bird.
    if (this.turkey.hiding && this.farmer.gap < 90) {
      this.turkey.unhide();
      this.showMessage('FOUND YOU! He dragged you out of the hay!', 1.4);
      const result = this.turkey.takeHit(this.now);
      if (result === 'dead') { this.endRun(false); return; }
      if (result === 'hit') this.farmer.lunge(40);
    }

    // Escape: the forest gate rolls into view and the turkey runs through it.
    if (this.world.escaped && this.world.gateX !== null && this.world.gateX < this.turkey.x + 40) {
      this.endRun(true);
    }
  }

  // ---- render ------------------------------------------------------------

  render() {
    const ctx = this.ctx;
    this.world.drawBackground(ctx);

    if (this.state === GameState.TITLE) {
      this.renderTitle(ctx);
      return;
    }

    // Forest gate at the end of the kitchen.
    if (this.world.gateX !== null) drawForestGate(ctx, this.world.gateX, VIEW.groundY);

    // Haystacks first (the turkey hides behind their straw).
    for (const item of this.obstacles.items) {
      if (item.haystack) drawHaystack(ctx, item.haystack.x, VIEW.groundY, item.haystack.w, item.haystack.h);
    }
    // Obstacles.
    for (const item of this.obstacles.items) {
      const y = VIEW.groundY;
      if (item.kind === 'fence') drawFence(ctx, item.x, y, item.w, item.h);
      else if (item.kind === 'hayBale') drawHayBale(ctx, item.x, y, item.w, item.h);
      else if (item.kind === 'pumpkin') drawPumpkin(ctx, item.x + item.w / 2, y, item.w / 2);
      else if (item.kind === 'crate') drawCrate(ctx, item.x, y, item.w, item.h);
      else if (item.kind === 'pitchfork') drawPitchfork(ctx, item.x + 15, y, item.h);
      else if (item.kind === 'oven') drawOven(ctx, item.x, y, item.w, item.h, item.flameOn, this.now);
      else if (item.kind === 'knife') drawKnife(ctx, item.x, item.cleaverY, item.cleaverState); else if (item.kind === 'pot') drawPot(ctx, item.x, y, item.w, item.h, item.flameOn);
    }
    // Corn.
    for (const k of this.corn.kernels) drawCorn(ctx, k.x, k.y, k.golden, this.now * 3 + k.phase);

    // The farmer, then the turkey (in front).
    const blink = this.turkey.isInvulnerable(this.now) && Math.floor(this.now * 12) % 2 === 0;
    if (!blink) {
      drawFarmer(ctx, this.farmer.x, this.farmer.y, this.farmer.huntPhase,
        { searching: this.farmer.state === FarmerState.SEARCH, angry: this.farmer.state === FarmerState.CORNER });
    }
    if (!this.turkey.hiding) {
      drawTurkey(ctx, this.turkey.x, this.turkey.y, this.turkey.runPhase,
        { jumping: !this.turkey.grounded, blink: this.turkey.blink });
    } else {
      // A hidden turkey is just two eyes and a beak tip in the straw.
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(this.turkey.x - 6, VIEW.groundY - 30, 4, 0, Math.PI * 2);
      ctx.arc(this.turkey.x + 6, VIEW.groundY - 30, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b1808';
      ctx.beginPath();
      ctx.arc(this.turkey.x - 6, VIEW.groundY - 30, 2, 0, Math.PI * 2);
      ctx.arc(this.turkey.x + 6, VIEW.groundY - 30, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    this.renderHud(ctx);
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(192, 57, 43, ${this.flash * 0.7})`;
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    }
    if (this.now < this.messageUntil) {
      ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(43, 24, 8, 0.85)';
      const w = ctx.measureText(this.message).width + 36;
      ctx.fillRect(VIEW.width / 2 - w / 2, 108, w, 44);
      ctx.fillStyle = '#ffe9b0';
      ctx.fillText(this.message, VIEW.width / 2, 138);
    }

    if (this.state === GameState.PAUSED) this.renderPaused(ctx);
    if (this.state === GameState.CAUGHT) this.renderEnd(ctx, false);
    if (this.state === GameState.ESCAPED) this.renderEnd(ctx, true);
  }

  renderHud(ctx) {
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'left';
    // Top bar: score, distance, stage, lives, farmer meter.
    ctx.fillStyle = PALETTE.hudPanel;
    ctx.fillRect(0, 0, VIEW.width, 58);
    ctx.fillStyle = PALETTE.hudText;
    ctx.fillText(`SCORE ${Math.floor(this.score)}`, 20, 38);
    const distLeft = Math.max(0, Math.ceil(ESCAPE_DISTANCE - this.world.distance));
    ctx.fillText(`DISTANCE ${Math.floor(this.world.distance)}m  ·  ${distLeft}m TO FREEDOM`, 250, 38);
    ctx.fillText(this.world.stage.name, 760, 38);
    // Lives as hearts.
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < this.turkey.lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      const hx = 1060 + i * 34;
      ctx.arc(hx, 30, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i < this.turkey.lives ? '#fff' : 'rgba(255,255,255,0.4)';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('♥', hx, 35);
      ctx.textAlign = 'left';
    }
    // Farmer proximity: how close the farmer is behind the turkey.
    const closeness = 1 - Math.min(1, this.farmer.gap / 320);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(20, 66, 220, 12);
    ctx.fillStyle = closeness > 0.75 ? '#e74c3c' : '#ff9f1c';
    ctx.fillRect(20, 66, 220 * closeness, 12);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(this.farmer.state === FarmerState.SEARCH ? 'FARMER SEARCHING…' :
      closeness > 0.75 ? 'HE IS RIGHT BEHIND YOU!' : 'FARMER', 248, 78);
    ctx.font = 'bold 24px Georgia, serif';
    if (this.best > 0) {
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255, 243, 214, 0.75)';
      ctx.fillText(`BEST ${this.best}`, VIEW.width - 20, 96);
      ctx.textAlign = 'left';
    }
  }

  drawButton(ctx, label, sub) {
    const b = this.playButton();
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
    ctx.fillStyle = '#ff9f1c';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#2b1808';
    ctx.font = 'bold 27px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, b.x + b.w / 2, b.y + 41);
    if (sub) {
      ctx.font = '18px Georgia, serif';
      ctx.fillStyle = '#fff3d6';
      ctx.fillText(sub, b.x + b.w / 2, b.y + b.h + 28);
    }
    ctx.textAlign = 'left';
  }

  renderTitle(ctx) {
    // Big autumn title over a farmyard scene with the turkey and farmer.
    ctx.fillStyle = 'rgba(43, 24, 8, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    drawTurkey(ctx, 420, VIEW.groundY, 1.2, {});
    drawFarmer(ctx, 250, VIEW.groundY, 0.6, { angry: true });
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 84px Georgia, serif';
    ctx.fillText('GOBBLE DASH', VIEW.width / 2, 190);
    ctx.fillStyle = '#ff9f1c';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('The Great Turkey Escape', VIEW.width / 2, 240);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('Thanksgiving is coming. The farmer wants dinner. You are dinner.', VIEW.width / 2, 300);
    ctx.fillText('Run the farmyard, the barn and the kitchen — and reach the forest!', VIEW.width / 2, 332);
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('↑ / SPACE jump (twice for a double jump)    ↓ hide in a haystack', VIEW.width / 2, 400);
    ctx.fillText('Dodge fences, ovens and the carving knife. Gobble corn for points.', VIEW.width / 2, 430);
    ctx.textAlign = 'left';
    this.drawButton(ctx, '▶  START THE ESCAPE', 'or press SPACE');
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 243, 214, 0.8)';
    ctx.font = '18px Georgia, serif';
    ctx.fillText('P pause   ·   M mute   ·   an original game — no turkeys were harmed', VIEW.width / 2, 590);
    ctx.textAlign = 'left';
  }

  renderPaused(ctx) {
    ctx.fillStyle = 'rgba(43, 24, 8, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('PAUSED', VIEW.width / 2, 300);
    ctx.font = '24px Georgia, serif';
    ctx.fillText('The farmer waits. The oven stays hot.', VIEW.width / 2, 350);
    ctx.textAlign = 'left';
    this.drawButton(ctx, '▶  KEEP RUNNING', 'or press P');
  }

  renderEnd(ctx, escaped) {
    ctx.fillStyle = escaped ? 'rgba(31, 90, 43, 0.55)' : 'rgba(60, 10, 8, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 72px Georgia, serif';
    ctx.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 210);
    ctx.font = '30px Georgia, serif';
    ctx.fillText(escaped
      ? 'You burst through the forest gate — no Thanksgiving dinner today!'
      : 'The farmer got you… but the kitchen will have to wait for next year.', VIEW.width / 2, 262);
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillStyle = '#ff9f1c';
    ctx.fillText(`SCORE ${Math.floor(this.score)}   ·   DISTANCE ${Math.floor(this.world.distance)}m   ·   CORN ${this.cornEaten}   ·   HIDES ${this.hides}`,
      VIEW.width / 2, 320);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '24px Georgia, serif';
    ctx.fillText(`BEST SCORE ${this.best}`, VIEW.width / 2, 360);
    ctx.font = '20px Georgia, serif';
    ctx.fillText(escaped ? 'The forest is yours. Run it again for a bigger score?' : 'Tip: hide in a haystack when the farmer is far — he loses your trail.',
      VIEW.width / 2, 400);
    ctx.textAlign = 'left';
    this.drawButton(ctx, '↻  RUN AGAIN', 'or press SPACE');
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 243, 214, 0.8)';
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Gobble Dash — an original turkey escape game', VIEW.width / 2, 590);
    ctx.textAlign = 'left';
  }

  // ---- main loop ---------------------------------------------------------

  loop = (time) => {
    const dt = Math.min(0.05, (time - this.lastTime) / 1000 || 0.016);
    this.lastTime = time;
    this.update(dt);
    this.render();
    if (this.state !== GameState.TITLE || this.shotMode) {
      this.raf = window.requestAnimationFrame(this.loop);
    } else {
      // On the title screen the scene still animates behind the overlay.
      this.world.update(dt * 0.4);
      this.raf = window.requestAnimationFrame(this.loop);
    }
  };

  start() {
    this.lastTime = performance.now();
    this.raf = window.requestAnimationFrame(this.loop);
  }

  stop() {
    window.cancelAnimationFrame(this.raf);
    this.sound.stopMusic();
  }
}
