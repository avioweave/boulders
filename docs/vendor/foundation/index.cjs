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

// src/index.ts
var index_exports = {};
__export(index_exports, {
  CHUNK_SIZE: () => CHUNK_SIZE,
  UINT32_RANGE: () => UINT32_RANGE,
  appendHashSeedLabel: () => appendHashSeedLabel,
  appendHashSeedNumber: () => appendHashSeedNumber,
  appendHashSeedPart: () => appendHashSeedPart,
  billowNoise2D: () => billowNoise2D,
  cardinalFromAngle: () => cardinalFromAngle,
  clamp: () => clamp,
  createHashSeed: () => createHashSeed,
  createRandom: () => createRandom,
  domainWarpNoise2D: () => domainWarpNoise2D,
  fbmNoise2D: () => fbmNoise2D,
  fract: () => fract,
  hash2D: () => hash2D,
  hash2DWithSeed: () => hash2DWithSeed,
  lerp: () => lerp,
  normalizeAngle: () => wrapRadians,
  normalizeHash: () => normalizeHash,
  octaveNoise2D: () => octaveNoise2D,
  planScatter: () => planScatter,
  registerHashLabel: () => registerHashLabel,
  registerHashLabels: () => registerHashLabels,
  registerHashSeed: () => registerHashSeed,
  registerHashSeeds: () => registerHashSeeds,
  relaxVoronoiSites: () => relaxVoronoiSites,
  resolveHashSeed: () => resolveHashSeed,
  resolveHashSeedInput: () => resolveHashSeedInput,
  ridgedNoise2D: () => ridgedNoise2D,
  signedFbmNoise2D: () => signedFbmNoise2D,
  signedValueNoise2D: () => signedValueNoise2D,
  smoothstep: () => smoothstep,
  snapWorldCoordinate: () => snapWorldCoordinate,
  tileableValueNoise2D: () => tileableValueNoise2D,
  toGps: () => toGps,
  turbulenceNoise2D: () => turbulenceNoise2D,
  valueNoise2D: () => valueNoise2D,
  voronoiCells: () => voronoiCells,
  voronoiSiteIndexAt: () => voronoiSiteIndexAt,
  wrapLongitude: () => wrapLongitude,
  wrapWorldCoordinate: () => wrapWorldCoordinate
});
module.exports = __toCommonJS(index_exports);

// src/constants.ts
var CHUNK_SIZE = 32;
var UINT32_GOLDEN_RATIO = 2654435769;
var UINT32_RANGE = 4294967296;

// src/hash/core.ts
var FNV_OFFSET_BASIS = 2166136261;
var FNV_PRIME = 16777619;
var HASH_LABEL_CACHE_LIMIT = 4096;
var registeredHashLabels = /* @__PURE__ */ new Map();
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
function appendHashSeedLabel(seedHash, labelHash) {
  return appendHashSeedNumber(seedHash, labelHash);
}
function appendHashSeedPart(seedHash, value) {
  return appendHashSeedNumber(seedHash, value);
}
function registerHashLabel(label) {
  const cached = registeredHashLabels.get(label);
  if (cached !== void 0) {
    return cached;
  }
  let hash = FNV_OFFSET_BASIS;
  for (let index = 0; index < label.length; index += 1) {
    hash = mixHashCharacter(hash, label.charCodeAt(index));
  }
  const normalizedHash = hash >>> 0;
  registeredHashLabels.set(label, normalizedHash);
  if (registeredHashLabels.size > HASH_LABEL_CACHE_LIMIT) {
    const oldest = registeredHashLabels.keys().next().value;
    registeredHashLabels.delete(oldest);
  }
  return normalizedHash;
}
function registerHashLabels(labels) {
  const hashes = {};
  for (const label of labels) {
    hashes[label] = registerHashLabel(label);
  }
  return hashes;
}
function registerHashSeed(label) {
  return registerHashLabel(label);
}
function registerHashSeeds(labels) {
  return registerHashLabels(labels);
}
function resolveHashSeed(seed) {
  return createHashSeed(seed);
}
function resolveHashSeedInput(seed) {
  if (typeof seed === "number") {
    return resolveHashSeed(seed);
  }
  if (typeof seed === "string") {
    return registerHashSeed(seed);
  }
  return resolveHashSeed(seed);
}
function normalizeHash(hash) {
  return (hash >>> 0) / UINT32_RANGE;
}
function hash2DWithSeed(seedHash, x, y) {
  let hash = appendHashSeedNumber(seedHash, x);
  hash = appendHashSeedNumber(hash, y);
  return normalizeHash(hash);
}
function hash2D(seedHash, x, y) {
  return hash2DWithSeed(seedHash, x, y);
}

