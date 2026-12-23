import { expect, test } from 'bun:test'
import { validateCatalog } from '../src/catalog'
import { groundCut } from '../web/ground-cut'
import { terrainPatch, type TileSource } from '../web/terrain-patch'
import { box, material, writeGlb } from './helpers'

// A square bowl 100 m across round a 60 m field: a low row at 1 m, a high one at 6 m behind it.
const ring = (r0: number, r1: number, y: number) => [
  box([-r1, 0, -r1], [r1, y, -r0]), box([-r1, 0, r0], [r1, y, r1]),
  box([-r1, 0, -r0], [-r0, y, r0]), box([r0, 0, -r0], [r1, y, r0]),
]
const bowl = writeGlb('bowl', [...ring(30, 40, 1), ...ring(40, 50, 6)].map(part => ({ part, material })))
const ANCHOR = { lng: 0, lat: 0 }
/** Ground 5 m up all over but for a dip at the field's middle, as a coarse DEM smears a pit. */
const smeared: TileSource = async (z, x, y) => {
  if (z !== 15) return null
  const n = 512 * 2 ** z, metres = 40075016 / n
  return Float32Array.from({ length: 512 * 512 }, (_, k) => {
    const d = Math.hypot(x * 512 + (k % 512) - n / 2, y * 512 + Math.floor(k / 512) - n / 2) * metres
    return 100 + Math.min(5, d / 8)
  })
}
const heightAt = (p: Float32Array, x: number, z: number) => {
  let best = Infinity, y = NaN
  for (let k = 0; k < p.length; k += 3) { const d = Math.hypot(p[k] - x, p[k + 2] - z); if (d < best) best = d, y = p[k + 1] }
  return y
}

test('cutsGround frees the rows and the field, and moves neither the model nor the ground far off', async () => {
  const plain = await terrainPatch(bowl, ANCHOR, smeared)
  const cut = await terrainPatch(bowl, { ...ANCHOR, cutsGround: true }, smeared)
  expect(cut.shift).toBe(plain.shift)
  expect(heightAt(plain.position, 35, 0)).toBeGreaterThan(1 + plain.shift)
  expect(heightAt(cut.position, 35, 0)).toBeLessThan(1 + cut.shift)
  expect(heightAt(cut.position, 27, 27)).toBeCloseTo(0.1 + cut.shift, 1)
  expect(heightAt(cut.position, 66, 66)).toBeCloseTo(heightAt(plain.position, 66, 66), 1)
})

test('the ground is never cut below y = 0, nor where the model has no floor near', () => {
  const position = new Float32Array([0, 0.3, 0, 0, 0.3, 10, 10, 0.3, 0])
  const cut = groundCut([{ position, index: [0, 1, 2] }])
  expect(cut(2, 2)).toBeGreaterThanOrEqual(0.1)
  expect(cut(2, 2)).toBeLessThan(0.3)
  expect(cut(500, 0)).toBe(Infinity)
})

test('a raised placement cannot cut the ground', () => {
  const catalog = { models: [{ id: 'm', file: 'models/m.glb' }], landmarks: [{ id: 'l', name: 'L', model: 'm', lng: 0, lat: 0, elevation: 3, cutsGround: true }] }
  expect(validateCatalog(catalog)).toContain('landmark "l": a raised model can\'t cut the ground')
})
