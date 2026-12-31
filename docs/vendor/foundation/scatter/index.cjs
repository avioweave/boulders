"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/scatter/index.ts
var scatter_exports = {};
__export(scatter_exports, {
  planScatter: () => planScatter
});
module.exports = __toCommonJS(scatter_exports);

// src/constants.ts
var UINT32_GOLDEN_RATIO = 2654435769;
var UINT32_RANGE = 4294967296;

// src/hash/core.ts
var FNV_PRIME = 16777619;
function createHashSeed(seed) {
  return seed >>> 0;
}
function mixHashCharacter(hash, charCode) {
  hash ^= charCode;
  return Math.imul(hash, FNV_PRIME);
}
function mixHashNumber(hash, value) {
  let normalized = Number.isFinite(value) ? Math.trunc(value) : 0;
  hash = mixHashCharacter(hash, normalized & 255);
  normalized >>= 8;
  hash = mixHashCharacter(hash, normalized & 255);
  normalized >>= 8;
  hash = mixHashCharacter(hash, normalized & 255);
  normalized >>= 8;
  return mixHashCharacter(hash, normalized & 255);
}
function appendHashSeedNumber(seedHash, value) {
  return mixHashNumber(seedHash + UINT32_GOLDEN_RATIO >>> 0, value);
}
function normalizeHash(hash) {
  return (hash >>> 0) / UINT32_RANGE;
}
function hash2DWithSeed(seedHash, x, y) {
  let hash = appendHashSeedNumber(seedHash, x);
  hash = appendHashSeedNumber(hash, y);
  return normalizeHash(hash);
}

