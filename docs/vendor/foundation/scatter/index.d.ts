interface ScatterBounds {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
}
interface CircleExclusionZone {
    type: 'circle';
    x: number;
    z: number;
    radius: number;
}
interface PolygonExclusionZone {
    type: 'polygon';
    points: ReadonlyArray<{
        x: number;
        z: number;
    }>;
}
type ExclusionZone = CircleExclusionZone | PolygonExclusionZone;
interface ScatterPlacement {
    x: number;
    y: number;
    z: number;
    rotationY: number;
    scale: number;
    seed: number;
}
interface ScatterOptions {
    /** World-space rectangle to scatter within; upper edges are exclusive. */
    bounds: ScatterBounds;
    /** World-anchored grid spacing (also the Poisson-disc minDistance when mode is 'poisson'). */
    spacing: number;
    /** Must tolerate samples slightly outside bounds (used for slope gradients). */
    sampleHeight: (x: number, z: number) => number;
    /** Base seed; same seed + same inputs always produces the same placements. */
    seed: number;
    /** Candidate-generation strategy. Defaults to 'grid'. */
    mode?: 'grid' | 'poisson';
    /** Inclusive elevation band in world units (meters). Defaults to unbounded. */
    elevationBand?: readonly [number, number];
    /** Inclusive slope range, rise/run (not degrees). Defaults to [0, Infinity]. */
    slopeRange?: readonly [number, number];
    /** Polygons/circles a placement must not land inside. */
    exclusionZones?: readonly ExclusionZone[];
    /** Per-candidate keep probability in [0, 1]. Defaults to 1 (always keep). */
    density?: number;
    /** Maximum world-unit position jitter applied to each axis. Defaults to 0. */
    jitter?: number;
    /** Uniform scale range a placement is drawn from. Defaults to [1, 1]. */
    scaleRange?: readonly [number, number];
    /** Randomize rotationY in [0, 2*PI). Defaults to true. */
    rotationJitter?: boolean;
}

/**
 * Generic, framework-agnostic scatter/placement engine (no three.js
 * dependency). Samples candidates over `bounds` (a world-anchored grid, or a
 * seeded Poisson-disc variant via `mode: 'poisson'`), filters by inclusive
 * elevation band and slope range (rise/run estimated by central differences
 * over one grid spacing — the exact math avioweave/boulders' planBoulders()
 * uses), rejects anything inside an exclusion zone (circle or polygon), then
 * derives per-candidate keep probability, position jitter, scale and
 * rotation entirely from this package's own seeded hash (no second RNG).
 *
 * Deterministic: the same seed and the same finite inputs always produce the
 * same output array, in the same order, including across bounds splits in
 * grid mode (grid indices are absolute, not relative to `bounds`, exactly
 * like planBoulders()).
 *
 * Output is plain data — `{x, y, z, rotationY, scale, seed}[]` — with no
 * mesh/three.js objects. Consumers (boulders, trees, plants, garden) own
 * turning candidates into geometry.
 */
declare function planScatter(options: ScatterOptions): ScatterPlacement[];

export { type CircleExclusionZone, type ExclusionZone, type PolygonExclusionZone, type ScatterBounds, type ScatterOptions, type ScatterPlacement, planScatter };
