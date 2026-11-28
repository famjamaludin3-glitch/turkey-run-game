// A small seeded random generator (mulberry32), so a screenshot scene
// plays the same run every time it is taken from the same seed.

/** A generator that returns a number in [0, 1) on every call. */
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [min, max] from the generator. */
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

/** One element of the array, picked by the generator. */
export function randomPick(random, items) {
  return items[Math.floor(random() * items.length)];
}
