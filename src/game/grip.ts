// Where the clock on RIVET's workshop is, and where you'd be if you were hanging off it. (What it looks like's in render/townclock.ts)
/** The middle of the face, up from the ground it's stood on. */
export const FACE = { x: 26.5, y: 6.3, z: 6.86 };
/** Which way the hands point at half a minute past thirteen. (Round from the top, the way it goes) */
export const STUCK = { hour: 1, minute: 0.05 };
/** Along, and how far up your feet are. */
export const GRIP = { tick: { x: FACE.x - 0.42, up: FACE.y - 0.4 }, tock: { x: FACE.x + 1.02, up: FACE.y - 1.35 } };
