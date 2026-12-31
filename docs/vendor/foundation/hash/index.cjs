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

// src/hash/index.ts
var hash_exports = {};
__export(hash_exports, {
  appendHashSeedLabel: () => appendHashSeedLabel,
  appendHashSeedNumber: () => appendHashSeedNumber,
  appendHashSeedPart: () => appendHashSeedPart,
  createHashSeed: () => createHashSeed,
  hash2D: () => hash2D,
  hash2DWithSeed: () => hash2DWithSeed,
  mixHashCharacter: () => mixHashCharacter,
  mixHashNumber: () => mixHashNumber,
  normalizeHash: () => normalizeHash,
  registerHashLabel: () => registerHashLabel,
  registerHashLabels: () => registerHashLabels,
  registerHashSeed: () => registerHashSeed,
  registerHashSeeds: () => registerHashSeeds,
  resolveHashSeed: () => resolveHashSeed,
  resolveHashSeedInput: () => resolveHashSeedInput
});
module.exports = __toCommonJS(hash_exports);

// src/constants.ts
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  appendHashSeedLabel,
  appendHashSeedNumber,
  appendHashSeedPart,
  createHashSeed,
  hash2D,
  hash2DWithSeed,
  mixHashCharacter,
  mixHashNumber,
  normalizeHash,
  registerHashLabel,
  registerHashLabels,
  registerHashSeed,
  registerHashSeeds,
  resolveHashSeed,
  resolveHashSeedInput
});
//# sourceMappingURL=index.cjs.map