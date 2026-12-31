type WorldPositionLike = {
    x: number;
    y: number;
};
type FacingPositionLike = WorldPositionLike & {
    facing?: number;
};
type GpsLike = {
    latitude: number;
    longitude: number;
};

declare const LONGITUDE_MAX = 180;
declare const LONGITUDE_MIN: number;
declare const LONGITUDE_RANGE: number;
declare const LATITUDE_MAX = 90;
declare const LATITUDE_MIN: number;
declare function snapWorldCoordinate(value: number): number;
declare function wrapWorldCoordinate(worldTilesWide: number, value: number): number;
declare function wrapLongitude(longitude: number): number;
declare function toGps(worldTilesWide: number, x: number, y: number): GpsLike;

export { type FacingPositionLike, type GpsLike, LATITUDE_MAX, LATITUDE_MIN, LONGITUDE_MAX, LONGITUDE_MIN, LONGITUDE_RANGE, type WorldPositionLike, snapWorldCoordinate, toGps, wrapLongitude, wrapWorldCoordinate };
