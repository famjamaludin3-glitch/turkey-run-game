// The world the turkey runs through: the hazards, corn and haystacks
// it meets, how far apart they stand, and what happens when the
// turkey runs into one. The run is endless until the turkey escapes
// or is caught; the world is generated as the turkey covers ground.

import { GROUND_Y, METRES_PER_SECOND, SPAWN, SPEED, STAGES, TURKEY, VIEW } from './config.js';
import { randomInt, randomPick } from './random.js';

/** A hazard's size, in pixels, where it hangs, and how it is dodged.
 * Narrow boxes keep the jump fair: a hazard passes under the turkey
 * in about half a second, inside the jump's time above its top. */
export const HAZARDS = {
  fence: { width: 40, height: 74, dodge: 'jump' },
  haybale: { width: 64, height: 62, dodge: 'jump' },
  beam: { width: 120, height: 150, dodge: 'slide', hang: 190 },
  pitchfork: { width: 36, height: 88, dodge: 'jump' },
  oven: { width: 96, height: 96, dodge: 'jump' },
  knife: { width: 30, height: 260, dodge: 'time', pivotY: 300 },
  pot: { width: 72, height: 70, dodge: 'jump' },
};

/** The stage the turkey is running through at this distance. */
export function stageAt(distance) {
  for (const stage of STAGES) {
    if (distance >= stage.from && distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

/** The run's speed at this distance, in pixels a second. */
export function speedAt(distance) {
  const t = Math.min(1, distance / 1500);
  return SPEED.start + (SPEED.end - SPEED.start) * t;
}

/** The metres a second the turkey covers at this distance. */
export function metresPerSecondAt(distance) {
  const t = Math.min(1, distance / 1500);
  return METRES_PER_SECOND.start + (METRES_PER_SECOND.end - METRES_PER_SECOND.start) * t;
}

/** Pixels of screen a metre of run is worth at this distance. */
export function pixelsPerMetre(distance) {
  return speedAt(distance) / metresPerSecondAt(distance);
}

/** A fresh world: nothing spawned yet, the first hazard a little way ahead. */
export function makeWorld(random) {
  return {
    random,
    hazards: [],
    corns: [],
    haystacks: [],
    nextHazardAt: 60,
    nextCornAt: 30,
    nextHaystackAt: 200,
  };
}

/** Spawn what the turkey is due to meet in the next stretch of run. */
export function spawnAhead(world, distance) {
  const stage = stageAt(distance);
  const ppm = pixelsPerMetre(distance);
  while (world.nextHazardAt <= distance + 55) {
    const kind = randomPick(world.random, stage.hazards);
    const size = HAZARDS[kind];
    const y = size.pivotY !== undefined
      ? size.pivotY
      : size.hang !== undefined
        ? GROUND_Y - size.hang
        : GROUND_Y - size.height;
    world.hazards.push({
      kind,
      x: VIEW.width + 60 + (world.nextHazardAt - distance) * ppm,
      y,
      width: size.width,
      height: size.height,
      at: world.nextHazardAt,
      hit: false,
      phase: world.random() * Math.PI * 2,
    });
    world.nextHazardAt += SPAWN.hazardEvery + randomInt(world.random, -12, 18);
  }
  while (world.nextCornAt <= distance + 55) {
    world.corns.push({
      x: VIEW.width + 80 + (world.nextCornAt - distance) * ppm,
      y: GROUND_Y - randomPick(world.random, [90, 150, 210]),
      size: 44,
      at: world.nextCornAt,
      taken: false,
    });
    world.nextCornAt += SPAWN.cornEvery + randomInt(world.random, -8, 14);
  }
  while (world.nextHaystackAt <= distance + 55) {
    world.haystacks.push({
      x: VIEW.width + 100 + (world.nextHaystackAt - distance) * ppm,
      y: GROUND_Y - 110,
      width: 130,
      height: 110,
      at: world.nextHaystackAt,
    });
    world.nextHaystackAt += SPAWN.haystackEvery + randomInt(world.random, -40, 60);
  }
}

/** Move everything left by the run's speed, and drop what has passed. */
export function moveWorld(world, dt, distance) {
  const dx = speedAt(distance) * dt;
  for (const hazard of world.hazards) hazard.x -= dx;
  for (const corn of world.corns) corn.x -= dx;
  for (const haystack of world.haystacks) haystack.x -= dx;
  world.hazards = world.hazards.filter((h) => h.x + h.width > -80);
  world.corns = world.corns.filter((c) => c.x + c.size > -80);
  world.haystacks = world.haystacks.filter((h) => h.x + h.width > -80);
}

/** Whether two boxes overlap. */
export function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/** The turkey's box this frame: low and wide while sliding, and
 * narrower than its drawing, as in most runners, so a jump that
 * clears a hazard by a feather reads as a clear. */
export function turkeyBox(turkey) {
  const height = turkey.sliding ? TURKEY.slideHeight : TURKEY.height;
  return {
    x: TURKEY.x + 10,
    y: GROUND_Y - height - turkey.yOffset,
    width: TURKEY.width - 20,
    height,
  };
}

/** A swinging knife's blade, as a box, from its pivot and its angle.
 * Only the tip bites: the blade's cutting end is a small box at the
 * very end of the blade, so the turkey can sail over a hanging blade
 * or run under one swung to the side. The whole swinging arc is
 * never the danger zone, or no jump could clear it. */
export function knifeBox(hazard, time) {
  const angle = Math.sin(time * 0.8 + hazard.phase) * 0.8;
  const pivotX = hazard.x + hazard.width / 2;
  const pivotY = hazard.y;
  const tipX = pivotX + Math.sin(angle) * hazard.height * 0.88;
  const tipY = pivotY + Math.cos(angle) * hazard.height * 0.88;
  // A small box, tight on the tip: when the blade swings aside the
  // tip lifts clear of the turkey's head, and only a hanging blade
  // can cut a turkey that runs into it.
  return { x: tipX - 13, y: tipY - 18, width: 26, height: 36, angle };
}
