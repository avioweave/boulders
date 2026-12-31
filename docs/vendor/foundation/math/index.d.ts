type CardinalDirection = 'N' | 'S' | 'E' | 'W';
declare function degreesToRadians(degrees: number): number;
declare function wrapRadians(radians: number): number;
declare function cardinalFromAngle(radians: number): CardinalDirection;
declare function clamp(value: number, min: number, max: number): number;
declare function fract(value: number): number;
declare function lerp(start: number, end: number, amount: number): number;
declare function smoothstep(edge0: number, edge1: number, value: number): number;

export { type CardinalDirection, cardinalFromAngle, clamp, degreesToRadians, fract, lerp, smoothstep, wrapRadians };
