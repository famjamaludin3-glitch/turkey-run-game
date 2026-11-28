// The boot: find the canvas, size it to the window, and run the loop.
// With ?shot=title|play|end in the address the page draws one
// screenshot scene instead and stops; without it, it plays.

import { VIEW } from './config.js';
import { makeSound } from './audio.js';
import { drawGame, makeGame, stepGame } from './game.js';
import { makeInput } from './input.js';
import { makeRandom } from './random.js';
import { takeShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;

if (shot === 'title' || shot === 'play' || shot === 'end') {
  const game = takeShot(shot, seed);
  drawGame(ctx, game);
  status.textContent = `Gobble Run, ${shot} scene.`;
} else {
  const input = makeInput();
  input.attach(canvas);
  const sound = makeSound();
  const game = makeGame(makeRandom((Date.now() % 2147483647) + 1), sound);
  let last = performance.now();
  let announced = '';

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stepGame(game, input.read(), dt);
    drawGame(ctx, game);
    const line = game.state === 'title'
      ? 'Gobble Run. Press Space to run.'
      : game.state === 'playing'
        ? `Score ${game.score}, ${Math.floor(game.distance)} metres, ${game.lives} lives.`
        : game.state === 'caught'
          ? `Caught. Score ${game.score}. Press R to run again.`
          : `Escaped. Score ${game.score}. Press R to run again.`;
    if (line !== announced) {
      status.textContent = line;
      announced = line;
    }
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
