// The farmer: how far behind the turkey he runs, and what he does
// with the gap. He chases when the turkey is close enough to see,
// searches when the turkey hides in a haystack, and lunges when he
// gets close. He never teleports: the gap only moves by the metres
// the game says it moves.

import { FARMER } from './config.js';

/** A fresh farmer: the starting gap behind the turkey. */
export function makeFarmer(startGap) {
  return { gap: startGap, searching: false, lunge: 0 };
}

/** The farmer's mood from the gap: chasing, or searching while the turkey hides. */
export function farmerMood(farmer, hidden) {
  if (hidden) return 'searching';
  if (farmer.gap <= FARMER.lungeGap) return 'lunging';
  if (farmer.gap >= FARMER.searchGap) return 'searching';
  return 'chasing';
}

/** The farmer gains this many metres when the turkey stumbles. */
export function farmerGains(farmer, metres) {
  farmer.gap = Math.max(0, farmer.gap - metres);
}

/** The turkey pulls away by this many metres, never past the search range. */
export function turkeyPullsAway(farmer, metres) {
  farmer.gap = Math.min(FARMER.searchGap + 6, farmer.gap + metres);
}

/** Whether the farmer has caught the turkey. */
export function farmerCaught(farmer) {
  return farmer.gap <= 0;
}

/** The farmer's drawing position: just off the left edge, closer when the gap is small. */
export function farmerX(farmer) {
  // At the starting gap he is off screen; at a 2-metre gap his nose is at the edge.
  return -FARMER.width + 30 + Math.max(0, (FARMER.searchGap - farmer.gap)) * 4;
}
