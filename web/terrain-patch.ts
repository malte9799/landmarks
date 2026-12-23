/**
 * A model stood on the map's terrain for a 3D preview: the ground around it
 * drawn as a surface, and the model set on it whole, the way the map sets it.
 * What the `--terrain` contact sheets drew, in the browser.
 *
 * The grounding is the map's own (landmark-ground.ts, and Parchment's fill
 * and coverage under tools/parchment/): whether the model follows the DEM,
 * the fill under a flat model, the 0.3 m sink and the placement's
 * `elevation`. It is kept in step with `placeOnTerrain` and `groundAt` in
 * tools/terrain.ts, which do the same in Node for `bun run sheet --terrain`.
 * A placement with `cutsGround` then has the ground cut down to its floors
 * (ground-cut.ts).
 *
 * The model is taken as published: its bearing and scale baked in (see
 * bakePlacement), x east, y up, z south, metres. Free of Node.
 */
import { parseGlb, writeGlb } from '../src/glb'
import { fillAt, groundFill, type GroundFill } from '../tools/parchment/fill'
import { planCoverage } from '../tools/parchment/landmark-coverage'
import { groundCut } from './ground-cut'
import { groundContacts, groundModel, groundSink, modelGround } from './landmark-ground'

export type Anchor = { lng: number; lat: number; elevation?: number; cutsGround?: boolean }
/** A DEM tile's heights in metres, SIZE x SIZE; null where there is no tile, as over open sea. */
export type TileSource = (z: number, x: number, y: number) => Promise<Float32Array | null>

/** The map's DEM: Mapterhorn terrarium tiles, 512 px, z15 where there is lidar. */
const TILES = 'https://tiles.mapterhorn.com/{z}/{x}/{y}.webp'
const SIZE = 512
const MAX_ZOOM = 15, MIN_ZOOM = 10
/** As tools/terrain.ts: the map's coarse grid, and the ground drawn round a model. */
const GROUND_GRID = 7
const SURROUND = 0.35, SURROUND_MIN = 12
const TERRAIN_COLOUR = [0.37, 0.42, 0.31, 1]

const mercator = (lng: number, lat: number): [number, number] => {
  const s = Math.sin((lat * Math.PI) / 180)
  return [(lng + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)]
}

/** A point in the model's frame (x east, z south, metres) on the map. */
const toLngLat = ({ lng, lat }: Anchor, x: number, z: number): [number, number] =>
  [lng + x / (Math.cos((lat * Math.PI) / 180) * 111320), lat - z / 110574]

/** Decode a terrarium tile as the map does, without the browser's colour management. */
export const fetchTile: TileSource = async (z, x, y) => {
  const response = await fetch(TILES.replace('{z}', String(z)).replace('{x}', String(x)).replace('{y}', String(y)))
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`terrain tile HTTP ${response.status}`)
  const image = await createImageBitmap(await response.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
  const canvas = new OffscreenCanvas(image.width, image.height)
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.drawImage(image, 0, 0)
  const { data } = context.getImageData(0, 0, image.width, image.height)
  const out = new Float32Array(image.width * image.height)
  for (let i = 0; i < out.length; i++) out[i] = data[i * 4] * 256 + data[i * 4 + 1] + data[i * 4 + 2] / 256 - 32768
  return out
}

/** The DEM at one zoom, read synchronously once its tiles are loaded. */
class Dem {
  private tiles = new Map<string, Float32Array | null>()
  constructor(private source: TileSource, readonly z: number) {}

  /** Load every tile under a box of mercator points. */
  async load(points: [number, number][]): Promise<void> {
    const n = 2 ** this.z
    const xs = points.map(p => Math.floor(p[0] * n)), ys = points.map(p => Math.floor(p[1] * n))
    const wanted: Promise<void>[] = []
    for (let x = Math.min(...xs) - 1; x <= Math.max(...xs) + 1; x++)
      for (let y = Math.min(...ys) - 1; y <= Math.max(...ys) + 1; y++) {
        const key = `${x}/${y}`
        if (!this.tiles.has(key)) wanted.push(this.source(this.z, x, y).then(t => { this.tiles.set(key, t) }))
      }
    await Promise.all(wanted)
  }

