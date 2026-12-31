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

// src/math/index.ts
var math_exports = {};
__export(math_exports, {
  cardinalFromAngle: () => cardinalFromAngle,
  clamp: () => clamp,
  degreesToRadians: () => degreesToRadians,
  fract: () => fract,
  lerp: () => lerp,
  smoothstep: () => smoothstep,
  wrapRadians: () => wrapRadians
});
module.exports = __toCommonJS(math_exports);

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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  cardinalFromAngle,
  clamp,
  degreesToRadians,
  fract,
  lerp,
  smoothstep,
  wrapRadians
});
//# sourceMappingURL=index.cjs.map