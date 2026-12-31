type Noise2DOptions = {
    octaves?: number;
    persistence?: number;
    lacunarity?: number;
};
type DomainWarp2DOptions = Noise2DOptions & {
    warpAmplitude?: number;
    warpFrequency?: number;
};
type TileableNoise2DOptions = {
    width: number;
    height: number;
};
declare function valueNoise2D(seedHash: number, x: number, y: number): number;
declare function signedValueNoise2D(seedHash: number, x: number, y: number): number;
declare function tileableValueNoise2D(seedHash: number, x: number, y: number, options: TileableNoise2DOptions): number;
declare function octaveNoise2D(seedHash: number, x: number, y: number, options?: Noise2DOptions): number;
declare function fbmNoise2D(seedHash: number, x: number, y: number, options?: Noise2DOptions): number;
declare function signedFbmNoise2D(seedHash: number, x: number, y: number, options?: Noise2DOptions): number;
declare function turbulenceNoise2D(seedHash: number, x: number, y: number, options?: Noise2DOptions): number;
declare function billowNoise2D(seedHash: number, x: number, y: number, options?: Noise2DOptions): number;
declare function ridgedNoise2D(seedHash: number, x: number, y: number, options?: Noise2DOptions): number;
declare function domainWarpNoise2D(seedHash: number, x: number, y: number, options?: DomainWarp2DOptions): number;

export { type DomainWarp2DOptions, type Noise2DOptions, type TileableNoise2DOptions, billowNoise2D, domainWarpNoise2D, fbmNoise2D, octaveNoise2D, ridgedNoise2D, signedFbmNoise2D, signedValueNoise2D, tileableValueNoise2D, turbulenceNoise2D, valueNoise2D };
