/** A point in the plane. Both a diagram's input and its polygon vertices. */
type VoronoiPoint = {
    x: number;
    y: number;
};
/**
 * The rectangle the diagram is drawn inside.
 *
 * A Voronoi diagram over a finite set of sites has unbounded cells around the
 * hull, so every practical use of one clips it to a window. Making the window
 * an argument rather than deriving it from the sites keeps the result stable
 * when a caller adds a site: the cells change, the frame does not.
 */
type VoronoiBounds = {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
};
/** One site's region, already clipped to the diagram's bounds. */
type VoronoiCell = {
    /** Index of this cell's site in the input array. */
    index: number;
    /** The input site, copied so callers cannot reach back through it. */
    site: VoronoiPoint;
    /**
     * The region's corners in counter-clockwise order, or empty when the site
     * owns no area (see {@link voronoiCells} on duplicates and outside sites).
     */
    polygon: VoronoiPoint[];
    /** Indices of the sites across this cell's edges, ascending. */
    neighbors: number[];
    /** Area of {@link polygon}. Zero when the polygon is empty. */
    area: number;
    /** Area centroid, or the site itself when the polygon is empty. */
    centroid: VoronoiPoint;
};
/**
 * Build the Voronoi diagram of `sites`, clipped to `bounds`.
 *
 * Each cell is the set of points in `bounds` closer to its own site than to any
 * other, so the cells tile the rectangle exactly and share their edges. That is
 * what makes the result usable as a region map: every point on the map belongs
 * to exactly one region, and `neighbors` is the region adjacency graph.
 *
 * The result depends only on the numbers passed in - no clock, no randomness,
 * no iteration over object keys - so the same sites and bounds always give the
 * same diagram, on any platform.
 *
 * Two situations produce a cell with an empty polygon, and both are reported
 * rather than thrown:
 *
 * - **Duplicate sites.** Two sites at the same point have no bisector between
 *   them. The earlier one in the array keeps the region; every later copy gets
 *   an empty cell. Ties break by input order so a caller can rely on it.
 * - **Sites outside the bounds.** A site off the window can still own part of
 *   it, and then it gets a real polygon. If it does not, its cell is empty.
 *
 * An empty `sites` array gives an empty result; the bounds are not returned as
 * a cell of their own.
 *
 * Cost is O(n^2) in the number of sites - every site is clipped against every
 * other - which is the right trade for the region counts a map uses (tens to a
 * few thousand) and keeps the whole diagram exact and branch-free at the edges.
 *
 * @param sites - Region seeds. Not mutated; points are copied into the result.
 * @param bounds - The window to clip to. Empty or inverted bounds (`maxX` at or
 *   below `minX`, or the same in y) give every site an empty cell.
 */
declare function voronoiCells(sites: readonly VoronoiPoint[], bounds: VoronoiBounds): VoronoiCell[];
/**
 * Index of the site whose region contains `(x, y)`, or `-1` when `sites` is
 * empty.
 *
 * This is the same question {@link voronoiCells} answers with polygons, asked
 * one point at a time and without building them. Ties - a point exactly on an
 * edge - go to the lower index, matching how duplicate sites break.
 *
 * @param sites - Region seeds.
 * @param x - Query x.
 * @param y - Query y.
 */
declare function voronoiSiteIndexAt(sites: readonly VoronoiPoint[], x: number, y: number): number;
/**
 * Move every site to its cell's centroid, `iterations` times.
 *
 * This is Lloyd's algorithm. Sites scattered by a hash cluster and leave slivers
 * next to slabs; a pass or two of relaxation evens the regions out without
 * making them a grid, which is usually what a region map wants. Three passes is
 * already close to the fixed point for most inputs.
 *
 * Sites are clamped back into `bounds` so a site outside the window is drawn
 * into it rather than left behind with an empty cell forever. A site whose cell
 * comes out empty stays where it is.
 *
 * Deterministic and pure: `sites` is not mutated, and a fresh array is
 * returned even when `iterations` is zero or negative.
 *
 * @param sites - Region seeds to relax.
 * @param bounds - The window the diagram is clipped to.
 * @param iterations - How many relaxation passes to run. Values below one
 *   return a copy of the input.
 */
declare function relaxVoronoiSites(sites: readonly VoronoiPoint[], bounds: VoronoiBounds, iterations?: number): VoronoiPoint[];

export { type VoronoiBounds, type VoronoiCell, type VoronoiPoint, relaxVoronoiSites, voronoiCells, voronoiSiteIndexAt };
