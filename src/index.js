// AvioWeave Boulders (working codename) — scaffold, now wired to @avioweave/foundation.
//
// Vision and scope: see README.md. Geometry generation (boulderGeometry/scatterBoulders) does not exist yet;
// this file establishes real seeding now so this repo never becomes a third independent reimplementation of
// seeded-PRNG/noise logic alongside avioweave/trees' geoseed.js and avioweave/surfaces' noise.js (exactly the
// duplication @avioweave/foundation was ported from Kognabo to remove — see that repo's README). Unlike trees
// and surfaces, boulders has no pre-existing hash32/mulberry32 implementation and no sim-parity or
// already-shipped-forest invariant pinning it to one — there's nothing here yet to preserve, so it starts
// clean on foundation's primitives with no local hash/PRNG of its own.
import { createHashSeed, appendHashSeedNumber, registerHashLabel, createRandom } from '@avioweave/foundation';

/**
 * A stable seed for a boulder at a place: hash of coords (meters, quantized to 1 cm) plus an optional salt,
 * built entirely on @avioweave/foundation's seeded-hash chain. Mirrors the role of trees' and surfaces'
 * seedFromLocation (same spot regenerates the identical boulder whatever tile/load order), deliberately with
 * boulders' own minimal signature (coords object + salt) rather than copying either sibling's shape verbatim.
 *
 *   seedFromLocation({ x, y } | { x, z }, salt?)   meters in your local metric frame, quantized to 1 cm
 */
export function seedFromLocation(coords, salt = 0) {
  if (!coords || typeof coords !== 'object') {
    throw new Error('avioweave-boulders: seedFromLocation needs { x, y } or { x, z }');
  }
  const x = coords.x;
  const y = coords.y ?? (coords.z !== undefined ? -coords.z : undefined);
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new Error('avioweave-boulders: seedFromLocation needs finite coordinates');
  }
  let h = createHashSeed(0);
  h = appendHashSeedNumber(h, Math.round(x * 100));
  h = appendHashSeedNumber(h, Math.round(y * 100));
  if (salt) h = appendHashSeedNumber(h, salt | 0);
  return h >>> 0;
}

/** Seed from a string (rock-type key etc.), via @avioweave/foundation's registerHashLabel. */
export function seedFromKey(key) {
  return registerHashLabel(key);
}

/** A seeded [0, 1) PRNG stream for a given integer seed, via @avioweave/foundation's createRandom. */
export function randomFrom(seed) {
  return createRandom(seed >>> 0);
}

// Not yet implemented -- tracked in README's Open questions, to be built against the above once a geometry
// pass exists:
//   export function planBoulders(options) {}       // pure placement, worker-safe (no three.js)
//   export function boulderGeometry(rockType, variant, lod) {}
//   export function scatterBoulders(options) {}     // three.js draw call (InstancedMesh or BatchedMesh -- TBD)

export const STATUS = 'scaffold';
