// The game itself: the title screen, the run, the caught and escaped
// ends, and the loop that ties the world, the farmer and the turkey
// together. One frame is: read the intents, move the run forward,
// check what the turkey ran into, then draw it all.

import {
  CAUGHT_GAP,
  CORN,
  ESCAPE_DISTANCE,
  FARMER,
  GROUND_Y,
  PALETTE,
  START_GAP,
  START_LIVES,
  STUMBLE,
  TURKEY,
  VIEW,
} from './config.js';
import { drawBackground, drawBeam, drawCorn, drawFarmer, drawFence, drawHay, drawKnife, drawOven, drawPitchfork, drawPot, drawTurkey } from './art.js';
import { farmerCaught, farmerGains, farmerMood, farmerX, makeFarmer, turkeyPullsAway } from './farmer.js';
import { knifeBox, makeWorld, metresPerSecondAt, moveWorld, overlaps, spawnAhead, stageAt, turkeyBox } from './world.js';

/** A fresh run: the title screen, waiting for the player. */
export function makeGame(random, sound) {
  return {
    random,
    sound,
    state: 'title',
    time: 0,
    distance: 0,
    score: 0,
    lives: START_LIVES,
    best: 0,
    turkey: { yOffset: 0, vy: 0, sliding: false, grounded: true },
    farmer: makeFarmer(START_GAP),
    world: makeWorld(random),
    hidden: false,
    invulnerableUntil: 0,
    muted: false,
    paused: false,
    message: '',
  };
}

/** Start a run over from the title screen. */
export function startRun(game) {
  game.state = 'playing';
  game.time = 0;
  game.distance = 0;
  game.score = 0;
  game.lives = START_LIVES;
  game.turkey = { yOffset: 0, vy: 0, sliding: false, grounded: true };
  game.farmer = makeFarmer(START_GAP);
  game.world = makeWorld(game.random);
  game.hidden = false;
  game.invulnerableUntil = 0;
  game.message = '';
  game.sound.ensure();
  game.sound.startMusic();
  game.sound.gobble();
}

/** One frame of the run: intents in, the world a step forward. */
export function stepGame(game, input, dt) {
  if (input.mutePressed) {
    game.muted = game.sound.toggleMute();
  }
  if (game.state === 'title') {
    game.time += dt;
    if (input.jumpPressed || input.restartPressed) startRun(game);
    return;
  }
  if (game.state === 'caught' || game.state === 'escaped') {
    game.time += dt;
    if (input.restartPressed || input.jumpPressed) startRun(game);
    return;
  }
  if (input.pausePressed) {
    game.paused = !game.paused;
    return;
  }
  if (game.paused) return;
  if (game.state !== 'playing') return;

  game.time += dt;
  const turkey = game.turkey;

  // Hiding: pressed H inside a haystack freezes the run while the
  // farmer loses the trail, at the cost of standing still.
  const box = turkeyBox(turkey);
  const inHay = game.world.haystacks.some((h) => overlaps(box, h));
  game.hidden = input.hideHeld && inHay && turkey.grounded;
  if (game.hidden) {
    game.farmer.gap = Math.min(FARMER.searchGap + 6, game.farmer.gap + 3 * dt);
    return;
  }

  game.distance += metresPerSecondAt(game.distance) * dt;
  spawnAhead(game.world, game.distance);
  moveWorld(game.world, dt, game.distance);

  // The turkey's jump and slide.
  turkey.sliding = input.slideHeld && turkey.grounded;
  if (input.jumpPressed && turkey.grounded) {
    turkey.vy = TURKEY.jumpVelocity;
    turkey.grounded = false;
    game.sound.jump();
  }
  if (!turkey.grounded) {
    turkey.vy += TURKEY.gravity * dt;
    turkey.yOffset += -turkey.vy * dt;
    if (turkey.yOffset <= 0) {
      turkey.yOffset = 0;
      turkey.vy = 0;
      turkey.grounded = true;
    }
  }

  // Corn: points, and a metre of breathing room from the farmer.
  const tbox = turkeyBox(turkey);
  for (const corn of game.world.corns) {
    if (!corn.taken && overlaps(tbox, { x: corn.x, y: corn.y, width: corn.size, height: corn.size })) {
      corn.taken = true;
      game.score += CORN.points;
      turkeyPullsAway(game.farmer, CORN.gap);
      game.sound.corn();
    }
  }

  // Hazards: a stumble costs a life and lets the farmer gain ground.
  if (game.time >= game.invulnerableUntil) {
    for (const hazard of game.world.hazards) {
      if (hazard.hit) continue;
      const hbox = hazard.kind === 'knife'
        ? knifeBox(hazard, game.time)
        : { x: hazard.x, y: hazard.y, width: hazard.width, height: hazard.height };
      if (overlaps(tbox, hbox)) {
        hazard.hit = true;
        game.lives -= STUMBLE.lives;
        farmerGains(game.farmer, STUMBLE.gap);
        game.invulnerableUntil = game.time + 1;
        game.sound.stumble();
        if (game.lives <= 0 || farmerCaught(game.farmer)) {
          endRun(game, 'caught');
          return;
        }
        break;
      }
    }
  }

  if (farmerCaught(game.farmer)) {
    endRun(game, 'caught');
    return;
  }
  if (game.distance >= ESCAPE_DISTANCE) {
    endRun(game, 'escaped');
  }
}

