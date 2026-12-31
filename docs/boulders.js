// AvioWeave Boulders: pure terrain sampling; Three.js assets live in mesh.js.
// Vision and scope: see README.md.

import { planScatter } from '@avioweave/foundation/scatter';

/**
 * Thin wrapper around @avioweave/foundation's planScatter(), the shared
 * scatter/placement engine this module's own grid-sampling/slope-filtering
 * math was promoted into (see the foundation repo's SCATTER-ROADMAP.md).
 * Keeps planBoulders()'s exact existing contract: world-anchored grid
 * centers, inclusive elevation band and slope (rise/run, central-difference)
 * filtering, z-major { x, y, z, slope } output, no jitter/rotation/scale and
 * no three.js. The sampler must accept coordinates beyond bounds for edge
 * gradients. Invalid bounds, spacing or bands throw RangeError.
 */
export function planBoulders({ bounds, spacing, sampleHeight, elevationBand = [-Infinity, Infinity], slopeRange = [0, Infinity] }) {
  if (!bounds || ![bounds.minX, bounds.maxX, bounds.minZ, bounds.maxZ].every(Number.isFinite) ||
      bounds.maxX <= bounds.minX || bounds.maxZ <= bounds.minZ || !Number.isFinite(spacing) || spacing <= 0 ||
      typeof sampleHeight !== 'function' || !Array.isArray(elevationBand) || elevationBand.length !== 2 ||
      !Array.isArray(slopeRange) || slopeRange.length !== 2 ||
      elevationBand.some(Number.isNaN) || slopeRange.some(Number.isNaN) ||
      elevationBand[0] > elevationBand[1] || slopeRange[0] < 0 || slopeRange[0] > slopeRange[1]) {
    throw new RangeError('planBoulders: invalid bounds, spacing, sampler or band');
  }
  const half = spacing / 2;
  const placements = planScatter({
    bounds,
    spacing,
    sampleHeight,
    elevationBand,
    slopeRange,
    seed: 0,
    rotationJitter: false,
  });
  return placements
    .map(({ x, y, z }) => ({
      x,
      y,
      z,
      slope: Math.hypot(
        (sampleHeight(x + half, z) - sampleHeight(x - half, z)) / spacing,
        (sampleHeight(x, z + half) - sampleHeight(x, z - half)) / spacing
      ),
    }))
    .sort((a, b) => a.z - b.z || a.x - b.x);
}

export const STATUS = 'scaffold';
