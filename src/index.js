// AvioWeave Boulders: pure terrain sampling; geometry and draw calls are future work.
// Vision and scope: see README.md.

/**
 * Sample world-anchored grid centers against a heightfield. Slope is rise/run
 * (not degrees), estimated with central differences over one grid spacing.
 * Inclusive elevation and slope limits permit adjacent bands to share edges.
 * The sampler must accept coordinates beyond the bounds for edge gradients.
 * Returns objects in z-major order; no three.js or mutable global state.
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
  const rocks = [];
  const half = spacing / 2;
  const firstX = Math.ceil(bounds.minX / spacing - 0.5);
  const firstZ = Math.ceil(bounds.minZ / spacing - 0.5);
  for (let iz = firstZ; (iz + 0.5) * spacing < bounds.maxZ; iz++) {
    const z = (iz + 0.5) * spacing;
    for (let ix = firstX; (ix + 0.5) * spacing < bounds.maxX; ix++) {
      const x = (ix + 0.5) * spacing;
      const y = sampleHeight(x, z);
      if (!Number.isFinite(y) || y < elevationBand[0] || y > elevationBand[1]) continue;
      const east = sampleHeight(x + half, z);
      const west = sampleHeight(x - half, z);
      const north = sampleHeight(x, z + half);
      const south = sampleHeight(x, z - half);
      if (![east, west, north, south].every(Number.isFinite)) continue;
      const slope = Math.hypot((east - west) / spacing, (north - south) / spacing);
      if (slope >= slopeRange[0] && slope <= slopeRange[1]) rocks.push({ x, y, z, slope });
    }
  }
  return rocks;
}

export const STATUS = 'scaffold';
