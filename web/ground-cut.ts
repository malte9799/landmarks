/**
 * The ground cut down to a sunken model's own floors.
 *
 * The map's terrain is often too coarse to hold a stadium's bowl: abroad it
 * stops at z12, 10 to 20 m a pixel, and the fill under a model
 * (tools/parchment/fill.ts) only spans the ground round it, from the field's
 * edge to the street. Either way the drawn ground runs as one slope from the
 * field to the street, and lower tiers built at their real heights lie under
 * it. A placement with `cutsGround` says the model knows better: inside it
 * the ground is brought down to just under its lowest floors, and a field it
 * closes in down to y = 0. Only ever down, and the model is placed before
 * the cut, so nothing moves.
 *
 * From every floor the ground may rise no steeper than SLOPE, inside and
 * out, so the cut ends in a bank and not a cliff. It never goes below y = 0,
 * where walls and columns end, so it leaves nothing standing in the air.
 *
 * Model frame: x east, y up, z south, metres. Free of Node.
 */
type Primitive = { position: ArrayLike<number>; index: ArrayLike<number> }

/** The highest the ground may stand at a plan point, in the model's own heights; Infinity where the model has no say. */
export type GroundCut = (x: number, z: number) => number

/** Finest cell, and the most along a side. */
const CELL = 1, MAX_CELLS = 512
/** How steeply the ground may rise away from a floor. */
const SLOPE = 0.7
/** Ground kept outside the plan for the bank. */
const APRON = 40
/** Tops lower than this are the base, not floors. */
const LIFTED = 0.2
/** How far under a floor the ground stays, at most: room for the coarser mesh it is drawn as. */
const CLEAR = 0.8
/** The field, just over the model's base. */
const FIELD = 0.1
/** Gaps up to twice this wide don't open a bowl, and a closed-in area this large is a field (metres, m²). */
const GAP = 5, FIELD_AREA = 1500

export function groundCut(primitives: readonly Primitive[]): GroundCut {
  let [minX, maxX, minZ, maxZ] = [Infinity, -Infinity, Infinity, -Infinity]
  for (const { position: p } of primitives)
    for (let i = 0; i < p.length; i += 3) {
      minX = Math.min(minX, p[i]), maxX = Math.max(maxX, p[i])
      minZ = Math.min(minZ, p[i + 2]), maxZ = Math.max(maxZ, p[i + 2])
    }
  if (!Number.isFinite(minX)) return () => Infinity
  const cell = Math.max(CELL, (Math.max(maxX - minX, maxZ - minZ) + 2 * APRON) / MAX_CELLS)
  const x0 = minX - APRON, z0 = minZ - APRON
  const cols = Math.ceil((maxX - minX + 2 * APRON) / cell), rows = Math.ceil((maxZ - minZ + 2 * APRON) / cell)
  const cap = new Float32Array(cols * rows).fill(Infinity)
  const covered = new Uint8Array(cols * rows)

  for (const { position: p, index } of primitives)
    for (let t = 0; t + 2 < index.length; t += 3) {
      const [a, b, c] = [index[t] * 3, index[t + 1] * 3, index[t + 2] * 3]
      const e = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], f = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]]
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]
      const floor = n[1] > 0.7 * Math.hypot(n[0], n[1], n[2])
      const longest = Math.max(Math.hypot(e[0], e[2]), Math.hypot(f[0], f[2]), Math.hypot(e[0] - f[0], e[2] - f[2]))
      const steps = Math.max(1, Math.ceil(longest / (cell * 0.7)))
      for (let i = 0; i <= steps; i++) for (let j = 0; i + j <= steps; j++) {
        const u = i / steps, v = j / steps
        const k = Math.floor((p[a + 2] + e[2] * u + f[2] * v - z0) / cell) * cols + Math.floor((p[a] + e[0] * u + f[0] * v - x0) / cell)
        covered[k] = 1
        const y = p[a + 1] + e[1] * u + f[1] * v
        if (floor && y >= LIFTED) cap[k] = Math.min(cap[k], Math.max(FIELD, y - Math.min(CLEAR, y / 2)))
      }
    }

  for (const k of fields(covered, cols, rows, cell)) cap[k] = FIELD

  // The bank: every cell at most SLOPE above each other one, by two sweeps over its neighbours.
  const near = SLOPE * cell, far = near * Math.SQRT2
  const sweep = (from: number, to: number, d: number) => {
    for (let j = from; j !== to; j += d) for (let m = 0; m < cols; m++) {
      const i = d > 0 ? m : cols - 1 - m, k = j * cols + i
      const at = (di: number, dj: number, rise: number) => {
        const [x, y] = [i + di, j + dj]
        if (x >= 0 && x < cols && y >= 0 && y < rows) cap[k] = Math.min(cap[k], cap[y * cols + x] + rise)
      }
      at(-d, 0, near), at(0, -d, near), at(-1, -d, far), at(1, -d, far)
    }
  }
  sweep(0, rows, 1)
  sweep(rows - 1, -1, -1)

  return (x, z) => {
    const u = (x - x0) / cell - 0.5, v = (z - z0) / cell - 0.5
    const i = Math.floor(u), j = Math.floor(v)
    if (i < 0 || j < 0 || i + 1 >= cols || j + 1 >= rows) return Infinity
    const k = j * cols + i, [tx, tz] = [u - i, v - j]
    return (cap[k] * (1 - tx) + cap[k + 1] * tx) * (1 - tz) + (cap[k + cols] * (1 - tx) + cap[k + cols + 1] * tx) * tz
  }
}

/** The open cells of every large area the model closes in. */
function fields(covered: Uint8Array, cols: number, rows: number, cell: number): number[] {
  const r = Math.round(GAP / cell)
  const wide = grow(covered, cols, rows, r)
  const seen = new Uint8Array(covered.length)
  const flood = (start: number): number[] => {
    const area = [start]
    seen[start] = 1
    for (let q = 0; q < area.length; q++) {
      const k = area[q], i = k % cols
      for (const n of [i > 0 ? k - 1 : -1, i < cols - 1 ? k + 1 : -1, k - cols, k + cols])
        if (n >= 0 && n < covered.length && !seen[n] && !wide[n]) seen[n] = 1, area.push(n)
    }
    return area
  }
  flood(0) // the apron is wider than GAP, so the corner is open ground outside
  const field = new Uint8Array(covered.length)
  for (let k = 0; k < covered.length; k++) {
    if (seen[k] || wide[k]) continue
    const area = flood(k)
    if (area.length * cell * cell >= FIELD_AREA) for (const n of area) field[n] = 1
  }
  // Back out to the model's edge.
  const out: number[] = []
  grow(field, cols, rows, r).forEach((on, k) => { if (on && !covered[k]) out.push(k) })
  return out
}

/** Cells within `r` of a set one, square. */
function grow(cells: Uint8Array, cols: number, rows: number, r: number): Uint8Array {
  const across = new Uint8Array(cells.length), out = new Uint8Array(cells.length)
  for (let k = 0; k < cells.length; k++) if (cells[k]) {
    const i = k % cols, row = k - i
    across.fill(1, row + Math.max(0, i - r), row + Math.min(cols, i + r + 1))
  }
  for (let k = 0; k < cells.length; k++) if (across[k]) {
    const i = k % cols, j = Math.floor(k / cols)
    for (let y = Math.max(0, j - r); y <= Math.min(rows - 1, j + r); y++) out[y * cols + i] = 1
  }
  return out
}
