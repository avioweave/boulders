type HashSeed = number;
type HashSeedInput = HashSeed | string;

declare function createHashSeed(seed: number): HashSeed;
declare function mixHashCharacter(hash: number, charCode: number): number;
declare function mixHashNumber(hash: number, value: number): number;
declare function appendHashSeedNumber(seedHash: HashSeed, value: number): HashSeed;
declare function appendHashSeedLabel(seedHash: HashSeed, labelHash: number): HashSeed;
declare function appendHashSeedPart(seedHash: HashSeed, value: number): HashSeed;
declare function registerHashLabel(label: string): number;
declare function registerHashLabels<const TLabels extends readonly string[]>(labels: TLabels): Record<TLabels[number], number>;
declare function registerHashSeed(label: string): HashSeed;
declare function registerHashSeeds<const TLabels extends readonly string[]>(labels: TLabels): Record<TLabels[number], HashSeed>;
declare function resolveHashSeed(seed: HashSeed): HashSeed;
declare function resolveHashSeedInput(seed: HashSeedInput): HashSeed;
declare function normalizeHash(hash: number): number;
declare function hash2DWithSeed(seedHash: number, x: number, y: number): number;
declare function hash2D(seedHash: HashSeed, x: number, y: number): number;

export { type HashSeed, type HashSeedInput, appendHashSeedLabel, appendHashSeedNumber, appendHashSeedPart, createHashSeed, hash2D, hash2DWithSeed, mixHashCharacter, mixHashNumber, normalizeHash, registerHashLabel, registerHashLabels, registerHashSeed, registerHashSeeds, resolveHashSeed, resolveHashSeedInput };