/** The run is over: caught by the farmer, or escaped past the kitchen. */
function endRun(game, how) {
  game.state = how;
  game.best = Math.max(game.best, game.score);
  game.sound.stopMusic();
  if (how === 'caught') game.sound.caught();
  else game.sound.escaped();
  game.message = how === 'caught'
    ? 'The farmer caught you at the kitchen door.'
    : 'You made it past the kitchen. Thanksgiving is safe this year!';
}

/** The autopilot that plays the game for a screenshot: jump what can be
 * jumped, slide under the beams, and wait out a low knife. */
export function autopilot(game) {
  const turkey = game.turkey;
  const tbox = turkeyBox(turkey);
  const ahead = game.world.hazards
    .filter((h) => !h.hit && h.x + h.width > TURKEY.x)
    .sort((a, b) => a.x - b.x)[0];
  const input = { jumpPressed: false, slideHeld: false, hideHeld: false, restartPressed: false, pausePressed: false, mutePressed: false };
  if (!ahead) return input;
  const gap = ahead.x - (TURKEY.x + TURKEY.width);
  if (ahead.kind === 'beam') {
    if (gap < 200) input.slideHeld = true;
    return input;
  }
  if (ahead.kind === 'knife') {
    // The blade swings slowly, and only its tip bites: jump it when
    // the blade hangs in the turkey's lane, and run straight under
    // it when the swing has carried the tip clear of the turkey's head.
    if (gap < 90 && turkey.grounded) {
      const blade = knifeBox(ahead, game.time);
      if (Math.abs(blade.angle) < 0.45) input.jumpPressed = true;
    }
    return input;
  }
  // Jump late, not early: the jump stays above a hazard's top for
  // about half a second, so it must start when the hazard is close
  // enough that it has passed under the turkey before the landing.
  if (gap < 90 && turkey.grounded) input.jumpPressed = true;
  void tbox;
  return input;
}

/** Draw one frame: the background, the world, the farmer, the turkey, the HUD. */
export function drawGame(ctx, game) {
  const stage = stageAt(game.distance);
  drawBackground(ctx, stage, game.distance * 30, game.time);
  // Haystacks first, so the turkey can hide behind one.
  for (const hay of game.world.haystacks) drawHay(ctx, hay.x, hay.y, hay.width, hay.height, true);
  for (const corn of game.world.corns) {
    if (!corn.taken) drawCorn(ctx, corn.x, corn.y, corn.size, game.time * 3 + corn.x);
  }
  for (const hazard of game.world.hazards) {
    if (hazard.kind === 'fence') drawFence(ctx, hazard.x, hazard.y, hazard.width, hazard.height);
    else if (hazard.kind === 'haybale') drawHay(ctx, hazard.x, hazard.y, hazard.width, hazard.height, false);
    else if (hazard.kind === 'beam') drawBeam(ctx, hazard.x, hazard.y, hazard.width, hazard.height);
    else if (hazard.kind === 'pitchfork') drawPitchfork(ctx, hazard.x, hazard.y, hazard.width, hazard.height);
    else if (hazard.kind === 'oven') drawOven(ctx, hazard.x, hazard.y, hazard.width, hazard.height, game.time * 6 + hazard.phase);
    else if (hazard.kind === 'knife') {
      const blade = knifeBox(hazard, game.time);
      drawKnife(ctx, hazard.x, hazard.y, hazard.width, hazard.height, blade.angle);
    } else if (hazard.kind === 'pot') drawPot(ctx, hazard.x, hazard.y, hazard.width, hazard.height, game.time * 2 + hazard.phase);
  }
  // The farmer, when he is close enough to see and the run has begun.
  const fx = farmerX(game.farmer);
  if (game.state !== 'title' && fx + FARMER.width > 0) {
    drawFarmer(ctx, fx, GROUND_Y - FARMER.height, FARMER.width, FARMER.height, game.time * 10, farmerMood(game.farmer, game.hidden) === 'searching');
  }
  // The turkey, blinking while invulnerable, half-hidden in the hay.
  const turkey = game.turkey;
  const tbox = turkeyBox(turkey);
  const blink = game.time < game.invulnerableUntil && Math.floor(game.time * 12) % 2 === 0;
  if (!blink) {
    ctx.save();
    if (game.hidden) ctx.globalAlpha = 0.45;
    drawTurkey(ctx, tbox.x, tbox.y, tbox.width, tbox.height, game.time * 12, turkey.sliding);
    ctx.restore();
  }
  drawHud(ctx, game, stage);
  if (game.state === 'title') drawTitle(ctx, game);
  else if (game.state === 'caught') drawEnd(ctx, game, 'CAUGHT!', PALETTE.red);
  else if (game.state === 'escaped') drawEnd(ctx, game, 'ESCAPED!', '#2e7d32');
  else if (game.paused) drawPaused(ctx);
}