// src/scatter/core.ts
var DENSITY_SALT = 439041101;
var JITTER_X_SALT = 725372254;
var JITTER_Z_SALT = 1011703407;
var SCALE_SALT = 1298034544;
var ROTATION_SALT = 1584361601;
var PLACEMENT_SEED_SALT = 1869644178;
var POISSON_JITTER_X_SALT = 1887539875;
var POISSON_JITTER_Z_SALT = 2173871028;
var FULL_TURN_RADIANS = Math.PI * 2;
var UINT32_MAX = 4294967295;
function isFiniteBounds(bounds) {
  return !!bounds && [bounds.minX, bounds.maxX, bounds.minZ, bounds.maxZ].every(Number.isFinite) && bounds.maxX > bounds.minX && bounds.maxZ > bounds.minZ;
}
function isValidRange(range, allowNegativeStart = true) {
  return Array.isArray(range) && range.length === 2 && range.every((value) => !Number.isNaN(value)) && (allowNegativeStart || range[0] >= 0) && range[0] <= range[1];
}
function pointInPolygon(x, z, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    if (!a || !b) continue;
    const crosses = a.z > z !== b.z > z;
    if (!crosses) continue;
    const intersectX = (b.x - a.x) * (z - a.z) / (b.z - a.z) + a.x;
    if (x < intersectX) inside = !inside;
  }
  return inside;
}
function pointInExclusionZone(x, z, zone) {
  if (zone.type === "circle") return Math.hypot(x - zone.x, z - zone.z) <= zone.radius;
  return pointInPolygon(x, z, zone.points);
}
function isExcluded(x, z, zones) {
  if (!zones || zones.length === 0) return false;
  return zones.some((zone) => pointInExclusionZone(x, z, zone));
}
function unitFromHash(seedHash, salt, ix, iz) {
  return hash2DWithSeed(appendHashSeedNumber(seedHash, salt), ix, iz);
}
function gridCandidates(bounds, spacing) {
  const candidates = [];
  const firstX = Math.ceil(bounds.minX / spacing - 0.5);
  const firstZ = Math.ceil(bounds.minZ / spacing - 0.5);
  for (let iz = firstZ; (iz + 0.5) * spacing < bounds.maxZ; iz += 1) {
    const z = (iz + 0.5) * spacing;
    for (let ix = firstX; (ix + 0.5) * spacing < bounds.maxX; ix += 1) {
      const x = (ix + 0.5) * spacing;
      candidates.push({ x, z, ix, iz });
    }
  }
  return candidates;
}
function poissonDiscCandidates(bounds, minDistance, seedHash) {
  const grid = gridCandidates(bounds, minDistance);
  const accepted = [];
  for (const cell of grid) {
    const jitterX = (unitFromHash(seedHash, POISSON_JITTER_X_SALT, cell.ix, cell.iz) * 2 - 1) * (minDistance / 2);
    const jitterZ = (unitFromHash(seedHash, POISSON_JITTER_Z_SALT, cell.ix, cell.iz) * 2 - 1) * (minDistance / 2);
    const x = cell.x + jitterX;
    const z = cell.z + jitterZ;
    if (x < bounds.minX || x >= bounds.maxX || z < bounds.minZ || z >= bounds.maxZ) continue;
    let clear = true;
    for (const other of accepted) {
      if (Math.hypot(x - other.x, z - other.z) < minDistance) {
        clear = false;
        break;
      }
    }
    if (clear) accepted.push({ x, z, ix: cell.ix, iz: cell.iz });
  }
  return accepted;
}
function planScatter(options) {
  const {
    bounds,
    spacing,
    sampleHeight,
    seed,
    mode = "grid",
    elevationBand = [-Infinity, Infinity],
    slopeRange = [0, Infinity],
    exclusionZones,
    density = 1,
    jitter = 0,
    scaleRange = [1, 1],
    rotationJitter = true
  } = options;
  if (!isFiniteBounds(bounds) || !Number.isFinite(spacing) || spacing <= 0 || typeof sampleHeight !== "function" || !Number.isFinite(seed) || mode !== "grid" && mode !== "poisson" || !isValidRange(elevationBand) || !isValidRange(slopeRange, false) || !Number.isFinite(density) || density < 0 || density > 1 || !Number.isFinite(jitter) || jitter < 0 || !isValidRange(scaleRange, false) || scaleRange[0] <= 0) {
    throw new RangeError("planScatter: invalid bounds, spacing, sampler, seed or options");
  }
  const seedHash = createHashSeed(seed);
  const half = spacing / 2;
  const candidates = mode === "poisson" ? poissonDiscCandidates(bounds, spacing, seedHash) : gridCandidates(bounds, spacing);
  const placements = [];
  for (const candidate of candidates) {
    const { x, z, ix, iz } = candidate;
    const y = sampleHeight(x, z);
    if (!Number.isFinite(y) || y < elevationBand[0] || y > elevationBand[1]) continue;
    const east = sampleHeight(x + half, z);
    const west = sampleHeight(x - half, z);
    const north = sampleHeight(x, z + half);
    const south = sampleHeight(x, z - half);
    if (![east, west, north, south].every(Number.isFinite)) continue;
    const slope = Math.hypot((east - west) / spacing, (north - south) / spacing);
    if (slope < slopeRange[0] || slope > slopeRange[1]) continue;
    if (density < 1 && unitFromHash(seedHash, DENSITY_SALT, ix, iz) > density) continue;
    const jitterX = jitter > 0 ? (unitFromHash(seedHash, JITTER_X_SALT, ix, iz) * 2 - 1) * jitter : 0;
    const jitterZ = jitter > 0 ? (unitFromHash(seedHash, JITTER_Z_SALT, ix, iz) * 2 - 1) * jitter : 0;
    const placedX = x + jitterX;
    const placedZ = z + jitterZ;
    if (isExcluded(placedX, placedZ, exclusionZones)) continue;
    const placedY = jitter > 0 ? sampleHeight(placedX, placedZ) : y;
    if (!Number.isFinite(placedY)) continue;
    const rotationY = rotationJitter ? unitFromHash(seedHash, ROTATION_SALT, ix, iz) * FULL_TURN_RADIANS : 0;
    const scale = scaleRange[0] + (scaleRange[1] - scaleRange[0]) * unitFromHash(seedHash, SCALE_SALT, ix, iz);
    const placementSeed = Math.round(unitFromHash(seedHash, PLACEMENT_SEED_SALT, ix, iz) * UINT32_MAX) >>> 0;
    placements.push({ x: placedX, y: placedY, z: placedZ, rotationY, scale, seed: placementSeed });
  }
  return placements;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  planScatter
});
//# sourceMappingURL=index.cjs.map