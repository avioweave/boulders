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

// src/noise/index.ts
var noise_exports = {};
__export(noise_exports, {
  billowNoise2D: () => billowNoise2D,
  domainWarpNoise2D: () => domainWarpNoise2D,
  fbmNoise2D: () => fbmNoise2D,
  octaveNoise2D: () => octaveNoise2D,
  ridgedNoise2D: () => ridgedNoise2D,
  signedFbmNoise2D: () => signedFbmNoise2D,
  signedValueNoise2D: () => signedValueNoise2D,
  tileableValueNoise2D: () => tileableValueNoise2D,
  turbulenceNoise2D: () => turbulenceNoise2D,
  valueNoise2D: () => valueNoise2D
});
module.exports = __toCommonJS(noise_exports);

// src/constants.ts
var UINT32_GOLDEN_RATIO = 2654435769;
var UINT32_RANGE = 4294967296;

// src/hash/core.ts
var FNV_PRIME = 16777619;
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

// src/math/core.ts
var DEGREES_PER_HALF_TURN = 180;
var FULL_TURN = 2;
var RADIANS_PER_TURN = Math.PI * FULL_TURN;
var EAST_TO_SOUTH = degreesToRadians(45);
var SOUTH_TO_WEST = degreesToRadians(135);
var WEST_TO_NORTH = degreesToRadians(225);
var NORTH_TO_EAST = degreesToRadians(315);
function degreesToRadians(degrees) {
  return degrees * (Math.PI / DEGREES_PER_HALF_TURN);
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  billowNoise2D,
  domainWarpNoise2D,
  fbmNoise2D,
  octaveNoise2D,
  ridgedNoise2D,
  signedFbmNoise2D,
  signedValueNoise2D,
  tileableValueNoise2D,
  turbulenceNoise2D,
  valueNoise2D
});
//# sourceMappingURL=index.cjs.map