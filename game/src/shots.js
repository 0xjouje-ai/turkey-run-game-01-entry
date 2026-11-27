// Gobble Dash — staged screenshots: build one fixed, good-looking frame
// of the game for each screenshot the entry ships. One job: set the game
// into a deterministic state (title, mid-run, kitchen, caught) and render it.
// These are real renders of the game's own code, frozen for the camera.
import { GameState } from './game.js';
import { VIEW } from './config.js';

function seedRun(game, metres, seed) {
  // Drive the simulation forward in fixed steps so the frame is identical
  // every time it is rendered with the same seed. A simple auto-player
  // jumps the dangers so the staged run survives to the chosen distance.
  game.startRun();
  const dt = 1 / 60;
  // Step until the run reaches the chosen distance (speed grows as the
  // run goes on, so a fixed step count would overshoot it).
  for (let i = 0; i < 20000 && game.world.distance < metres; i++) {
    autoPlay(game);
    game.update(dt);
    if (game.state !== GameState.PLAYING) break;
  }
  // Put the turkey safely on the ground mid-stride for the photo, with the
  // farmer a dramatic but survivable distance behind.
  game.turkey.y = VIEW.groundY;
  game.turkey.vy = 0;
  game.turkey.grounded = true;
  game.farmer.x = game.turkey.x - 210;
}

// A simple auto-player for staged runs: jump the nearest danger ahead,
// double-jump if still blocked, and time the swinging knife.
function autoPlay(game) {
  const turkey = game.turkey;
  const ahead = game.obstacles.items
    .filter((o) => o.x + o.w > turkey.x - 30 && o.x < turkey.x + 340)
    .sort((a, b) => a.x - b.x)[0];
  if (!ahead) return;
  const dist = ahead.x - turkey.x;
  if (ahead.kind === 'knife') {
    // The cleaver only blocks the path once it is stuck in the board;
    // while it hangs or drops, run straight under it.
    if (ahead.cleaverState !== 'stuck') return;
  }
  // Jump early so the arc starts before the obstacle, then double-jump
  // while above it to stretch the flight past its far edge.
  const jumpAt = ahead.kind === 'pumpkin' ? 240 : 230;
  if (dist < jumpAt && turkey.grounded) game.pressJump();
  else if (!turkey.grounded && turkey.jumpsUsed < 2 && dist < 120 && dist > -120) game.pressJump();
}

export function stageScreenshot(game, shot, seed) {
  if (shot === 'start') {
    game.state = GameState.TITLE;
    game.render();
    return;
  }
  if (shot === 'play') {
    seedRun(game, 320, seed);
    game.score = 1240;
    game.best = Math.max(game.best, 1240);
    game.cornEaten = 18;
    game.showMessage('Jump the fence!', 99);
    game.render();
    return;
  }
  if (shot === 'kitchen') {
    seedRun(game, 1250, seed);
    game.score = 4860;
    game.best = Math.max(game.best, 4860);
    game.cornEaten = 41;
    game.showMessage('The kitchen! Mind the oven and the knife!', 99);
    game.render();
    return;
  }
  if (shot === 'end') {
    seedRun(game, 640, seed);
    game.turkey.lives = 0;
    game.score = 2310;
    game.best = Math.max(game.best, 2310);
    game.cornEaten = 27;
    game.hides = 2;
    game.endRun(false);
    game.render();
    return;
  }
  if (shot === 'escaped') {
    seedRun(game, 1790, seed);
    game.world.distance = 1805;
    game.world.gateX = game.turkey.x + 120;
    game.score = 9120;
    game.best = Math.max(game.best, 9120);
    game.cornEaten = 63;
    game.hides = 3;
    game.endRun(true);
    game.render();
    return;
  }
  game.state = GameState.TITLE;
  game.render();
}