  /** Bilinear between pixel centres, as the map samples; sea level where there is no tile, null where none is loaded. */
  height([mx, my]: [number, number], fill?: GroundFill | null): number | null {
    const n = 2 ** this.z
    const px = mx * n * SIZE - 0.5, py = my * n * SIZE - 0.5
    const x0 = Math.floor(px), y0 = Math.floor(py)
    const at = (gx: number, gy: number) => {
      const tx = Math.floor(gx / SIZE), ty = Math.floor(gy / SIZE)
      const tile = this.tiles.get(`${tx}/${ty}`)
      if (tile === undefined) return null
      const raw = tile ? tile[(gy - ty * SIZE) * SIZE + (gx - tx * SIZE)] : 0
      const f = fill ? fillAt(fill, [(gx + 0.5) / SIZE / n, (gy + 0.5) / SIZE / n]) : null
      return f === null ? raw : Math.min(raw, f)
    }
    const v = [at(x0, y0), at(x0 + 1, y0), at(x0, y0 + 1), at(x0 + 1, y0 + 1)]
    if (v.some(h => h === null)) return null
    const [a, b, c, d] = v as number[]
    const fx = px - x0, fy = py - y0
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
  }
}

/** The finest zoom with a tile at the anchor: Mapterhorn's z15 covers lidar countries only. */
const zooms = new Map<string, Promise<number>>()
function zoomAt(source: TileSource, anchor: Anchor): Promise<number> {
  const [mx, my] = mercator(anchor.lng, anchor.lat)
  const key = `${Math.floor(mx * 2 ** MIN_ZOOM)}/${Math.floor(my * 2 ** MIN_ZOOM)}`
  let found = zooms.get(key)
  if (!found) zooms.set(key, found = (async () => {
    for (let z = MAX_ZOOM; z > MIN_ZOOM; z--)
      if (await source(z, Math.floor(mx * 2 ** z), Math.floor(my * 2 ** z))) return z
    return MIN_ZOOM
  })())
  return found
}

type Primitive = { position: Float32Array; index: Uint32Array }

