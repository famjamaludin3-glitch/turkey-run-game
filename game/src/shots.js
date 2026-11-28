// The screenshot scenes behind ?shot=title|play|end. Each one plays
// the real rules forward from a fresh world for a fixed number of
// steps, steered by the autopilot, so the frame is what a short game
// really looks like and the same seed always gives the same frame.
// The title scene shows the title screen; the play scene runs 14
// seconds in and holds a mid-run frame with the HUD; the end scene
// plays until the turkey is caught, as a hurried player is.

import { autopilot, makeGame, startRun, stepGame } from './game.js';
import { makeRandom } from './random.js';

const STEP = 1 / 60;
const PLAY_SECONDS = 14;

/** Play the game forward from a fresh world and return the frame to show. */
export function takeShot(kind, seed) {
  const random = makeRandom(seed);
  const sound = silentSound();
  const game = makeGame(random, sound);
  if (kind === 'title') {
    game.time = 1.2;
    return game;
  }
  startRun(game);
  let steps = 0;
  const maxSteps = kind === 'play' ? Math.floor(PLAY_SECONDS / STEP) : 60 * 120;
  while (steps < maxSteps) {
    stepGame(game, autopilot(game), STEP);
    steps += 1;
    if (kind === 'play' && steps >= maxSteps) break;
    if (kind === 'end' && (game.state === 'caught' || game.state === 'escaped')) break;
  }
  if (kind === 'end' && game.state === 'playing') {
    // The autopilot survived the whole two minutes: end it caught, as
    // the farmer would, so the shot still shows an end screen.
    game.state = 'caught';
    game.best = Math.max(game.best, game.score);
    game.message = 'The farmer caught you at the kitchen door.';
  }
  // The turkey must be visible in the frame: clear the post-stumble
  // blink, and leave the clock where the run left it.
  game.invulnerableUntil = 0;
  return game;
}

/** A sound object that never plays, for the screenshot scenes. */
function silentSound() {
  const noop = () => {};
  return {
    ensure: () => false,
    gobble: noop,
    jump: noop,
    corn: noop,
    stumble: noop,
    caught: noop,
    escaped: noop,
    startMusic: noop,
    stopMusic: noop,
    toggleMute: () => true,
  };
}