/** The HUD: score, distance, lives, the stage, and how close the farmer is. */
function drawHud(ctx, game, stage) {
  ctx.fillStyle = 'rgba(46,33,24,0.85)';
  ctx.fillRect(0, 0, VIEW.width, 64);
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`SCORE ${game.score}`, 24, 32);
  ctx.fillText(`${Math.floor(game.distance)} m / ${ESCAPE_DISTANCE} m`, 300, 32);
  ctx.fillText(stage.name, 620, 32);
  // Lives as hearts.
  for (let i = 0; i < 3; i++) {
    const x = 900 + i * 40;
    ctx.fillStyle = i < game.lives ? PALETTE.red : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(x + 14, 44);
    ctx.bezierCurveTo(x, 28, x + 4, 18, x + 14, 26);
    ctx.bezierCurveTo(x + 24, 18, x + 28, 28, x + 14, 44);
    ctx.fill();
  }
  // The farmer's gap: a bar that empties as he closes in.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(1030, 22, 200, 20);
  const gapFraction = Math.max(0, Math.min(1, game.farmer.gap / (FARMER.searchGap + 6)));
  ctx.fillStyle = gapFraction > 0.4 ? PALETTE.gold : PALETTE.red;
  ctx.fillRect(1030, 22, 200 * gapFraction, 20);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('FARMER', 1030, 12);
  if (game.hidden) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDING IN THE HAY...', VIEW.width / 2, 96);
  }
}

/** The title screen: the game's name, its story, and its controls. */
function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(35,50,70,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillText('GOBBLE RUN', VIEW.width / 2, 190);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText("A turkey's great escape", VIEW.width / 2, 250);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW.width / 2, 320);
  ctx.fillText('Run the farmyard, the barn and the kitchen. Jump the fences,', VIEW.width / 2, 356);
  ctx.fillText('slide under the beams, dodge the oven and the carving knife.', VIEW.width / 2, 392);
  ctx.fillText('Hide in the haystacks when the farmer gets too close.', VIEW.width / 2, 428);
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('SPACE or CLICK to jump  •  DOWN to slide  •  H to hide  •  P to pause', VIEW.width / 2, 500);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 32px system-ui, sans-serif';
  const blink = Math.floor(game.time * 2) % 2 === 0;
  if (blink) ctx.fillText('PRESS SPACE TO RUN', VIEW.width / 2, 580);
  if (game.best > 0) {
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText(`Best score: ${game.best}`, VIEW.width / 2, 630);
  }
}

/** An end screen: caught or escaped, with the score and a restart. */
function drawEnd(ctx, game, title, colour) {
  ctx.fillStyle = 'rgba(35,50,70,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = colour === PALETTE.red ? '#ff8a7a' : '#9be29b';
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillText(title, VIEW.width / 2, 220);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '28px system-ui, sans-serif';
  ctx.fillText(game.message, VIEW.width / 2, 300);
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(`Score: ${game.score}   •   Distance: ${Math.floor(game.distance)} m`, VIEW.width / 2, 370);
  ctx.fillText(`Best: ${game.best}`, VIEW.width / 2, 420);
  const blink = Math.floor(game.time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('PRESS R OR SPACE TO RUN AGAIN', VIEW.width / 2, 500);
  }
  void colour;
}

/** The paused overlay. */
function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(35,50,70,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, VIEW.height / 2);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('Press P to keep running', VIEW.width / 2, VIEW.height / 2 + 60);
}
