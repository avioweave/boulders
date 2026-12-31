<a href="https://avioweave.github.io/"><img src="https://avioweave.github.io/brand/avioweave-icon-rounded.svg" width="32" height="32" alt="AvioWeave" align="left"></a>

# AvioWeave Boulders

<img src="icon.svg" width="72" height="72" alt="icon" align="right">


A small library of procedurally-generated boulder meshes, reused many times over with randomized rotation, scale
and position to dress mountain slopes and elevation bands so they read as naturally rocky — instead of bare ground
or a flat rock texture. Part of the [AvioWeave](https://github.com/avioweave) family. All AvioWeave libraries:
https://github.com/avioweave and https://avioweave.github.io/

## Scope & what to build next (read this first)

This repo is specifically about mountain-slope *dressing* with discrete rock objects — see "Vision" below
for Lewis's own framing. If you're an agent picking this repo up: read the full "Vision" → "What this is
not" → "Boundary with avioweave/surfaces" sections below before writing any code; they already resolve the
scope questions most likely to cause duplicate or misplaced work (surfaces vs. boulders vs. materials vs.
sim, and the road-cut question specifically).

## Current implementation: placement + Three.js assets

`planBoulders()` remains a pure, worker-safe heightfield planner — now a thin wrapper around
[`@avioweave/foundation`](https://github.com/avioweave/foundation)'s shared `planScatter()`, the
scatter/placement engine this module's own grid/slope math was promoted into. It samples a
**world-anchored grid** at cell centers, so splitting the same area into tiles
preserves placements. It filters by inclusive elevation band (meters) and
slope (rise/run), estimating slope with central differences. Its output is
`[{ x, y, z, slope }]` in z-major order, unchanged.

```js
import { planBoulders } from './src/index.js';

const candidates = planBoulders({
  bounds: { minX: 0, maxX: 100, minZ: 0, maxZ: 100 }, // upper edges exclusive
  spacing: 10, // world units; cells centered at (n + 0.5) * spacing
  sampleHeight: (x, z) => terrainHeight(x, z), // must support samples beyond bounds
  elevationBand: [50, 100], // optional; default unbounded
  slopeRange: [0.3, 1.5], // optional; default [0, Infinity]
});
```

Non-finite height or gradient samples skip that cell. Invalid bounds, spacing
or bands throw `RangeError`. The planner returns *candidates* on a regular grid,
not jittered transforms. `STATUS` remains `'scaffold'` for API compatibility.

`src/mesh.js` exports `createBoulderGeometry({ seed, family })`,
`createBoulderMaterial({ rockType })`, `createBoulder({ seed, family, placement, scale, rockType, material })`,
and `createBoulderField({ placements, seed, prototypes, rockType, scaleRange, sampleHeight, sampleNormal, positionJitter })`.
Families are `block`, `slab`, and `spire`; finishes are stylized `granite`,
`basalt`, `sandstone`, and `limestone` procedural albedo maps (not strict
geological simulations). Seeds deterministically vary a closed, indexed, smoothly shaded shell with broad lobes and rounded shoulders.
Geometry is local +Y with its flat base at `y=0`. Four procedural mineral albedo maps and fine bump maps provide surface detail; the profile remains deliberately stylized rather than photogrammetric.

```js
import { createBoulderField } from './src/mesh.js';
const field = createBoulderField({
  placements: candidates, seed: 17, prototypes: 6, rockType: 'sandstone',
  scaleRange: [0.5, 1.2], sampleHeight: terrainHeight,
});
scene.add(field); // THREE.Group of at most six InstancedMeshes, one shared material
// Later: scene.remove(field); field.userData.dispose();
```

Each `(x,z,seed)` independently chooses a prototype, yaw, nonuniform scale,
and optional world-unit position jitter (default 0.25 when height sampling is
available); input order and adjacent tile boundaries do not change transforms.
The height is resampled after jitter. The terrain
height sampler estimates a local normal for slope alignment. Planner records
must contain the correct sampled `y`; the flat base is tangent at that point.
For a terrain mesh with its own exact normals, provide `sampleNormal(x,z)`.
The field does not own the supplied placements or a terrain mesh.

`createBoulder()` remains available for a single close-study mesh or custom
material. Supply a shared material when making many independent meshes, and
dispose owned geometries/materials after use. The [live Three.js preview](https://avioweave.github.io/boulders/)
shows the instanced field on a 3D slope and a single asset, with rock-type and
seed controls, shadows, orbit/zoom, and quarter/side/top camera presets.
Run `npm ci && npm run build:docs && npm test` to mirror authored source and
Three.js r180 into the Pages `docs/` boundary. The foundation ESM runtime and
MIT notice are a **reviewed, checked-in snapshot** of the pinned Git commit;
normal builds validate the package/lock pin and browser import graph but never
copy `node_modules/@avioweave/foundation/dist` over it. Git-dependency prepare
can reorder exports and rename chunks across clean installs. Only when
intentionally changing that vendor snapshot, run `npm run vendor:update`, inspect
and commit the complete `docs/vendor/foundation/` graph together; the command
checks the pin and rejects missing browser ESM imports before replacement.
The geometry is original; Three.js and the pinned foundation runtime are
vendored under their MIT notices. Full terrain-sim integration and distance
LOD remain future work.

## Vision

Lewis's framing (Dec 29 2026): *"would it make sense to have like a boulders library, but use the boulders
themselves to build mountains to look more mountainy by rotating and scaling them? Then we could create a few
procedurally generated boulders, but keep repeating copies of the same object around the elevation of mountains to
make it look natural."*

This is not a new idea — it's how real terrain tools already do it, and this library leans on that precedent
instead of reinventing it:

- **Gaea** and **World Machine** (the terrain-generation tools most landscape artists use) both ship scatter/
  "populate" systems that place a small library of rock/debris meshes across a generated heightfield, driven by
  slope, altitude and erosion masks, with per-instance jitter in rotation and scale.
- AAA open-world engines (Unreal's Foliage/PCG tools, Far Cry/Horizon-style scatter systems) use the same move at
  massive scale: a handful of base meshes (a dozen rocks, not a thousand), instanced tens of thousands of times with
  randomized transform, because a mountain or hillside reads as "rocky" from the *pattern and silhouette* of
  repeated boulders breaking up the slope, not from every rock being unique.
- The win is performance *and* believability together: a GPU instancing/batching call for a handful of meshes costs
  almost nothing next to a hand-authored unique mesh per rock, and the human eye reads repetition-with-variation
  (rotation, scale, embed depth) as "natural" far more readily than it reads a flat, untextured slope.

That's exactly what this repo is for: a handful of boulder shapes, each seed-varied, instanced heavily across a
mountain's slope and elevation bands with per-instance rotation/scale, so terrain reads as mountainous without
authoring thousands of unique rocks.

## What this is not

This does **not** duplicate [avioweave/surfaces](https://github.com/avioweave/surfaces)' existing `scatterRocks()` /
`rockGeometry()` (walking-distance ground clutter: `cobble | rock | boulder` kinds baked into its `meadow-rocks`,
`field-boulders`, `scree` and `outcrop` surface types, drawn with one `BatchedMesh`). That system already exists,
works, and owns near-camera ground-level rock placement tied to a specific ground surface/texture. See
[Boundary with avioweave/surfaces](#boundary-with-avioweavesurfaces) below for exactly how the two divide up the work.

## Precedent: how trees and surfaces already do seeded, instanced variety

Checked both sibling repos before designing anything here, specifically to reuse their pattern rather than invent a
third one:

- **[avioweave/trees](https://github.com/avioweave/trees)**: every tree's shape, fruit placement and wind phase
  comes from `seedFromLocation(coords, species, salt)` — a stable integer hash of quantized world coordinates, so
  revisiting the same spot regenerates the *identical* tree regardless of load order. Geometry is drawn through
  `THREE.InstancedMesh` per species/LOD bucket (`forest.js`, `detail-layer.js`, `fruit.js`), with explicit detail
  tiers (walking / near / mid / far / aerial) behind one quality knob, and dither cross-fade between tiers so
  nothing pops.
- **[avioweave/surfaces](https://github.com/avioweave/surfaces)**: `planRocks()` is pure, worker-friendly placement
  (`Float32Array` out); `scatterRocks()` draws the result as one `THREE.BatchedMesh` (one draw call, per-rock
  frustum culling) across near/far LOD geometry variants, gated by a shared quality tier. Placement is also keyed
  off a location hash (`seedFromLocation(x, z, cell, salt)`) so the same spot looks the same across reloads however
  tiles are split and loaded.

Boulders reuses this exact shape, not a new one:

- **Seeding**: `seedFromLocation(coords, salt)` — same function signature family as trees/surfaces, so a mountain
  slope regenerates identical boulder placement across reloads and tile-load order.
- **Placement vs. drawing split**: a pure `planBoulders(options)` (no three.js, worker-safe, like surfaces'
  `planRocks`) that returns transforms, separate from the three.js-side draw call. Mountain-scale scatter can run
  tens of thousands of instances across a county; this has to be offloadable to a worker the same way surfaces
  already proved out.
- **Drawing**: `THREE.InstancedMesh` per rock-type/LOD bucket (trees' approach) is the better fit here than a single
  `BatchedMesh`, because boulder *type* (granite vs. limestone vs. shale — see below) needs its own material per
  bucket, the same reason trees buckets by species. Exact choice gets validated against real draw-call/triangle
  budgets once a geometry pass exists — tracked as an open question below, not asserted as settled.
- **LOD**: near (joint/crack detail, embedded-in-ground silhouette), mid (simplified silhouette, still instanced),
  far (folded into the terrain's average-color/texture read, no mesh) — mirrors both repos' tier structure.

## Rock types (real visual differences, not invented ones)

Lewis asked about rock type variety (shale, granite, limestone, etc.) and separately about a road cut exposing
layers. Researched the real differences so the mesh silhouettes and material presets built on them are grounded:

| Type | Formation | Visual character | Boulder silhouette implication |
|---|---|---|---|
| **Granite** | Igneous, intrusive (cooled slowly underground) | Coarse, randomly-oriented interlocking crystals (quartz/feldspar/mica), salt-and-pepper speckle, **no layering** | Rounded-to-angular blocky forms with no internal banding; fractures along joint sets, not bedding — boulders can be any orientation and still look "right" |
| **Limestone** | Sedimentary, often marine/fossiliferous | Fine- to coarse-grained, frequently fossiliferous, breaks along **planar bedding planes**; pale gray/tan/buff | Tabular, layered forms — a convincing boulder shows flat-ish bedding faces roughly parallel to each other, not random facets |
| **Shale** | Sedimentary, compacted clay/silt/mud | Fine-grained, fissile — splits into **thin, flat sheets** along bedding; gray to black (organic content darkens it) | Thin platy/flaky forms, easily fractured into slabs; should *not* look like a single rounded mass |
| **Sandstone** | Sedimentary, clastic (cemented sand grains) | Granular/"sugary" texture, grains visible, warmer tones (tan, buff, red, white) than the others, often cross-bedded | Blocky with rounded edges (weathers by grain loss, not clean fracture), warm color family |

Sources: Kentucky Geological Survey lithology reference; USGS/Utah Geological Survey "Igneous, Sedimentary &
Metamorphic Rocks"; standard field-geology identification charts (grain size, bedding/foliation, hardness as the
primary diagnostic — color is the least reliable cue, which matters for choosing material presets, not just hue).

### Decision: rock-type PBR presets belong in avioweave/materials, not here

`avioweave/materials` already exists specifically to hold shared, cross-repo PBR presets (28 surface presets today:
paint, metal, rubber, plastic, fabric, wood, concrete, asphalt, brick, etc.), each as a `createSurface()`-style
preset plus a catalog tile, per its own `CONTRIBUTING.md` bar ("used in 2+ repos or generic"). Granite/limestone/
shale/sandstone presets are needed by at least two consumers from day one — this repo's boulder meshes *and*
avioweave/surfaces' `outcrop`/`scree`/`field-boulders` ground surfaces — so they clear that bar immediately.
Boulders currently ships a self-contained generic stone material for its preview.
Named geological PBR presets shared across repos remain proposed for
`@avioweave/materials`; this preview does not claim to simulate each lithology.

## The road-cut question — an actual decision

Lewis's own words: *"The main thing i'm wondering about though is when a mountain is blasted through to make a
road, and then the different layers of rock are exposed, so i don't know if we can do something to expose that, or
if that belongs in another repo like surfaces."*

Checked each candidate repo's current scope (cloned read-only, Dec 29 2026) before deciding:

- **avioweave/terrain** does not build 3D geometry at all — it classifies USDA NAIP aerial imagery and open map data
  into 2D material-class rasters and color tints (a palette-indexed image), consumed by `avioweave/maps` and the
  sim. It has no concept of a "cut" or a vertical face. **Not the right home for any part of this.**
- **avioweave/surfaces** owns exactly this kind of thing already: it has a `outcrop` surface type ("Rocky outcrop:
  joints, lichen, grass in cracks", gated by slope > 0.9) and `scree` (slope > 0.6), both rock-face/talus materials
  applied by slope. A road-cut face is the same shape of problem — a material that reads "exposed rock" at a given
  surface orientation — just triggered by *proximity to a cut road edge* instead of *natural slope*.
- **avioweave/materials** holds the shared, generic GLSL building blocks (hex tiling, triplanar, height-blend,
  stochastic tiling) that surfaces' own chunks are explicitly staged to move into once reused. A strata-banding GLSL
  chunk (parallel bands following a dip angle, for limestone/shale) is a strong future-generic candidate but, by
  materials' own stated bar, starts in its one real consumer and moves here once a second consumer needs it.
- **avioweave/boulders** (this repo) is about discrete, embeddable rock *objects*, not an in-place vertical rock
  *face* bound to road/terrain geometry. A road cut isn't a boulder.
- The actual cut *geometry* — deciding where a road grade requires cutting into a slope, how deep, and generating
  the resulting vertical face mesh from the 3D elevation data — is a 3D terrain-mesh operation. Neither `terrain`
  (2D raster only) nor `surfaces` (materials only, no mesh generation) nor `materials` (shaders only) builds that
  mesh. That operation lives in **avioweave/sim**'s build pipeline (`build/layers.py` et al., which already drapes
  roads onto USGS 3DEP elevation and does grade separations) — the one place in the family that actually builds 3D
  terrain + road mesh together.

**Decision:** split cleanly along the family's existing seams rather than forcing it into one repo:

1. **avioweave/surfaces** owns the *material* — a new rock-face surface type (working name `road-cut`, sibling to
   the existing `outcrop`/`scree`), showing banded/dipping strata for sedimentary rock types and jointed/fractured
   faces for igneous/metamorphic, parameterized by the rock-type presets living in `avioweave/materials`. This is
   the piece Lewis actually asked for ("expose that") and it fits a repo that already does exactly this shape of
   work.
2. **avioweave/materials** gets a forward-looking note: if a second consumer needs the strata-banding GLSL chunk
   (e.g. this repo's boulders showing a cut/broken face), promote it out of surfaces then, per the repo's own
   promotion rule — not speculatively built here first.
3. **avioweave/sim** owns *where* a cut happens and the vertical face mesh it exposes, since that's a 3D
   terrain-mesh decision driven by real elevation + road grade data, which only sim's build pipeline currently
   does anything with.

Issues filed, cross-linked to each other and to this repo:

- `avioweave/surfaces#<issue>` — road-cut rock-face surface type
- `avioweave/sim#<issue>` — generate the cut-face geometry where a road grade requires cutting a slope
- `avioweave/materials#<issue>` — rock-type PBR presets (also the one this repo depends on)

## Boundary with avioweave/surfaces

- **avioweave/surfaces**: near-camera, walking-distance ground rock clutter tied to a specific ground surface
  texture (`meadow-rocks`, `field-boulders`, `river-rocks`, `scree`, `outcrop`) — and now also the road-cut rock
  face. Owns *where on the ground* and *how dense*.
- **avioweave/boulders** (here): the mesh *variety* itself — a handful of geologically-informed boulder shapes per
  rock type, built to be instanced heavily at mountain scale (slope/elevation-band dressing, not just a meadow). The
  near-term integration path is for surfaces' `rockGeometry()` to eventually pull its geometry from here instead of
  its own simple box-ish variants, rather than the two repos maintaining separate rock meshes — tracked as a
  surfaces issue, not done silently.

## Open questions

- `InstancedMesh` (per rock-type bucket, trees' approach) vs. `BatchedMesh` (surfaces' approach) for the actual
  draw call — needs real draw-call/triangle numbers once geometry exists, not a guess up front.
- How many base boulder shapes per rock type are enough to avoid visible repetition at mountain scale (trees ships
  dozens of species; surfaces ships a handful of rock variants per kind) — needs a visual pass, not a fixed number
  yet.
- Exact hand-off format to `avioweave/sim`/`avioweave/terrain` for "where on a mountain, at what density, scaled
  how much by elevation band" — likely a `planBoulders()` mirroring surfaces' `planRocks()`, confirmed once sim's
  terrain mesh format is checked against it.

## License

MIT.
