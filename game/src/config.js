// Gobble Run: a turkey's great escape. The turkey runs from the farmyard,
// through the barn, to the kitchen, chased by the farmer and dodging the
// oven and the carving knife. One file, one job: this one holds every
// number the game tunes by, so a balance change lands in one place.

/** The canvas the game draws into, in CSS pixels. */
export const VIEW = { width: 1280, height: 720 };

/** The ground line, in pixels from the top. */
export const GROUND_Y = 600;

/** How far the turkey must run to escape, in metres. */
export const ESCAPE_DISTANCE = 1500;

/** The farmer starts this far behind the turkey, in metres. */
export const START_GAP = 14;

/** The farmer catches the turkey when the gap reaches this, in metres. */
export const CAUGHT_GAP = 0;

/** Lives the turkey starts with. */
export const START_LIVES = 3;

/** The turkey's body, in pixels: wide while running, low while sliding.
 * The jump is high and floaty on purpose: a hazard takes about half a
 * second to pass under the turkey, so the jump must keep it above the
 * hazard's top for at least that long. */
export const TURKEY = {
  x: 260,
  width: 84,
  height: 72,
  slideHeight: 40,
  jumpVelocity: -1200,
  gravity: 2400,
};

/** The run's speed, in pixels a second, at the first metre and the last. */
export const SPEED = { start: 260, end: 460 };

/** Metres a second the turkey covers at the first and last speed. */
export const METRES_PER_SECOND = { start: 9, end: 15 };

/** What a stumble costs: one life and this many metres of gap. */
export const STUMBLE = { lives: 1, gap: 4 };

/** What a corn cob is worth, in points and in metres of gap. */
export const CORN = { points: 50, gap: 1 };

/** The stages of the escape, in order, by distance in metres. */
export const STAGES = [
  {
    name: 'The Farmyard',
    from: 0,
    to: 500,
    sky: '#f7e8c9',
    ground: '#c98f4a',
    grass: '#7da05c',
    hazards: ['fence', 'haybale'],
  },
  {
    name: 'The Barn',
    from: 500,
    to: 1000,
    sky: '#e8c9a0',
    ground: '#8a5a34',
    grass: '#a8763e',
    hazards: ['beam', 'pitchfork', 'haybale'],
  },
  {
    name: 'The Kitchen',
    from: 1000,
    to: 1500,
    sky: '#f2d7b6',
    ground: '#6b4a3a',
    grass: '#b08954',
    hazards: ['oven', 'knife', 'pot'],
  },
];

/** How often hazards and corn appear, in metres of run between spawns. */
export const SPAWN = { hazardEvery: 30, cornEvery: 24, haystackEvery: 200 };

/** The farmer's moods, in metres of gap: close enough to lunge, far enough to search. */
export const FARMER = { lungeGap: 5, searchGap: 20, width: 92, height: 128 };

/** The autumn palette the whole game is drawn in. */
export const PALETTE = {
  ink: '#2e2118',
  cream: '#fff6e3',
  orange: '#e2701d',
  red: '#b23a2e',
  brown: '#6b4226',
  gold: '#f2b705',
  navy: '#233246',
};