/** Every static primitive's positions, through its node transforms, and its triangles. */
function readPrimitives(glb: Uint8Array): Primitive[] {
  const { json, bin } = parseGlb(glb)
  if (json.extensionsRequired?.length) throw new Error(`the model needs ${json.extensionsRequired.join(', ')}`)
  const read = (index: number) => {
    const a = json.accessors[index]
    const view = json.bufferViews[a.bufferView]
    const per = ({ SCALAR: 1, VEC3: 3 } as Record<string, number>)[a.type]
    const Type = ({ 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array } as Record<number, any>)[a.componentType]
    if (!per || !Type || a.sparse || (view.byteStride && view.byteStride !== Type.BYTES_PER_ELEMENT * per)) throw new Error('unsupported accessor layout')
    const start = bin.byteOffset + (view.byteOffset ?? 0) + (a.byteOffset ?? 0)
    return new Type(bin.buffer.slice(start, start + a.count * per * Type.BYTES_PER_ELEMENT))
  }
  const multiply = (a: number[], b: number[]) => Array.from({ length: 16 }, (_, k) => {
    const c = Math.floor(k / 4), r = k % 4
    return a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
  })
  const local = (node: any): number[] => {
    if (node.matrix) return node.matrix
    const [x, y, z, w] = node.rotation ?? [0, 0, 0, 1]
    const [sx, sy, sz] = node.scale ?? [1, 1, 1]
    const [tx, ty, tz] = node.translation ?? [0, 0, 0]
    return [
      (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
      2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
      2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
      tx, ty, tz, 1,
    ]
  }
  const out: Primitive[] = []
  const visit = (i: number, parent: number[]) => {
    const node = json.nodes[i]
    const m = multiply(parent, local(node))
    for (const p of node.mesh !== undefined ? json.meshes[node.mesh].primitives : []) {
      if ((p.mode ?? 4) !== 4 || p.attributes?.POSITION === undefined) continue
      const raw = read(p.attributes.POSITION) as Float32Array
      const position = new Float32Array(raw.length)
      for (let k = 0; k < raw.length; k += 3) {
        const [x, y, z] = [raw[k], raw[k + 1], raw[k + 2]]
        position[k] = m[0] * x + m[4] * y + m[8] * z + m[12]
        position[k + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]
        position[k + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]
      }
      const index = p.indices !== undefined ? Uint32Array.from(read(p.indices)) : Uint32Array.from({ length: raw.length / 3 }, (_, k) => k)
      out.push({ position, index })
    }
    for (const child of node.children ?? []) visit(child, m)
  }
  const nodes: any[] = json.nodes ?? []
  const children = new Set(nodes.flatMap(n => n.children ?? []))
  const roots: number[] = json.scenes?.[json.scene ?? 0]?.nodes ?? nodes.map((_, i) => i).filter(i => !children.has(i))
  for (const root of roots) visit(root, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
  return out
}

/** The ground round a model and the one rise that stands the model on it, both over the lowest ground under it. */
export type TerrainPatch = { shift: number; position: Float32Array; normal: Float32Array; index: Uint32Array }

/** Stand a model on the terrain as the map does (`placeOnTerrain` in tools/terrain.ts) and read the ground round it. */
export async function terrainPatch(glb: Uint8Array, anchor: Anchor, source: TileSource = fetchTile): Promise<TerrainPatch> {
  const prims = readPrimitives(glb)
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity
  for (const { position: p } of prims)
    for (let i = 0; i < p.length; i += 3) {
      minX = Math.min(minX, p[i]), maxX = Math.max(maxX, p[i])
      minY = Math.min(minY, p[i + 1]), maxY = Math.max(maxY, p[i + 1])
      minZ = Math.min(minZ, p[i + 2]), maxZ = Math.max(maxZ, p[i + 2])
    }
  if (!Number.isFinite(minX)) throw new Error('the model has no geometry to stand')

  // A rectangle round the plan, so a long model (a bridge) isn't lost on a square as wide as it is long.
  const margin = Math.max(SURROUND_MIN, SURROUND * Math.sqrt(Math.max(1, (maxX - minX) * (maxZ - minZ))))
  const x0 = minX - margin, z0 = minZ - margin
  const spanX = maxX - minX + 2 * margin, spanZ = maxZ - minZ + 2 * margin
  const dem = new Dem(source, await zoomAt(source, anchor))
  const at = (x: number, z: number) => mercator(...toLngLat(anchor, x, z))
  await dem.load([at(x0, z0), at(x0 + spanX, z0 + spanZ)])
  const bare = (x: number, z: number) => dem.height(at(x, z)) ?? 0

  const contacts = groundContacts(prims.map(p => ({ position: p.position, node: -1 })), { minX, maxX, minZ, maxZ })
  const own = modelGround(contacts, contacts.map(([x, , z]) => bare(x, z)), 1)
  // No fill under a raised model, nor under one built on the DEM.
  const coverage = planCoverage({ min: [minX, minY, minZ], max: [maxX, maxY, maxZ], primitives: prims.map(p => ({ ...p, node: -1 })) })
  const fill = (anchor.elevation ?? 0) <= 0 && !own.follows ? groundFill(coverage, at, 1, p => dem.height(p)) : null
  const ground = (x: number, z: number) => dem.height(at(x, z), fill) ?? 0

  const n = GROUND_GRID - 1
  const grid = Array.from({ length: GROUND_GRID ** 2 }, (_, k) =>
    [minX + ((maxX - minX) * (k % GROUND_GRID)) / n, minZ + ((maxZ - minZ) * Math.floor(k / GROUND_GRID)) / n] as const)
  const sink = groundSink(own, true)
  const { lowest, offset } = groundModel(
    grid.map(([x, z]) => ground(x, z)), 1, own, 1, sink,
    grid.map(([x, z]) => bare(x, z)), contacts.map(([x, , z]) => ground(x, z)),
  )

  const shift = offset - sink + (anchor.elevation ?? 0)
  // The model is placed; only now is the ground cut, so nothing moves with it.
  const cut = anchor.cutsGround ? groundCut(prims) : null
  const drawn = (x: number, z: number) => Math.min(ground(x, z) - lowest, cut ? shift + cut(x, z) : Infinity)

  // A cut is as fine as the model's rows, so the ground is drawn finer for one.
  const step = Math.max(spanX, spanZ) / Math.min(cut ? 256 : 96, Math.max(16, Math.ceil(Math.max(spanX, spanZ) / 2)))
  const nx = Math.max(1, Math.ceil(spanX / step)), nz = Math.max(1, Math.ceil(spanZ / step))
  const sx = spanX / nx, sz = spanZ / nz, row = nx + 1, count = row * (nz + 1)
  const h = Array.from({ length: count }, (_, k) => drawn(x0 + (k % row) * sx, z0 + Math.floor(k / row) * sz))
  const position = new Float32Array(count * 3), normal = new Float32Array(count * 3)
  for (let k = 0; k < count; k++) {
    const i = k % row, j = Math.floor(k / row)
    position.set([x0 + i * sx, h[k], z0 + j * sz], k * 3)
    const dx = (h[j * row + Math.min(i + 1, nx)] - h[j * row + Math.max(i - 1, 0)]) / (2 * sx)
    const dz = (h[Math.min(j + 1, nz) * row + i] - h[Math.max(j - 1, 0) * row + i]) / (2 * sz)
    const l = Math.hypot(dx, 1, dz)
    normal.set([-dx / l, 1 / l, -dz / l], k * 3)
  }
  const index = new Uint32Array(nx * nz * 6)
  for (let j = 0, t = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * row + i, b = a + 1, c = a + row, d = c + 1
    index.set([a, c, b, b, c, d], t); t += 6
  }
  return { shift, position, normal, index }
}

/** The model with the ground added: the model raised by the patch's shift, the ground under it as one more mesh. */
export function withTerrain(glb: Uint8Array, patch: TerrainPatch): Uint8Array {
  const { json, bin } = parseGlb(glb)
  const pad = (n: number) => (4 - (n % 4)) % 4
  const parts: Uint8Array[] = [bin, new Uint8Array(pad(bin.length))]
  let length = bin.length + pad(bin.length)
  json.bufferViews ??= []
  json.accessors ??= []
  const add = (array: Float32Array | Uint32Array, target: number, accessor: object) => {
    const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength)
    json.bufferViews.push({ buffer: 0, byteOffset: length, byteLength: bytes.length, target })
    json.accessors.push({ bufferView: json.bufferViews.length - 1, ...accessor })
    parts.push(bytes, new Uint8Array(pad(bytes.length)))
    length += bytes.length + pad(bytes.length)
    return json.accessors.length - 1
  }
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
  for (let k = 0; k < patch.position.length; k++) {
    lo[k % 3] = Math.min(lo[k % 3], patch.position[k])
    hi[k % 3] = Math.max(hi[k % 3], patch.position[k])
  }
  const count = patch.position.length / 3
  const position = add(patch.position, 34962, { componentType: 5126, count, type: 'VEC3', min: lo, max: hi })
  const normal = add(patch.normal, 34962, { componentType: 5126, count, type: 'VEC3' })
  const indices = add(patch.index, 34963, { componentType: 5125, count: patch.index.length, type: 'SCALAR' })
  json.materials ??= []
  json.materials.push({ name: 'terrain', doubleSided: true, pbrMetallicRoughness: { baseColorFactor: TERRAIN_COLOUR, metallicFactor: 0, roughnessFactor: 1 } })
  json.meshes ??= []
  json.meshes.push({ name: 'terrain', primitives: [{ attributes: { POSITION: position, NORMAL: normal }, indices, material: json.materials.length - 1 }] })

  // The model's roots go under one node that raises them, so animations on them still play.
  json.nodes ??= []
  const scene = json.scenes?.[json.scene ?? 0]
  const nodes: any[] = json.nodes
  const children = new Set(nodes.flatMap(n => n.children ?? []))
  const roots: number[] = scene?.nodes ?? nodes.map((_, i) => i).filter(i => !children.has(i))
  nodes.push({ name: 'placed', translation: [0, patch.shift, 0], children: roots })
  nodes.push({ name: 'terrain', mesh: json.meshes.length - 1 })
  const top = [nodes.length - 2, nodes.length - 1]
  if (scene) scene.nodes = top
  else { json.scenes = [{ nodes: top }]; json.scene = 0 }

  const out = new Uint8Array(length)
  let at = 0
  for (const part of parts) { out.set(part, at); at += part.length }
  json.buffers = [{ ...(json.buffers?.[0] ?? {}), byteLength: length }]
  return writeGlb({ json, bin: out })
}
