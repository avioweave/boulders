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

// src/prng/index.ts
var prng_exports = {};
__export(prng_exports, {
  createRandom: () => createRandom
});
module.exports = __toCommonJS(prng_exports);

// src/constants.ts
var UINT32_GOLDEN_RATIO = 2654435769;
var UINT32_RANGE = 4294967296;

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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createRandom
});
//# sourceMappingURL=index.cjs.map