// src/math/core.ts
var DEGREES_PER_HALF_TURN = 180;
var FULL_TURN = 2;
var RADIANS_PER_TURN = Math.PI * FULL_TURN;
var EAST_TO_SOUTH = degreesToRadians(45);
var SOUTH_TO_WEST = degreesToRadians(135);
var WEST_TO_NORTH = degreesToRadians(225);
var NORTH_TO_EAST = degreesToRadians(315);
var NORTH = "N";
var EAST = "E";
var SOUTH = "S";
var WEST = "W";
function degreesToRadians(degrees) {
  return degrees * (Math.PI / DEGREES_PER_HALF_TURN);
}
function wrapRadians(radians) {
  let normalizedRadians = radians % RADIANS_PER_TURN;
  if (normalizedRadians < 0) normalizedRadians += RADIANS_PER_TURN;
  return normalizedRadians || 0;
}
function cardinalFromAngle(radians) {
  const normalized = wrapRadians(radians);
  if (normalized < EAST_TO_SOUTH || normalized >= NORTH_TO_EAST) return EAST;
  if (normalized < SOUTH_TO_WEST) return SOUTH;
  if (normalized < WEST_TO_NORTH) return WEST;
  return NORTH;
}
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function fract(value) {
  return value - Math.floor(value);
}
function lerp(start, end, amount) {
  return start + (end - start) * amount;
}
function smoothstep(edge0, edge1, value) {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// src/noise/core.ts
function normalizePositiveInteger(value, fallback) {
  if (value === void 0 || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.max(1, Math.trunc(value));
}
function normalizeFiniteNumber(value, fallback) {
  return value !== void 0 && Number.isFinite(value) ? value : fallback;
}
function sampleValueNoiseCorners(seedHash, x0, x1, y0, y1) {
  const seedX0 = appendHashSeedNumber(seedHash, x0);
  const seedX1 = appendHashSeedNumber(seedHash, x1);
  return {
    v00: normalizeHash(appendHashSeedNumber(seedX0, y0)),
    v10: normalizeHash(appendHashSeedNumber(seedX1, y0)),
    v01: normalizeHash(appendHashSeedNumber(seedX0, y1)),
    v11: normalizeHash(appendHashSeedNumber(seedX1, y1))
  };
}
function wrapTileCoordinate(value, size) {
  return (value % size + size) % size;
}
function valueNoise2D(seedHash, x, y) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = x0 + 1;
  const y1 = y0 + 1;
  const tx = smoothstep(0, 1, fract(x));
  const ty = smoothstep(0, 1, fract(y));
  const { v00, v10, v01, v11 } = sampleValueNoiseCorners(
    seedHash,
    x0,
    x1,
    y0,
    y1
  );
  const a = lerp(v00, v10, tx);
  const b = lerp(v01, v11, tx);
  return lerp(a, b, ty);
}
function signedValueNoise2D(seedHash, x, y) {
  return valueNoise2D(seedHash, x, y) * 2 - 1;
}
function tileableValueNoise2D(seedHash, x, y, options) {
  const width = normalizePositiveInteger(options.width, 1);
  const height = normalizePositiveInteger(options.height, 1);
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = x0 + 1;
  const y1 = y0 + 1;
  const tx = smoothstep(0, 1, fract(x));
  const ty = smoothstep(0, 1, fract(y));
  const { v00, v10, v01, v11 } = sampleValueNoiseCorners(
    seedHash,
    wrapTileCoordinate(x0, width),
    wrapTileCoordinate(x1, width),
    wrapTileCoordinate(y0, height),
    wrapTileCoordinate(y1, height)
  );
  const a = lerp(v00, v10, tx);
  const b = lerp(v01, v11, tx);
  return lerp(a, b, ty);
}
function octaveNoise2D(seedHash, x, y, options = {}) {
  return accumulateOctaveNoise(seedHash, x, y, options, valueNoise2D);
}
function fbmNoise2D(seedHash, x, y, options = {}) {
  return octaveNoise2D(seedHash, x, y, options);
}
function signedFbmNoise2D(seedHash, x, y, options = {}) {
  return fbmNoise2D(seedHash, x, y, options) * 2 - 1;
}
function turbulenceNoise2D(seedHash, x, y, options = {}) {
  return accumulateOctaveNoise(seedHash, x, y, options, sampleTurbulenceValue);
}
function accumulateOctaveNoise(seedHash, x, y, options, sample) {
  const octaves = normalizePositiveInteger(options.octaves, 4);
  const persistence = options.persistence ?? 0.5;
  const lacunarity = options.lacunarity ?? 2;
  let amplitude = 1;
  let frequency = 1;
  let total = 0;
  let normalizer = 0;
  for (let octave = 0; octave < octaves; octave += 1) {
    total += sample(seedHash, x * frequency, y * frequency) * amplitude;
    normalizer += amplitude;
    amplitude *= persistence;
    frequency *= lacunarity;
  }
  return total / normalizer;
}
function sampleTurbulenceValue(seedHash, x, y) {
  return Math.abs(signedValueNoise2D(seedHash, x, y));
}
function billowNoise2D(seedHash, x, y, options = {}) {
  return turbulenceNoise2D(seedHash, x, y, options) * 2 - 1;
}
function ridgedNoise2D(seedHash, x, y, options = {}) {
  return 1 - Math.abs(octaveNoise2D(seedHash, x, y, options) * 2 - 1);
}
function domainWarpNoise2D(seedHash, x, y, options = {}) {
  const warpAmplitude = normalizeFiniteNumber(options.warpAmplitude, 0.5);
  const warpFrequency = normalizeFiniteNumber(options.warpFrequency, 1);
  const warpX = signedFbmNoise2D(
    seedHash + 1,
    x * warpFrequency,
    y * warpFrequency,
    options
  );
  const warpY = signedFbmNoise2D(
    seedHash + 2,
    x * warpFrequency,
    y * warpFrequency,
    options
  );
  return fbmNoise2D(
    seedHash,
    x + warpX * warpAmplitude,
    y + warpY * warpAmplitude,
    options
  );
}

// src/position/core.ts
var LONGITUDE_MAX = 180;
var LONGITUDE_MIN = -LONGITUDE_MAX;
var LONGITUDE_RANGE = LONGITUDE_MAX - LONGITUDE_MIN;
var LATITUDE_MAX = 90;
var LATITUDE_MIN = -LATITUDE_MAX;
function snapWorldCoordinate(value) {
  return Math.round(value);
}
function wrapWorldCoordinate(worldTilesWide, value) {
  if (!Number.isFinite(value)) return 0;
  const range = Number.isFinite(worldTilesWide) ? Math.max(1, Math.abs(worldTilesWide) || 1) : 1;
  const halfRange = range / 2;
  value %= range;
  if (value > halfRange) value -= range;
  if (value < -halfRange) value += range;
  return value || 0;
}
function wrapLongitude(longitude) {
  if (!Number.isFinite(longitude)) return 0;
  longitude %= LONGITUDE_RANGE;
  if (longitude > LONGITUDE_MAX) longitude -= LONGITUDE_RANGE;
  if (longitude < LONGITUDE_MIN) longitude += LONGITUDE_RANGE;
  return longitude || 0;
}
function toGps(worldTilesWide, x, y) {
  if (!Number.isFinite(worldTilesWide) || worldTilesWide === 0) {
    return { latitude: 0, longitude: 0 };
  }
  const longitude = wrapLongitude(
    (Number.isFinite(x) ? x : 0) / worldTilesWide * LONGITUDE_RANGE
  );
  const latitude = clamp(
    -(Number.isFinite(y) ? y : 0) / worldTilesWide * LONGITUDE_MAX,
    LATITUDE_MIN,
    LATITUDE_MAX
  );
  return {
    latitude: Object.is(latitude, -0) ? 0 : latitude,
    longitude
  };
}

// src/prng/core.ts
var SPLITMIX32_MIX_1 = 569420461;
var SPLITMIX32_MIX_2 = 1935289751;
function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = state + UINT32_GOLDEN_RATIO >>> 0;
    let value = state;
    value ^= value >>> 16;
    value = Math.imul(value, SPLITMIX32_MIX_1);
    value ^= value >>> 15;
    value = Math.imul(value, SPLITMIX32_MIX_2);
    value ^= value >>> 15;
    return (value >>> 0) / UINT32_RANGE;
  };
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

