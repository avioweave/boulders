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

// src/position/index.ts
var position_exports = {};
__export(position_exports, {
  LATITUDE_MAX: () => LATITUDE_MAX,
  LATITUDE_MIN: () => LATITUDE_MIN,
  LONGITUDE_MAX: () => LONGITUDE_MAX,
  LONGITUDE_MIN: () => LONGITUDE_MIN,
  LONGITUDE_RANGE: () => LONGITUDE_RANGE,
  snapWorldCoordinate: () => snapWorldCoordinate,
  toGps: () => toGps,
  wrapLongitude: () => wrapLongitude,
  wrapWorldCoordinate: () => wrapWorldCoordinate
});
module.exports = __toCommonJS(position_exports);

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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LATITUDE_MAX,
  LATITUDE_MIN,
  LONGITUDE_MAX,
  LONGITUDE_MIN,
  LONGITUDE_RANGE,
  snapWorldCoordinate,
  toGps,
  wrapLongitude,
  wrapWorldCoordinate
});
//# sourceMappingURL=index.cjs.map