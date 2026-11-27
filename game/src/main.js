// Gobble Dash — bootstrap: wire the canvas, keyboard and mouse to the Game.
// One job: start the game and translate browser events into game actions.
import { Game, GameState } from './game.js';
import { stageScreenshot } from './shots.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const seedParam = params.get('seed');
const shot = params.get('shot');

const game = new Game(canvas, { seed: seedParam === null ? null : Number(seedParam) });
window.__game = game; // the screenshot driver and play-tests drive the game through this

// Keyboard: arrows/WASD jump and hide, P pauses, M mutes, R restarts.
const JUMP_KEYS = new Set(['ArrowUp', 'KeyW', 'Space']);
const HIDE_KEYS = new Set(['ArrowDown', 'KeyS']);
window.addEventListener('keydown', (event) => {
  if (JUMP_KEYS.has(event.code)) {
    event.preventDefault();
    if (!event.repeat) game.pressJump();
  } else if (HIDE_KEYS.has(event.code)) {
    event.preventDefault();
    if (!event.repeat) game.pressHide();
  } else if (event.code === 'KeyP') {
    game.pressPause();
  } else if (event.code === 'KeyM') {
    const muted = game.sound.toggleMute();
    game.showMessage(muted ? 'Sound off' : 'Sound on', 1);
  } else if (event.code === 'KeyR') {
    if (game.state === GameState.CAUGHT || game.state === GameState.ESCAPED) game.startRun();
  }
});

// Mouse: click the big button, or click anywhere to jump while running.
canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (canvas.width / rect.width);
  const y = (event.clientY - rect.top) * (canvas.height / rect.height);
  if (game.state === GameState.TITLE || game.state === GameState.CAUGHT ||
      game.state === GameState.ESCAPED || game.state === GameState.PAUSED) {
    game.click(x, y);
  } else {
    game.pressJump();
  }
});

// A staged screenshot renders one fixed frame of the game's own code:
// ?shot=start (title), ?shot=play (mid-run, HUD), ?shot=kitchen (kitchen
// stage, oven + knife), ?shot=end (caught screen). Used only for the
// entry's screenshots; normal play never passes ?shot.
if (shot) {
  game.shotMode = shot;
  stageScreenshot(game, shot, seedParam === null ? 7 : Number(seedParam));
  game.render();
  document.title = `Gobble Dash — ${shot}`;
} else {
  game.start();
}