// src/voronoi/core.ts
var SAME_POINT = 1e-9;
var ON_EDGE = 1e-9;
function boundsPolygon(bounds) {
  return [
    { x: bounds.minX, y: bounds.minY },
    { x: bounds.maxX, y: bounds.minY },
    { x: bounds.maxX, y: bounds.maxY },
    { x: bounds.minX, y: bounds.maxY }
  ];
}
function doubleSignedArea(polygon) {
  let total = 0;
  for (let index = 0; index < polygon.length; index += 1) {
    const current = polygon[index];
    const next = polygon[(index + 1) % polygon.length];
    total += current.x * next.y - next.x * current.y;
  }
  return total;
}
function clipToBisector(polygon, keep, against) {
  const normalX = against.x - keep.x;
  const normalY = against.y - keep.y;
  const offset = (normalX * (keep.x + against.x) + normalY * (keep.y + against.y)) / 2;
  const clipped = [];
  for (let index = 0; index < polygon.length; index += 1) {
    const current = polygon[index];
    const next = polygon[(index + 1) % polygon.length];
    const currentGap = offset - (normalX * current.x + normalY * current.y);
    const nextGap = offset - (normalX * next.x + normalY * next.y);
    const currentInside = currentGap >= -ON_EDGE;
    const nextInside = nextGap >= -ON_EDGE;
    if (currentInside) clipped.push(current);
    if (currentInside !== nextInside) {
      const along = currentGap / (currentGap - nextGap);
      clipped.push({
        x: current.x + (next.x - current.x) * along,
        y: current.y + (next.y - current.y) * along
      });
    }
  }
  return clipped;
}
function dropRepeatedCorners(polygon) {
  const kept = [];
  for (const point of polygon) {
    const previous = kept[kept.length - 1];
    if (previous !== void 0 && Math.abs(previous.x - point.x) <= SAME_POINT && Math.abs(previous.y - point.y) <= SAME_POINT) {
      continue;
    }
    kept.push(point);
  }
  const first = kept[0];
  const last = kept[kept.length - 1];
  if (kept.length > 1 && first !== void 0 && last !== void 0 && Math.abs(first.x - last.x) <= SAME_POINT && Math.abs(first.y - last.y) <= SAME_POINT) {
    kept.pop();
  }
  return kept;
}
function centroidOf(polygon) {
  const doubled = doubleSignedArea(polygon);
  const area = Math.abs(doubled) / 2;
  if (area === 0) {
    let sumX2 = 0;
    let sumY2 = 0;
    for (const point of polygon) {
      sumX2 += point.x;
      sumY2 += point.y;
    }
    return {
      area: 0,
      centroid: { x: sumX2 / polygon.length, y: sumY2 / polygon.length }
    };
  }
  let sumX = 0;
  let sumY = 0;
  for (let index = 0; index < polygon.length; index += 1) {
    const current = polygon[index];
    const next = polygon[(index + 1) % polygon.length];
    const cross = current.x * next.y - next.x * current.y;
    sumX += (current.x + next.x) * cross;
    sumY += (current.y + next.y) * cross;
  }
  return {
    area,
    centroid: { x: sumX / (3 * doubled), y: sumY / (3 * doubled) }
  };
}
var SAME_DISTANCE = 1e-7;
function neighborsOf(polygon, sites, index) {
  const site = sites[index];
  const found = /* @__PURE__ */ new Set();
  for (let corner = 0; corner < polygon.length; corner += 1) {
    const current = polygon[corner];
    const next = polygon[(corner + 1) % polygon.length];
    const midX = (current.x + next.x) / 2;
    const midY = (current.y + next.y) / 2;
    const own = Math.hypot(site.x - midX, site.y - midY);
    const tolerance = SAME_DISTANCE * Math.max(1, own);
    let best = -1;
    let bestDistance = Infinity;
    for (let other = 0; other < sites.length; other += 1) {
      if (other === index) continue;
      if (isDuplicateOfEarlier(sites, other)) continue;
      const candidate = sites[other];
      const distance = Math.hypot(candidate.x - midX, candidate.y - midY);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = other;
      }
    }
    if (best !== -1 && Math.abs(bestDistance - own) <= tolerance) {
      found.add(best);
    }
  }
  return [...found].sort((a, b) => a - b);
}
function isDuplicateOfEarlier(sites, index) {
  const site = sites[index];
  for (let earlier = 0; earlier < index; earlier += 1) {
    const other = sites[earlier];
    if (Math.abs(other.x - site.x) <= SAME_POINT && Math.abs(other.y - site.y) <= SAME_POINT) {
      return true;
    }
  }
  return false;
}
function voronoiCells(sites, bounds) {
  const degenerate = bounds.maxX <= bounds.minX || bounds.maxY <= bounds.minY;
  const frame = boundsPolygon(bounds);
  return sites.map((site, index) => {
    const empty = {
      index,
      site: { x: site.x, y: site.y },
      polygon: [],
      neighbors: [],
      area: 0,
      centroid: { x: site.x, y: site.y }
    };
    if (degenerate || isDuplicateOfEarlier(sites, index)) return empty;
    let polygon = frame;
    for (let other = 0; other < sites.length; other += 1) {
      if (other === index) continue;
      const against = sites[other];
      if (Math.abs(against.x - site.x) <= SAME_POINT && Math.abs(against.y - site.y) <= SAME_POINT) {
        continue;
      }
      polygon = clipToBisector(polygon, site, against);
      if (polygon.length === 0) break;
    }
    polygon = dropRepeatedCorners(polygon);
    if (polygon.length === 0) return empty;
    const { area, centroid } = centroidOf(polygon);
    return {
      index,
      site: { x: site.x, y: site.y },
      polygon,
      neighbors: neighborsOf(polygon, sites, index),
      area,
      centroid
    };
  });
}
function voronoiSiteIndexAt(sites, x, y) {
  let best = -1;
  let bestDistance = Infinity;
  for (let index = 0; index < sites.length; index += 1) {
    if (isDuplicateOfEarlier(sites, index)) continue;
    const site = sites[index];
    const dx = site.x - x;
    const dy = site.y - y;
    const distance = dx * dx + dy * dy;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = index;
    }
  }
  return best;
}
function clampToBounds(point, bounds) {
  return {
    x: clamp(point.x, bounds.minX, bounds.maxX),
    y: clamp(point.y, bounds.minY, bounds.maxY)
  };
}
function relaxVoronoiSites(sites, bounds, iterations = 1) {
  let current = sites.map((site) => ({
    x: site.x,
    y: site.y
  }));
  for (let pass = 0; pass < iterations; pass += 1) {
    current = voronoiCells(current, bounds).map(
      (cell) => cell.polygon.length === 0 ? cell.site : clampToBounds(cell.centroid, bounds)
    );
  }
  return current;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CHUNK_SIZE,
  UINT32_RANGE,
  appendHashSeedLabel,
  appendHashSeedNumber,
  appendHashSeedPart,
  billowNoise2D,
  cardinalFromAngle,
  clamp,
  createHashSeed,
  createRandom,
  domainWarpNoise2D,
  fbmNoise2D,
  fract,
  hash2D,
  hash2DWithSeed,
  lerp,
  normalizeAngle,
  normalizeHash,
  octaveNoise2D,
  planScatter,
  registerHashLabel,
  registerHashLabels,
  registerHashSeed,
  registerHashSeeds,
  relaxVoronoiSites,
  resolveHashSeed,
  resolveHashSeedInput,
  ridgedNoise2D,
  signedFbmNoise2D,
  signedValueNoise2D,
  smoothstep,
  snapWorldCoordinate,
  tileableValueNoise2D,
  toGps,
  turbulenceNoise2D,
  valueNoise2D,
  voronoiCells,
  voronoiSiteIndexAt,
  wrapLongitude,
  wrapWorldCoordinate
});
//# sourceMappingURL=index.cjs.map