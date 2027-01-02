/**
 * October Palace, Kyiv (Жовтневий палац; the International Centre of Culture
 * and Arts, built 1838-42 as the Institute for Noble Maidens to a design by
 * Vikentiy Beretti, rebuilt with a concert hall in 1952-57): a yellow and white
 * H-shaped palace over Independence Square, with a half-round colonnade in
 * front and the gabled hall and stage house behind.
 *
 * FRAME: x to the right seen from the front, -y to the front, z up; the origin
 * lies on the axis of the colonnade. Bearing 59.9. z 0 is the forecourt at the
 * north wing's front corner; everything is raised by LIFT at the end.
 *
 * SOURCES
 * - OSM way 62805186 (ODbL): the plan, evened out to be symmetrical (it differs
 *   from that by up to 0.4 m). No published height was found.
 * - Photos on Wikimedia Commons (https://commons.wikimedia.org/wiki/File:...).
 *   Four cameras were fitted together to the OSM corners, 2 to 8 px off at
 *   1,600 to 3,840 px width:
 *   [A] "Алея Героїв Небесної Сотні 1.jpg", AndriiDydiuk, CC BY-SA 4.0, 2016: front
 *   [B] "Будівля Інституту шляхетних дівчат (Жовтневий палац культури) Київ.jpg",
 *       Сергій Венцеславський, CC BY-SA 4.0, 2019: front left
 *   [C] "Pechersk 28 09 13 227.JPG", Wadco2, CC BY-SA 3.0, 2013: north wing, close
 *   [D] "Вид на Октябрьский дворец с севера.JPG", Artemka, CC BY-SA 4.0, 2013:
 *       the rear and the north side from above
 *   Looked at for details: [E] "Будівля Інституту шляхетних дівчат (Жовтневий
 *   палац культури). Київ 21.jpg" and "... 22.jpg", Мандрівниця, CC BY-SA 4.0,
 *   2023 (the colonnade close up); [F] "2019 - Жовтневий палац.jpg", Moahim,
 *   CC BY-SA 4.0 (its inside); [G] "Жовтневий палац 1.JPG", Klymenko Tatyana,
 *   CC BY-SA 4.0, 2013; [H] "Жовтневий палац 1 2021.jpg", Сергій
 *   Венцеславський, CC BY-SA 4.0 (night).
 *
 * MEASURED: storeys, bands, window rows and axes of the front, the north wing
 * and the north rear; column places, cornice and roof heights; the rear gable
 * with its pilasters. Good to about 0.3 m, the rear to 0.5 m.
 * ESTIMATED: depths of mouldings and reveals, roof pitches where only the
 * ridge shows, the ground floors behind trees.
 * NOT SEEN by day: the south wing's outer side and the south-east rear. They
 * mirror the north ones, as the plan does.
 * TERRACE: the granite terrace down to the street: side stairs at both ends of
 * an upper wall with three blind arches, a round bastion before it with a low
 * blind niche, two curved stairs round that, front steps between curved walls,
 * the lamps, and the grass slopes. Plan from OSM (ODbL): retaining walls
 * 171606159 to 171606162, steps 171603675, 171603679, 171603681, 171605133.
 * Heights from [A], [I] and [J], whose cameras were fitted together to the
 * columns, the wings and 14 points of the terrace, mostly 1 to 3 px off: good to about
 * 0.3 m. Evened out to be symmetrical; in reality the front steps lie about 1 m
 * further right.
 *   [I] "Октябский дворец - panoramio.jpg", Maksym Kozlenko, CC BY-SA 3.0, 2006, night
 *   [J] "Международный центр культуры и искусств - panoramio.jpg", Наталья
 *       Филатова, CC BY 3.0, 2012, from the street
 * SIMPLIFIED there: about two steps for every three, crossed bars for the
 * ovals of the railings. ESTIMATED: the lawn between the walls and its rim. On
 * the left the real slope runs up to 15 m further out, to the street; here it
 * ends where it meets the map's ground (see RIM), and round the outer side of
 * both wings it is invented, to cover the base where that ground lies too low.
 * LEFT OUT: posters, trees and shrubs, the joints and ornament of the granite,
 * gutters, aerials, most vents.
 *
 * NIGHT, after [H] and [I]: the colonnade is lit from inside, warm; the fronts
 * have weak light; a few ground-floor windows right of the colonnade are lit.
 * The lamps' globes glow (by _FLOODLIGHT); the terrace itself stays dark.
 *
 * LIFT: the forecourt is level and stands about 11 m over the foot of the front
 * steps, as measured; y 0 is a good metre below that foot. The map's terrain
 * (Mapterhorn z12, about 10 m a pixel) is coarse and still climbs under the
 * building, where the real ground is level: behind, the drawn ground hides
 * most of the ground floor. Basement windows are left out there and at the
 * south wing's rear corner, and ground-floor ones on the south rear.
 */
import { Part, type MaterialSpec, type V3 } from './mesh'
import { finish } from './palette'
import { block, box, lathe, on, plane, plate, raise, save, wall, type Hole, type Plane } from './kyiv-saint-sophia-cathedral'

const LIFT = 12.2
const YELLOW = finish('stucco-yellow', 0xe8c584), WHITE = finish('stucco-white', 0xf1efe8), ROOF = finish('roof-grey', 0x8b9296), IRON = finish('iron-dark', 0x45474b), GRANITE = finish('granite-grey', 0x96938a), WOOD = finish('door-oak', 0x87532f)
const GLASS = { name: 'glass', color: 0x5d6a73, roughness: 0.35 }, LIT = { name: 'window', color: 0x5d6a73, roughness: 0.35 }

type P2 = [number, number]
type M = { Y: Part; W: Part; R: Part; I: Part; G: Part; D: Part; GL: Part; L: Part; FY: Part; FB: Part; GR: Part }

// heights over the forecourt
const PL = 0.9, S0 = 2.3, S1 = 6.65, SL = 7.62, S3 = 12.28, AF = 14.4, EAVE = 16.1
// plan
const XI = 35, XO = 50, YF = -25.2, YM = -12.45, YB = 13.3, YR = 9.8, A1 = 22.7, Y1 = 29.65, A2 = 26.65, Y2 = 42, HX = 17.2, YS = 45.5
const CY = -16.8, RC = 12.3, RE = 12.85, RG = 8.9, RU = 7.6

const pl = (a: P2, b: P2) => plane([...a, 0], [...b, 0])
const cir = (r: number, deg: number): P2 => [r * Math.sin((deg * Math.PI) / 180), CY - r * Math.cos((deg * Math.PI) / 180)]
const quad = (p: Part, P: Plane, u0: number, u1: number, z0: number, z1: number, d = 0) => p.quad(on(P, u0, z0, d), on(P, u1, z0, d), on(P, u1, z1, d), on(P, u0, z1, d))
const mir = (l: P2[]): P2[] => l.map(([x, y]) => [-x, y] as P2).reverse()

/** A moulding along an open line: [out, z] steps, outside to the right of the way; smooth-shaded where the line bends gently. */
function sweep(p: Part, pts: P2[], prof: P2[]) {
  const n = pts.length, e = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] }
  const at = (i: number, [o, z]: P2): V3 => { const a = i ? e(pts[i - 1], pts[i]) : e(pts[0], pts[1]), b = i < n - 1 ? e(pts[i], pts[i + 1]) : a, d = 1 + a[0] * b[0] + a[1] * b[1]; return [pts[i][0] + ((a[0] + b[0]) * o) / d, pts[i][1] + ((a[1] + b[1]) * o) / d, z] }
  // the way a segment faces at one of its ends: between it and its neighbour, if the two are nearly in line
  const looks = (i: number, j: number): P2 => { const a = e(pts[i], pts[i + 1]), o = j === i ? i - 1 : j; if (o < 0 || o > n - 2) return a; const b = e(pts[o], pts[o + 1]), l = Math.hypot(a[0] + b[0], a[1] + b[1]); return a[0] * b[0] + a[1] * b[1] > 0.9 ? [(a[0] + b[0]) / l, (a[1] + b[1]) / l] : a }
  for (let i = 0; i + 1 < n; i++) for (let k = 0; k + 1 < prof.length; k++) {
    const dr = prof[k + 1][0] - prof[k][0], dz = prof[k + 1][1] - prof[k][1], l = Math.hypot(dr, dz), N = (j: number): V3 => { const d = looks(i, j); return [(d[0] * dz) / l, (d[1] * dz) / l, -dr / l] }
    const [A, B, D, E] = [at(i, prof[k]), at(i + 1, prof[k]), at(i + 1, prof[k + 1]), at(i, prof[k + 1])], a = N(i), b = N(i + 1)
    p.tri(A, B, D, undefined, undefined, undefined, [a, b, b]); p.tri(A, D, E, undefined, undefined, undefined, [a, b, a])
  }
}
const BAND = (z0: number, z1: number, o: number): P2[] => [[0, z0], [o, z0 + 0.03], [o, z1 - 0.05], [0, z1]]

/** An upright bar on a wall, open at its ends; a ledge, open at its ends. */
const slat = (p: Part, Q: Plane, u0: number, u1: number, z0: number, z1: number, d0: number, d1: number) => { p.quad(on(Q, u0, z0, d1), on(Q, u1, z0, d1), on(Q, u1, z1, d1), on(Q, u0, z1, d1)); p.quad(on(Q, u0, z0, d0), on(Q, u0, z0, d1), on(Q, u0, z1, d1), on(Q, u0, z1, d0)); p.quad(on(Q, u1, z0, d1), on(Q, u1, z0, d0), on(Q, u1, z1, d0), on(Q, u1, z1, d1)) }
const ledge = (p: Part, Q: Plane, u0: number, u1: number, z0: number, z1: number, d0: number, d1: number) => { p.quad(on(Q, u0, z0, d1), on(Q, u1, z0, d1), on(Q, u1, z1, d1), on(Q, u0, z1, d1)); p.quad(on(Q, u0, z1, d1), on(Q, u1, z1, d1), on(Q, u1, z1, d0), on(Q, u0, z1, d0)); p.quad(on(Q, u0, z0, d0), on(Q, u1, z0, d0), on(Q, u1, z0, d1), on(Q, u0, z0, d1)) }

type Axis = { u: number; hood?: 'flat' | 'ped'; big?: boolean; door?: boolean; bare?: boolean; lit?: boolean }
type Opt = { basement?: boolean; ground?: boolean; rich?: boolean }

/** One wall of the three-storey body between a and b, with its windows. */
function facade(m: M, a: P2, b: P2, axes: Axis[], o: Opt, fine: boolean) {
  const Q = pl(a, b), L = Math.hypot(b[0] - a[0], b[1] - a[1]), { basement = true, ground = true, rich = true } = o
  const bars = (v: number, h: number) => (rich ? { v, h, part: m.I } : undefined), row = (z0: number, z1: number, holes: Hole[], seg = 6) => wall(m.Y, Q, 0, L, z0, z1, holes, fine, seg)
  // basement on its granite foot
  if (fine && basement) { row(PL, S0, axes.filter((x) => !x.door && !x.bare).map((x) => ({ u: x.u, w: 1.1, sill: 0.98, top: 1.8, head: 'flat', fill: m.GL, depth: 0.3 }))); for (const x of axes) if (!x.door && !x.bare) slat(m.W, Q, x.u - 0.2, x.u + 0.2, 1.84, S0, 0, 0.06) } else quad(m.Y, Q, 0, L, PL, S0)
  // ground floor: round windows with white arches
  const g: Hole[] = ground ? axes.filter((x) => !x.door).map((x) => ({ u: x.u, w: 1.1, sill: 3.25, top: 5.55, head: 'round', fill: x.lit && fine ? m.L : m.GL, depth: 0.3, frame: fine ? { w: 0.28, out: 0.08, part: m.W } : undefined, bars: fine ? bars(1, 1) : undefined })) : []
  row(S0, S1, g, rich ? 6 : 4)
  if (fine && ground) {
    const cut = axes.map((x) => ({ u: x.u, r: x.big ? 1.62 : 0.85 })); let at = 0
    for (const c of [...cut, { u: L + 9, r: 9 }]) { const e = c.u - c.r; if (e - at > 0.1) ledge(m.W, Q, at, e, 4.93, 5.08, 0, 0.09); at = c.u + c.r }
    for (const x of axes) if (x.big) arch(m.W, Q, x.u, 4.98, 1.32, 1.62, 0.1, 10)
  }
  for (const x of axes) if (x.door) { block(m.D, Q, x.u - 0.75, x.u + 0.75, PL - 0.2, 4.2, 0, 0.2); block(m.W, Q, x.u - 1.0, x.u - 0.75, PL - 0.2, 4.45, 0, 0.28); block(m.W, Q, x.u + 0.75, x.u + 1.0, PL - 0.2, 4.45, 0, 0.28); block(m.W, Q, x.u - 0.75, x.u + 0.75, 4.2, 4.45, 0, 0.28); if (fine) block(m.GL, Q, x.u - 0.55, x.u + 0.55, 2.55, 4.0, 0.2, 0.26) }
  // first floor
  row(S1, S3, axes.map((x) => ({ u: x.u, w: 1.12, sill: x.big && x.hood === undefined ? 7.2 : 7.92, top: 10.08, head: 'flat', fill: m.GL, depth: 0.3, bars: fine ? bars(1, 1) : undefined })))
  if (fine) for (const x of axes) {
    if (!x.hood) { if (x.big) niche(m, Q, x.u); continue }
    for (const s of [-1, 1]) slat(m.W, Q, x.u + s * 0.7 - 0.12, x.u + s * 0.7 + 0.12, SL + 0.1, 10.34, 0, 0.09)
    if (x.hood === 'flat' || !rich) { block(m.W, Q, x.u - 1.0, x.u + 1.0, 10.32, 10.55, 0, 0.26) } else {
      block(m.W, Q, x.u - 1.05, x.u + 1.05, 10.32, 10.5, 0, 0.24)
      plate(m.W, Q, [[x.u - 1.15, 10.5], [x.u + 1.15, 10.5], [x.u, 11.1]], 0, 0.28)
    }
  }
  // second floor
  row(S3, AF, axes.map((x) => ({ u: x.u, w: 1.12, sill: 12.5, top: 13.92, head: 'flat', fill: m.GL, depth: 0.28, bars: fine ? bars(1, 0) : undefined })))
}

/** A raised half ring with straight ends. */
function arch(p: Part, Q: Plane, u: number, z: number, r0: number, r1: number, out: number, n: number, back = 0) {
  const at = (r: number, i: number, d: number) => on(Q, u - r * Math.cos((Math.PI * i) / n), z + r * Math.sin((Math.PI * i) / n), d)
  for (let i = 0; i < n; i++) { p.quad(at(r0, i, out), at(r0, i + 1, out), at(r1, i + 1, out), at(r1, i, out)); p.quad(at(r1, i, out), at(r1, i + 1, out), at(r1, i + 1, back), at(r1, i, back)); p.quad(at(r0, i, back), at(r0, i + 1, back), at(r0, i + 1, out), at(r0, i, out)) }
  for (const [s, i] of [[-1, 0], [1, n]]) { const a = s < 0 ? r1 : r0, b = s < 0 ? r0 : r1; p.quad(at(a, i, back), at(b, i, back), at(b, i, out), at(a, i, out)) }
}
/** The arch over the balcony door of a wing's front. */
function niche(m: M, Q: Plane, u: number) {
  arch(m.W, Q, u, 10.45, 0.82, 1.4, 0.12, 12)
  for (const s of [-1, 1]) block(m.W, Q, u + s * 0.98 - 0.14, u + s * 0.98 + 0.14, 7.2, 10.3, 0, 0.09)
  block(m.W, Q, u - 1.45, u + 1.45, 10.3, 10.45, 0, 0.14)
}
/** A balcony with a lattice of iron on carved brackets. */
function balcony(m: M, Q: Plane, u0: number, u1: number, z: number, out: number, brackets: number[], fine: boolean) {
  block(m.G, Q, u0, u1, z - 0.28, z, 0, out)
  if (fine) for (const u of brackets) plate(m.I, plane(on(Q, u + 0.14, 0, 0), on(Q, u + 0.14, 0, 1)), [[0, z - 0.28], [out * 0.85, z - 0.28], [out * 0.85, z - 0.45], [0.12, z - 1.0], [0, z - 1.0]], -0.28, 0)
  if (!fine) { block(m.I, Q, u0, u1, z, z + 0.9, 0, out); return }
  fence(m.I, [on(Q, u0 + 0.05, z, 0), on(Q, u0 + 0.05, z, out - 0.06), on(Q, u1 - 0.05, z, out - 0.06), on(Q, u1 - 0.05, z, 0)], 0.95, 0.75)
}
/** An iron railing: posts, two rails and crossed bars; iron is double-sided. */
function fence(p: Part, line: V3[], h: number, step: number, cross = true) {
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step)), at = (t: number, z: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + z], w = 0.03 / L
    p.quad(at(0, h - 0.07), at(1, h - 0.07), at(1, h), at(0, h)); p.quad(at(0, 0.08), at(1, 0.08), at(1, 0.13), at(0, 0.13))
    for (let k = 0; k < n; k++) { const t = k / n, s = (k + 1) / n; p.quad(at(t, 0), at(t + 2 * w, 0), at(t + 2 * w, h), at(t, h)); if (cross) { p.quad(at(t, 0.13), at(t + 1.6 * w, 0.13), at(s, h - 0.07), at(s - 1.6 * w, h - 0.07)); p.quad(at(s - 1.6 * w, 0.13), at(s, 0.13), at(t + 1.6 * w, h - 0.07), at(t, h - 0.07)) } }
  }
}

const modil = (p: Part, Q: Plane, u0: number, u1: number, z0: number, z1: number, d0: number, d1: number) => { slat(p, Q, u0, u1, z0, z1, d0, d1); p.quad(on(Q, u0, z0, d0), on(Q, u1, z0, d0), on(Q, u1, z0, d1), on(Q, u0, z0, d1)) }
/** Modillions under a cornice along a line. */
function modillions(p: Part, a: P2, b: P2, step: number, z0: number, z1: number, d0: number, d1: number, w: number, skip = 0.5) {
  const Q = pl(a, b), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round((L - 2 * skip) / step))
  for (let i = 0; i <= n; i++) { const u = n > 0 ? skip + ((L - 2 * skip) * i) / n : L / 2; modil(p, Q, u - w, u + w, z0, z1, d0, d1) }
}

function body(m: M, fine: boolean) {
  for (const s of [-1, 1]) {
    const f = (a: P2, b: P2, us: number[], at: (i: number) => Omit<Axis, 'u'>, o: Opt = {}) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s > 0) facade(m, a, b, us.map((u, i) => ({ u, ...at(i) })), o, fine); else facade(m, [-b[0], b[1]], [-a[0], a[1]], us.map((u, i) => ({ u: L - u, ...at(i) })).reverse(), o, fine) }
    const flat = () => ({ hood: 'flat' as const })
    f([RE, YM], [XI, YM], Array.from({ length: 8 }, (_, i) => 1.47 + 2.75 * i), (i) => ({ hood: 'flat', lit: s > 0 && i < 4 }))
    f([XI, YM], [XI, YF], [2.25, 6.37, 10.5], (i) => ({ hood: i === 1 ? 'ped' : 'flat', big: i === 1 }))
    f([XI, YF], [XO, YF], [3.4, 7.5, 11.6], (i) => (i === 1 ? { big: true } : { hood: 'ped' }))
    f([XO, YF], [XO, YB], Array.from({ length: 9 }, (_, i) => 3.33 + 3.98 * i), (i) => ({ hood: [1, 3, 4, 5, 7].includes(i) ? 'ped' : 'flat', big: [1, 3, 5, 7].includes(i), door: i === 4, bare: s > 0 && i >= 7 }))
    const g = s < 0, rear: Opt = { basement: false, ground: g, rich: false }
    f([XO, YB], [XI, YB], [3, 7, 11], flat, rear)
    f([XI, YR], [A1, YR], [1.7, 4.6, 7.4, 10.3], flat, rear)
    f([A1, YR], [A1, Y1], [0.9, 3.4, 5.9, 8.4, 10.95, 13.45, 16], flat, rear)
    f([A2, Y1], [A2, Y2], [2.35, 6.17, 9.95], flat, rear)
    f([A2, Y2], [HX, Y2], [4.45, 7.9], flat, rear)
    f([XI, YB], [XI, YR], [], flat, rear); f([A1, Y1], [A2, Y1], [], flat, rear)
    // bands and cornice round the whole of it
    let line: P2[] = [[RE, YM], [XI, YM], [XI, YF], [XO, YF], [XO, YB], [XI, YB], [XI, YR], [A1, YR], [A1, Y1], [A2, Y1], [A2, Y2], [HX, Y2]], front = line.slice(0, 5); if (s < 0) { line = mir(line); front = mir(front) }
    // the base stands out only where the drawn ground stays below it
    const foot = (l: P2[]) => sweep(m.G, l, fine ? [[0.1, -LIFT], [0.1, PL - 0.06], [0, PL]] : [[0, -LIFT], [0, PL]]), wing: P2[] = s > 0 ? line.slice(2, 4) : line.slice(-4, -2)
    sweep(m.G, s > 0 ? line.slice(0, 3) : line.slice(-3), [[0, -LIFT], [0, PL]]); sweep(m.G, s > 0 ? line.slice(3) : line.slice(0, -3), [[0, -LIFT], [0, PL]]); foot(wing)
    if (fine) for (const [k, u] of [[0, 0], [1, 15]] as P2[]) { const Q = pl(wing[0], wing[1]), q = [on(Q, u, -LIFT, 0), on(Q, u, -LIFT, 0.1), on(Q, u, PL - 0.06, 0.1), on(Q, u, PL, 0)]; m.G.quad(...((k ? [...q].reverse() : q) as [V3, V3, V3, V3])) }
    if (fine) { sweep(m.W, front, BAND(S0 - 0.12, S0 + 0.16, 0.12)); { const c = BAND(S0 - 0.12, S0 + 0.16, 0.12).map(([o, z]) => [s * (XO + o), YB, z] as V3); m.W.cap(s > 0 ? [...c].reverse() : c, true) } sweep(m.W, line, BAND(SL, SL + 0.17, 0.1)); sweep(m.W, line, BAND(S3 - 0.02, S3 + 0.15, 0.1)) }
    sweep(m.W, line, BAND(S1, S1 + 0.36, 0.13))
    sweep(m.W, line, fine ? [[0, AF], [0.07, AF + 0.02], [0.07, AF + 0.3], [0.13, AF + 0.32], [0.13, AF + 0.6], [0, AF + 0.66]] : [[0, AF], [0.09, AF], [0.09, AF + 0.62], [0, AF + 0.64]])
    sweep(m.Y, line, [[0, AF], [0, 15.6]])
    sweep(m.W, line, fine ? [[0, 15.4], [0.14, 15.45], [0.2, 15.62], [0.72, 15.72], [0.72, 15.9], [0.95, EAVE]] : [[0, 15.4], [0.2, 15.6], [0.95, EAVE]])
    sweep(m.R, line, [[0.95, EAVE], [1.0, EAVE + 0.02], [1.0, EAVE + 0.09], [0.6, EAVE + 0.27]])
    if (fine) {
      for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; if (front.includes(a) && front.includes(b)) modillions(m.W, a, b, 1.8, 15.52, 15.72, 0.15, 0.62, 0.11) }
      const o = 0.55, r: P2[] = [[RE + 1.4, YM - o], [XI - o, YM - o], [XI - o, YF - o], [XO + o, YF - o], [XO + o, YB + o], [XI - o, YB + o]], q: P2[] = [[A1 + o, YR + 1], [A1 + o, Y1 - o], [A2 + o, Y1 - o], [A2 + o, Y2 + o], [HX, Y2 + o]]
      for (const t of [r, q]) fence(m.I, t.map(([x, y]) => [s * x, y, EAVE + 0.24] as V3), 0.8, 2.2, false)
    }
    // balconies
    const W1 = s > 0 ? pl([XI, YF], [XO, YF]) : pl([-XO, YF], [-XI, YF]), W2 = s > 0 ? pl([XO, YF], [XO, YB]) : pl([-XO, YB], [-XO, YF]), c = s > 0 ? 19.25 : 2 * 19.25 - 19.25
    if (fine) for (const u of [0.3, 13.3, 25.2]) block(m.R, W2, s > 0 ? u - 0.08 : 38.5 - u - 0.08, s > 0 ? u + 0.08 : 38.5 - u + 0.08, PL + 0.1, 15.8, 0.02, 0.24)
    balcony(m, W1, 5.95, 9.05, 7.2, 1.15, [6.4, 8.6], fine); balcony(m, W2, c - 5.1, c + 5.1, 7.2, 1.15, [c - 4.6, c - 1.6, c + 1.6, c + 4.6], fine)
  }
}

const face = (p: Part, ...q: V3[]) => { const u = [0, 1, 2].map((k) => q[1][k] - q[0][k]), v = [0, 1, 2].map((k) => q[2][k] - q[0][k]); const r = u[0] * v[1] - u[1] * v[0] < 0 ? [...q].reverse() : q; if (r.length === 3) p.tri(r[0], r[1], r[2]); else p.quad(r[0], r[1], r[2], r[3]) }

function roofs(m: M, fine: boolean) {
  const E = EAVE + 0.27, o = 0.6, R = m.R
  for (const s of [-1, 1]) {
    const v = (x: number, y: number, z: number): V3 => [s * x, y, z], [x0, x1, y0, y1] = [XI - o, XO + o, YF - o, YB + o], c = 42.5, h = 8.1, T = 20
    face(R, v(x0, y0, E), v(x1, y0, E), v(c, y0 + h, T)); face(R, v(x0, y1, E), v(x1, y1, E), v(c, y1 - h, T))
    face(R, v(x1, y0, E), v(x1, y1, E), v(c, y1 - h, T), v(c, y0 + h, T)); face(R, v(x0, y0, E), v(x0, y1, E), v(c, y1 - h, T), v(c, y0 + h, T))
    // the lower blocks lean on the hall
    face(R, v(A1 + o, YR - 3, E), v(A1 + o, Y1 + 5, E), v(HX, Y1 + 5, 18.2), v(HX, YR - 3, 18.2))
    face(R, v(A2 + o, Y1 - o, E), v(A2 + o, Y2 + o, E), v(20, Y2 - 4.5, 18.7), v(20, Y1 + 5, 18.7)); face(R, v(A2 + o, Y1 - o, E), v(HX, Y1 - o, E), v(HX, Y1 + 5, 18.7), v(20, Y1 + 5, 18.7)); face(R, v(A2 + o, Y2 + o, E), v(HX, Y2 + o, E), v(HX, Y2 - 4.5, 18.7), v(20, Y2 - 4.5, 18.7)); face(R, v(20, Y1 + 5, 18.7), v(20, Y2 - 4.5, 18.7), v(HX, Y2 - 4.5, 18.7), v(HX, Y1 + 5, 18.7))
    // the monitor on the north and south side roofs
    { const X = 21.3, [a, b] = [21, 27], Q = s > 0 ? pl([X, a], [X, b]) : pl([-X, b], [-X, a]), up = (x: number) => 19.5 - ((x - HX) * 1.05) / (X + 0.35 - HX)
      quad(m.Y, Q, 0, b - a, 16.4, 18.4); face(R, v(X + 0.35, a, 18.45), v(X + 0.35, b, 18.45), v(HX, b, 19.5), v(HX, a, 19.5))
      for (const y of [a, b]) { const c: V3[] = [v(X, y, 16.4), v(X, y, up(X)), v(HX, y, 19.5), v(HX, y, 16.4)]; m.Y.quad(...(((s > 0) === (y === a) ? c : [...c].reverse()) as [V3, V3, V3, V3])) }
      block(m.W, Q, -0.06, b - a + 0.06, 18.2, 18.45, -0.1, 0.35) }
    if (fine) { // a dormer and vents
      const d = 23, y = -9.6; box(m.W, s * d - 0.75, s * d + 0.75, y, y + 3, 17.3, 18.6, 'z-z+y+'); box(m.GL, s * d - 0.4, s * d + 0.4, y - 0.06, y, 17.75, 18.45, 'y+z-'); for (const k of [-1, 1]) face(R, [s * d, y, 19.15], [s * d, y + 4.3, 19.15], [s * d + k * 0.75, y + 3.4, 18.6], [s * d + k * 0.75, y, 18.6]); m.W.tri([s * d - 0.75, y, 18.6], [s * d + 0.75, y, 18.6], [s * d, y, 19.15])
      for (const [x, yy, z] of [[19, -4.5, 21.2], [45, -9, 20.3], [46, 6, 20.3]]) { box(m.R, s * x - 0.35, s * x + 0.35, yy - 0.35, yy + 0.35, 17.5, z, 'z-'); box(m.R, s * x - 0.5, s * x + 0.5, yy - 0.5, yy + 0.5, z + 0.25, z + 0.35); box(m.I, s * x - 0.2, s * x + 0.2, yy - 0.2, yy + 0.2, z, z + 0.25, 'z-z+') }
    }
  }
  // the long roof over the main block
  const y0 = YM - o, y1 = YR + o, r = -1.3, T = 21.2, e = 34, k = 45.5
  face(R, [-k, y0, E], [k, y0, E], [e, r, T], [-e, r, T]); face(R, [-k, y1, E], [k, y1, E], [e, r, T], [-e, r, T]); for (const s of [-1, 1]) face(R, [s * k, y0, E], [s * k, y1, E], [s * e, r, T])
}

/** A gable end: wall over the eaves with a raking cornice. */
function gable(m: M, y: number, dir: number, half: number, z0: number, apex: number, th: number, out: number, wallTop: number) {
  const Q = dir < 0 ? pl([-half, y], [half, y]) : pl([half, y], [-half, y]), L = 2 * half, c = half
  m.Y.tri(on(Q, 0, z0), on(Q, L, z0), on(Q, c, wallTop))
  const s = (apex - z0) / (half + out), a = [-out, z0] as P2
  plate(m.W, Q, [a, [-out + th / s, z0], [c, apex - th], [c, apex]], -0.05, out); plate(m.W, Q, [[c, apex], [c, apex - th], [L + out - th / s, z0], [L + out, z0]], -0.05, out)
  for (const q of [[a, [-out + th / s, z0], [c, apex - th], [c, apex]], [[c, apex], [c, apex - th], [L + out - th / s, z0], [L + out, z0]]] as P2[][]) m.W.cap(q.reverse().map(([u, z]) => on(Q, u, z, -0.05)), true)
}

function hall(m: M, fine: boolean) {
  const R = m.R
  // the hall: a gable to the front, ridge at 25
  const f = 1, b = 34, he = 19.7
  for (const s of [-1, 1]) { const Q = s > 0 ? pl([HX, f], [HX, b]) : pl([-HX, b], [-HX, f]); quad(m.Y, Q, 0, b - f, 15.5, he); block(m.W, Q, s > 0 ? 0 : -0.1, s > 0 ? b - f + 0.1 : b - f, he - 0.05, he + 0.22, 0, 0.45); face(R, [s * (HX + 0.46), f + 0.5, he + 0.22], [s * (HX + 0.46), b, he + 0.22], [0, b, 25], [0, f + 0.5, 25]) }
  quad(m.Y, pl([-HX, f], [HX, f]), 0, 2 * HX, 15.5, 20.2)
  gable(m, f, -1, HX, 20.2, 25.9, 0.75, 0.5, 25.5)
  { const Q = pl([HX, f + 0.6], [-HX, f + 0.6]); plate(m.Y, Q, [[-0.4, 19.6], [2 * HX + 0.4, 19.6], [2 * HX + 0.4, 20.25], [HX, 25.84], [-0.4, 20.25]], -0.55, 0) }
  if (fine) block(m.W, pl([-HX, f], [HX, f]), -0.5, 2 * HX + 0.5, 20.0, 20.25, 0, 0.5)
  // the stage house behind it, with the great rear gable
  const e = 20.1, T = 27.2
  for (const s of [-1, 1]) {
    const Q = s > 0 ? pl([HX, b], [HX, YS]) : pl([-HX, YS], [-HX, b]), L = YS - b
    quad(m.Y, Q, 0, L, -LIFT, e); if (fine) block(m.W, Q, 0, L, 17.35, 17.6, 0, 0.12); block(m.W, Q, s > 0 ? -0.06 : 0, s > 0 ? L : L + 0.06, e, e + 0.45, -0.1, 0.6)
    face(R, [s * (HX + 0.7), b - 0.3, e + 0.4], [s * (HX + 0.7), YS - 0.3, e + 0.4], [0, YS - 0.3, T], [0, b - 0.3, T])
  }
  { const Q = pl([-HX, b], [HX, b]); plate(m.Y, Q, [[0, 19], [2 * HX, 19], [2 * HX, e + 0.5], [HX, T - 0.1], [0, e + 0.5]], -0.2, 0); for (const k of [-1, 1]) plate(m.I, Q, k < 0 ? [[-0.7, e + 0.1], [HX, T - 0.3], [HX, T + 0.1], [-0.7, e + 0.45]] : [[HX, T - 0.3], [2 * HX + 0.7, e + 0.1], [2 * HX + 0.7, e + 0.45], [HX, T + 0.1]], -0.1, 0.32) }
  const Q = pl([HX, YS], [-HX, YS]), L = 2 * HX, U = (x: number) => HX - x
  const cs = [-14.05, -9.55, -4.72, 0, 4.72, 9.55, 14.05]
  if (fine) {
    wall(m.Y, Q, 0, L, -LIFT, 12.2, [...cs].reverse().map((x) => ({ u: U(x), w: Math.abs(x) > 12 ? 1.9 : 2.5, sill: 5.4, top: 11.0, head: 'round' as const, fill: m.Y, depth: 0.22, frame: { w: 0.26, out: 0.1, part: m.W } })), true, 8)
    wall(m.Y, Q, 0, L, 12.2, 18.7, [14.05, -14.05].map((x) => ({ u: U(x), w: 1.0, sill: 12.4, top: 13.85, head: 'flat' as const, fill: m.GL, depth: 0.28 })), true)
    for (const x of [14.05, -14.05]) block(m.GL, Q, U(x) - 0.5, U(x) + 0.5, 7.6, 9.9, -0.22, -0.14)
  } else { quad(m.Y, Q, 0, L, -LIFT, 18.7); for (const x of [14.05, -14.05]) quad(m.GL, Q, U(x) - 0.5, U(x) + 0.5, 12.4, 13.85, 0.07) }
  for (const x of [12, 7.1, 2.35, -2.35, -7.1, -12]) { const u = U(x), h = 0.48; block(m.W, Q, u - h, u + h, -LIFT, 14.4, 0, 0.34); capital(m.W, Q, u, 14.4, 16.0, h, 0.34, fine) }
  for (const s of [-1, 1]) { const a = s > 0 ? HX - 1.75 : -HX - 0.3, c = s > 0 ? HX + 0.3 : -HX + 1.75; box(m.W, a, c, YS - 1.5, YS + 0.45, -LIFT, 14.4, 'z-z+y-'); box(m.W, a - 0.25, c + 0.25, YS - 1.7, YS + 0.7, 15.75, 16.0); m.W.loft([[[a, YS - 1.5, 14.4], [c, YS - 1.5, 14.4], [c, YS + 0.45, 14.4], [a, YS + 0.45, 14.4]], [[a - 0.2, YS - 1.7, 15.75], [c + 0.2, YS - 1.7, 15.75], [c + 0.2, YS + 0.65, 15.75], [a - 0.2, YS + 0.65, 15.75]]]); if (fine) for (const [P, l] of [[Q, 2.05], [s > 0 ? pl([HX + 0.3, 0], [HX + 0.3, 1]) : pl([-HX - 0.3, 1], [-HX - 0.3, 0]), 0]] as [Plane, number][]) { if (l) leaves(m.W, P, U((a + c) / 2), 14.4, 15.75, 1.0, 0.45, 4) } }
  // entablature and pediment
  block(m.Y, Q, 0, L, 16.0, 17.4, 0, 0.3); block(m.W, Q, -0.05, L + 0.05, 17.35, 17.6, 0, 0.42); block(m.Y, Q, 0, L, 17.6, 18.7, 0, 0.3)
  for (const [z0, z1, d] of fine ? [[18.6, 19.0, 0.5], [19.0, 19.35, 0.8], [19.35, 19.8, 1.15]] : [[18.6, 19.8, 1.1]]) box(m.W, -HX - d + 0.3, HX + d - 0.3, YS - 0.6, YS + d, z0, z1)
  if (fine) modillions(m.W, [HX + 0.7, YS + 0.5], [-HX - 0.7, YS + 0.5], 1.1, 19.12, 19.35, 0, 0.5, 0.14)
  m.Y.tri([HX, YS + 0.05, 19.8], [-HX, YS + 0.05, 19.8], [0, YS + 0.05, 26.4])
  const H = HX + 0.85, z = 19.8, zc = 20.45, A = 27.35, t = 1.1, sl = (A - zc) / H, xk = (A - t - z) / sl
  for (const k of [-1, 1]) { const q: P2[] = [[HX - k * H, zc], [HX - k * H, z], [HX - k * xk, z], [HX, A - t], [HX, A]]; plate(m.W, Q, q, -0.3, 1.1); if (fine) for (let i = 1; i < 11; i++) { const x = (H - 3.2) * (1 - i / 11) + 0.4, zz = A - t - x * sl; plate(m.W, Q, [[HX - k * (x + 0.16), zz - 0.16 * sl - 0.24], [HX - k * (x - 0.16), zz + 0.16 * sl - 0.24], [HX - k * (x - 0.16), zz + 0.16 * sl + 0.02], [HX - k * (x + 0.16), zz - 0.16 * sl + 0.02]], 0.02, 0.8) } }
  for (const s of [-1, 1]) { face(R, [s * H, YS - 0.3, zc + 0.06], [s * H, YS + 1.1, zc + 0.06], [0, YS + 1.1, A + 0.06], [0, YS - 0.3, A + 0.06]); const q: V3[] = [[s * H, YS - 0.3, zc + 0.06], [0, YS - 0.3, A + 0.06], [0, YS - 0.3, A - t], [s * xk, YS - 0.3, z]], qc: V3[] = [[s * H, YS - 0.3, zc + 0.06], [s * xk, YS - 0.3, z], [s * H, YS - 0.3, z]]; if (s > 0) R.tri(qc[0], qc[1], qc[2]); else R.tri(qc[0], qc[2], qc[1]); const fr: V3[] = [[s * H, YS + 1.1, zc], [0, YS + 1.1, A], [0, YS + 1.1, A + 0.06], [s * H, YS + 1.1, zc + 0.06]], sd: V3[] = [[s * H, YS - 0.3, zc], [s * H, YS + 1.1, zc], [s * H, YS + 1.1, zc + 0.06], [s * H, YS - 0.3, zc + 0.06]]; for (const c of [q, fr, sd]) R.quad(...((s > 0 ? c : [...c].reverse()) as [V3, V3, V3, V3])) }
  // the ventilator on the ridge
  { const [a, c, w] = [34.6, 42.4, 2.7]; box(m.R, -w, w, a, c, 25.5, 28.0, 'z-z+'); if (fine) for (const s of [-1, 1]) { const V = s > 0 ? pl([w, a], [w, c]) : pl([-w, c], [-w, a]); block(m.I, V, 0.3, c - a - 0.3, 26.8, 27.85, 0, 0.08); for (let i = 1; i < 6; i++) block(m.R, V, (i * (c - a)) / 6 - 0.08, (i * (c - a)) / 6 + 0.08, 26.75, 27.9, 0, 0.15) } for (const s of [-1, 1]) { face(R, [s * (w + 0.4), a - 0.3, 27.95], [s * (w + 0.4), c + 0.3, 27.95], [0, c + 0.3, 28.9], [0, a - 0.3, 28.9]); const y = s > 0 ? c : a, d = [[-w * s, y, 28.0], [0, y, 28.85], [w * s, y, 28.0]] as V3[]; m.R.tri(d[0], d[1], d[2]); const g = s * (w + 0.4); const u: V3[] = [[g, a - 0.3, 27.89], [g, c + 0.3, 27.89], [0, c + 0.3, 28.84], [0, a - 0.3, 28.84]]; for (const yy of [a - 0.3, c + 0.3]) { const e: V3[] = [[g, yy, 27.89], [0, yy, 28.84], [0, yy, 28.9], [g, yy, 27.95]]; m.R.quad(...(((s < 0) === (yy < a) ? e : [...e].reverse()) as [V3, V3, V3, V3])) } { const e: V3[] = [[g, a - 0.3, 27.89], [g, c + 0.3, 27.89], [g, c + 0.3, 27.95], [g, a - 0.3, 27.95]]; m.R.quad(...((s > 0 ? e : [...e].reverse()) as [V3, V3, V3, V3])) } m.R.quad(...((s > 0 ? [...u].reverse() : u) as [V3, V3, V3, V3])) } }
}

/** Two rows of leaves on a flat capital. */
function leaves(p: Part, Q: Plane, u: number, z0: number, z1: number, h: number, d: number, n: number) {
  for (const [k, a, b, o] of [[n, z0 + 0.05, z0 + (z1 - z0) * 0.5, 0.16], [n - 1, z0 + (z1 - z0) * 0.4, z1 - 0.15, 0.3]] as [number, number, number, number][]) for (let i = 0; i < k; i++) { const c = u + ((i - (k - 1) / 2) * 2 * h) / n, w = (h / n) * 0.8; p.quad(on(Q, c - w, a, d), on(Q, c + w, a, d), on(Q, c + w * 0.7, b, d + o), on(Q, c - w * 0.7, b, d + o)); p.quad(on(Q, c - w * 0.7, b, d + o), on(Q, c + w * 0.7, b, d + o), on(Q, c + w * 0.7, b, d - 0.05), on(Q, c - w * 0.7, b, d - 0.05)); p.tri(on(Q, c - w, a, d), on(Q, c - w * 0.7, b, d + o), on(Q, c - w * 0.7, b, d)); p.tri(on(Q, c + w, a, d), on(Q, c + w * 0.7, b, d), on(Q, c + w * 0.7, b, d + o)) }
}
/** The capital of a flat pilaster. */
function capital(p: Part, Q: Plane, u: number, z0: number, z1: number, h: number, d: number, fine: boolean) {
  block(p, Q, u - h, u + h, z0, z1 - 0.22, 0, d); block(p, Q, u - h - 0.22, u + h + 0.22, z1 - 0.24, z1, 0, d + 0.24)
  if (fine) leaves(p, Q, u, z0, z1 - 0.2, h * 1.05, d, 3)
}
/** A round column with a Corinthian capital, standing at c, its capital turned to `deg`. */
function column(m: M, c: P2, deg: number, r: number, z0: number, z1: number, fine: boolean, big: boolean) {
  const p = m.W, n = fine ? (big ? 14 : 7) : big ? 8 : 5, h = big ? 1.65 : 1.05, t = z1 - h, q = r * 0.88
  lathe(p, c, fine ? [[r * 1.36, z0], [r * 1.36, z0 + r * 0.36], [r * 1.12, z0 + r * 0.6], [r, z0 + r * 0.95], ...(big ? [[r * 0.99, z0 + (t - z0) * 0.4] as P2] : []), [q, t - 0.12], [q * 1.12, t - 0.04], [q * 0.9, t + 0.02]] : [[r * 1.25, z0], [r, z0 + r * 0.8], [q, t]], n, true)
  lathe(p, c, [[q * (fine ? 0.98 : 1), t], [q * 1.02, t + h * 0.5], [q * 1.45, z1 - h * 0.13]], fine ? 8 : n, true)
  const a = (deg * Math.PI) / 180, R = (x: number, y: number): P2 => [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)], w = q * 1.5, ring = (e: number, z: number): V3[] => [[-e, -e], [e, -e], [e, e], [-e, e]].map(([x, y]) => [...R(x, y), z] as V3), za = z1 - h * 0.13
  p.loft([ring(w * 0.96, za), ring(w, z1)]); p.cap(ring(w * 0.96, za), false); p.cap(ring(w, z1), true)
  if (!fine) return
  for (const [k, zl, zh, r0, r1, off] of big ? [[8, t + 0.03, t + h * 0.4, q * 1.02, q * 1.3, 0], [8, t + h * 0.3, t + h * 0.68, q * 1.05, q * 1.45, 0.5]] : [[5, t + 0.03, t + h * 0.6, q * 1.02, q * 1.4, 0]]) for (let i = 0; i < k; i++) {
    const f = a + ((i + off) * 2 * Math.PI) / k, s = (0.72 * Math.PI) / k, P = (rr: number, g: number, z: number): V3 => [c[0] + rr * Math.cos(f + g), c[1] + rr * Math.sin(f + g), z]
    p.quad(P(r0, -s, zl), P(r0, s, zl), P(r1, s * 0.6, zh), P(r1, -s * 0.6, zh)); { p.quad(P(r1, -s * 0.6, zh), P(r1, s * 0.6, zh), P(r0 * 0.95, s * 0.7, zh), P(r0 * 0.95, -s * 0.7, zh)); p.tri(P(r0, -s, zl), P(r1, -s * 0.6, zh), P(r0 * 0.95, -s * 0.7, zh)); p.tri(P(r0, s, zl), P(r0 * 0.95, s * 0.7, zh), P(r1, s * 0.6, zh)) }
  }
  if (!big) return
  // volutes under the corners of the abacus
  for (let i = 0; i < 4; i++) { const f = a + Math.PI / 4 + (i * Math.PI) / 2, d: P2 = [Math.cos(f), Math.sin(f)], e: P2 = [-d[1], d[0]], g = 0.13 * q, P = (rr: number, s: number, z: number): V3 => [c[0] + d[0] * rr + e[0] * s * g, c[1] + d[1] * rr + e[1] * s * g, z], z2 = za - 0.02, z3 = za - h * 0.2, o1 = w * 1.36, o0 = q * 1.2; p.quad(P(o1, -1, z3), P(o1, 1, z3), P(o1, 1, z2), P(o1, -1, z2)); p.quad(P(o0, -1, z3 - h * 0.05), P(o0, 1, z3 - h * 0.05), P(o1, 1, z3), P(o1, -1, z3)); p.quad(P(o0, -1, z3 - h * 0.05), P(o1, -1, z3), P(o1, -1, z2), P(o0, -1, z2)); p.quad(P(o1, 1, z3), P(o0, 1, z3 - h * 0.05), P(o0, 1, z2), P(o1, 1, z2)) }
}

function colonnade(m: M, fine: boolean) {
  const F = 0.6, Z = 14.4, n = fine ? 30 : 12, back = -8.2
  const half = (r: number, y: number, k = n): P2[] => [[-r, y], ...Array.from({ length: k + 1 }, (_, i) => cir(r, -90 + (180 * i) / k)), [r, y]]
  // steps
  const st = fine ? [[14.9, 0.15], [14.55, 0.3], [14.2, 0.45], [13.85, F]] : [[14.6, 0.3], [13.95, F]]
  const ye = CY + 0.85
  st.forEach(([r, z], i) => { const l = half(r, ye, fine ? 24 : 12), z0 = i ? st[i - 1][1] : -LIFT, r1 = i < st.length - 1 ? st[i + 1][0] : 0; sweep(m.G, l, [[0, z0], [0, z], [i < st.length - 1 ? r1 - r : -5.6, z]]); m.G.quad([r, ye, z0], [-r, ye, z0], [-r, ye, z], [r, ye, z]) })
  // the ground-floor drum with five doors, and the wall over it with five windows
  const ring = (r: number, c: number, half: number) => { const a = [-90]; for (const k of [-2, -1, 0, 1, 2]) { a.push(k * c - half, k * c + half); if (k < 2) a.push((k + 0.5) * c) } a.push(90); return a.sort((x, y) => x - y).map((d) => cir(r, d)) }
  const drum = ring(RG, 35, 9), up = ring(RU, 36, 9), door = (i: number) => i % 3 === 1
  for (let i = 0; i + 1 < drum.length; i++) {
    const Q = pl(drum[i], drum[i + 1]), L = Math.hypot(drum[i][0] - drum[i + 1][0], drum[i][1] - drum[i + 1][1]), u = L / 2
    wall(m.Y, Q, 0, L, F - 0.2, 6.4, door(i) ? [{ u, w: 2.5, sill: F - 0.1, top: 5.95, head: 'round', fill: m.GL, depth: 0.4 }] : [], fine, 10)
    if (door(i)) {
      if (!fine) { quad(m.D, Q, u - 1.25, u + 1.25, F, 4.6, 0.14); continue }
      arch(m.W, Q, u, 4.7, 1.25, 1.4, 0.1, 10); block(m.W, Q, u - 0.18, u + 0.18, 5.95, 6.4, 0, 0.16)
      // oak leaves over dark glass, a barred fan
      const d = -0.4, e = d + 0.1; for (let k = 0; k <= 4; k++) { const c = u - 1.25 + 0.625 * k, w = k === 2 ? 0.1 : 0.13; slat(m.D, Q, Math.max(u - 1.25, c - w), Math.min(u + 1.25, c + w), F, 4.5, d, e) }
      for (const [a, b] of [[F, 1.2], [2.2, 2.45], [3.2, 3.4], [4.25, 4.65]]) ledge(m.D, Q, u - 1.25, u + 1.25, a, b, d, e + 0.06)
      arch(m.D, Q, u, 4.6, 0.62, 0.78, e, 8, d); for (let k = 1; k < 6; k++) { const a = (Math.PI * k) / 6, c = Math.cos(a), t = Math.sin(a), w = 0.05, P = (rr: number, o: number, dd: number) => on(Q, u + rr * c - o * t, 4.6 + rr * t + o * c, dd); m.D.quad(P(0.75, -w, e), P(1.25, -w, e), P(1.25, w, e), P(0.75, w, e)); m.D.quad(P(0.75, -w, d), P(1.25, -w, d), P(1.25, -w, e), P(0.75, -w, e)); m.D.quad(P(0.75, w, e), P(1.25, w, e), P(1.25, w, d), P(0.75, w, d)) }
    } else if (fine) { block(m.W, Q, 0, L, 4.52, 4.7, 0, 0.1); block(m.W, Q, 0, L, 2.2, 2.42, 0, 0.1) }
  }
  sweep(m.W, drum, [[0, 6.38], [0.16, 6.42], [0.16, 6.78], [RU - RG - 0.3, 6.85]])
  for (let i = 0; i + 1 < up.length; i++) {
    const Q = pl(up[i], up[i + 1]), L = Math.hypot(up[i][0] - up[i + 1][0], up[i][1] - up[i + 1][1]), u = L / 2
    wall(m.Y, Q, 0, L, 6.8, 14.55, door(i) ? [{ u, w: 2.0, sill: 7.2, top: 11.3, head: 'round', fill: m.GL, depth: 0.3, frame: fine ? { w: 0.16, out: 0.07, part: m.Y } : undefined, bars: fine ? { v: 3, h: 3, part: m.I } : undefined }] : [], fine, 8)
    if (fine) ledge(m.W, Q, 0, L, 12.2, 12.35, 0, 0.09)
  }
  // the straight walls beside it, the corner piers and the sides
  for (const s of [-1, 1]) {
    const y = CY, Q = s > 0 ? pl([RU - 0.4, y], [RE - 0.2, y]) : pl([-RE + 0.2, y], [-RU + 0.4, y]), L = RE - RU + 0.2; quad(m.Y, Q, 0, L, F, 14.55)
    if (fine) { const a = s > 0 ? RG - RU + 0.4 : 0, b = s > 0 ? L : L - (RG - RU + 0.4); block(m.W, Q, a, b, 6.42, 6.75, 0, 0.1); block(m.W, Q, a, b, 2.2, 2.42, 0, 0.1) }
    const V = s > 0 ? pl([RE - 0.2, y], [RE - 0.2, YM + 0.2]) : pl([-RE + 0.2, YM + 0.2], [-RE + 0.2, y]), l = YM + 0.2 - y; quad(m.G, V, 0, l, -LIFT, PL); quad(m.Y, V, 0, l, PL, 14.6)
    const e = s > 0 ? l - 0.75 : 0.75; block(m.W, V, e - 0.6, e + 0.6, F, 12.75, 0, 0.2); capital(m.W, V, e, 12.75, Z, 0.6, 0.2, fine)
    const c = 12.25, w = 0.78, [x0, x1, y0, y1] = [s * c - w, s * c + w, CY - 0.75, CY + 0.8]; box(m.W, x0, x1, y0, y1, F, 12.75, 'z-z+'); if (fine) box(m.W, x0 - 0.15, x1 + 0.15, y0 - 0.15, y1 + 0.15, F + 0.5, F + 0.95); box(m.G, x0 - 0.22, x1 + 0.22, y0 - 0.22, y1 + 0.22, F, F + 0.5, 'z-')
    m.W.loft([[[x0, y0, 12.75], [x1, y0, 12.75], [x1, y1, 12.75], [x0, y1, 12.75]], [[x0 - 0.2, y0 - 0.2, 14.18], [x1 + 0.2, y0 - 0.2, 14.18], [x1 + 0.2, y1 + 0.2, 14.18], [x0 - 0.2, y1 + 0.2, 14.18]]]); box(m.W, x0 - 0.28, x1 + 0.28, y0 - 0.28, y1 + 0.28, 14.18, Z + 0.02)
    if (fine) { leaves(m.W, pl([x0, y0], [x1, y0]), w, 12.8, 14.15, w * 1.05, 0.05, 4); leaves(m.W, s > 0 ? pl([x1, y0], [x1, y1]) : pl([x0, y1], [x0, y0]), w, 12.8, 14.15, w * 1.05, 0.05, 4) }
  }
  // eight great columns, ten small ones upstairs
  for (let i = 0; i < 8; i++) { const d = -70 + 20 * i, c = cir(RC, d), a = (d * Math.PI) / 180, b = 0.98, t = (x: number, y: number, z: number): V3 => [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a), z], q = (z: number) => [t(-b, -b, z), t(b, -b, z), t(b, b, z), t(-b, b, z)]; m.G.loft([q(F), q(F + 0.5)]); m.G.cap(q(F + 0.5), true); column(m, c, d, 0.7, F + 0.5, Z, fine, true) }
  for (const d of [-83, -61, -47, -25, -11, 11, 25, 47, 61, 83]) column(m, cir(8.3, d), d, 0.42, 6.84, 14.5, fine, false)
  if (fine) {
    for (const k of [-2, -1, 0, 1, 2]) fence(m.I, [-8, 0, 8].map((d) => [...cir(8.65, 36 * k + d), 6.84] as V3), 0.92, 0.6)
    for (const d of [-52.5, -17.5, 17.5, 52.5]) { const c = cir(RG, d), a = cir(RG + 0.7, d); { const t = (d * Math.PI) / 180, Q = plane([c[0], c[1], 0], [c[0] + Math.cos(t), c[1] + Math.sin(t), 0]); block(m.I, Q, -0.05, 0.05, 5.17, 5.29, -0.3, 0.8); block(m.I, Q, -0.12, 0.12, 4.95, 5.55, -0.3, 0.05) } lathe(m.I, a, [[0.02, 5.25], [0.14, 5.4]], 6); lathe(m.GL, a, [[0.14, 5.4], [0.24, 5.85]], 6); lathe(m.I, a, [[0.28, 5.85], [0.12, 6.05], [0, 6.2]], 6) }
  }
  // ceiling and entablature
  m.W.cap([...half(RE - 1.1, CY + 0.3).slice(1, -1), ].map((c) => [...c, 14.5] as V3), false)
  const line = half(RE, back)
  sweep(m.W, line, fine ? [[-1.2, 14.52], [-1.2, Z], [0, Z], [0, Z + 0.35], [0.07, Z + 0.37], [0.07, Z + 0.8], [0.22, Z + 1.02], [0.22, Z + 1.12], [0, Z + 1.2]] : [[-1.2, 14.52], [-1.2, Z], [0.05, Z], [0.15, Z + 1.1], [0, Z + 1.18]])
  sweep(m.Y, line, [[0, Z + 1.1], [0, 16.5]])
  sweep(m.W, line, fine ? [[0, 16.4], [0.14, 16.45], [0.14, 16.62], [0.2, 16.64], [0.2, 16.98], [0.36, 17.08], [0.92, 17.4], [0.92, 17.7], [1.1, 17.95], [1.1, 18.08]] : [[0, 16.4], [0.2, 16.6], [1.0, 17.4], [1.1, 18.08]])
  sweep(m.R, line, [[1.1, 18.08], [1.16, 18.1], [1.16, 18.18]])
  if (fine) for (let i = 0; i < 36; i++) { const d = -90 + (180 * (i + 0.5)) / 36, c = cir(RE, d), t = cir(RE + 1, d), Q = plane([c[0], c[1], 0], [c[0] - (t[1] - c[1]), c[1] + (t[0] - c[0]), 0]); modil(m.W, Q, -0.13, 0.13, 17.1, 17.42, 0.3, 0.84); for (const u of [-0.32, 0.12]) modil(m.W, Q, u, u + 0.22, 16.68, 16.98, 0.14, 0.3) }
  // the roof: half a cone running back into the long roof
  const r = RE + 1.16, z = 18.18, A: V3 = [0, CY, 22.2], arcs = half(r, back).slice(1, -1)
  for (let i = 0; i + 1 < arcs.length; i++) m.R.tri([...arcs[i], z], [...arcs[i + 1], z], A)
  for (const s of [-1, 1]) face(m.R, [s * r, CY, z], [s * r, back, z], [0, -1.2, 21.3], A)
  lathe(m.I, [0, CY], fine ? [[0.3, 21.9], [0.1, 22.7], [0.07, 29.2], [0, 29.35]] : [[0.12, 21.9], [0.08, 29.2]], fine ? 6 : 3, true)
  if (fine) { const Q = pl([0, CY], [1, CY]); for (const [p, a, b] of [[m.FY, 27.6, 28.3], [m.FB, 28.3, 29.0]] as [Part, number, number][]) { block(p, Q, 0.05, 2.1, a, b, -0.03, 0.03); p.quad(on(Q, 2.1, a, -0.03), on(Q, 0.05, a, -0.03), on(Q, 0.05, b, -0.03), on(Q, 2.1, b, -0.03)) } }
  if (fine) fence(m.I, half(RE, back + 1.2, 24).map((c) => [...c, 18.42] as V3), 0.85, 2.2, false)
}

// ------------------------------------------------------------------ the granite terrace in front
// z under the forecourt: the landings of the side stairs, the floor before the arches (top of the bastion), the
// landings half way down the curved stairs, the foot of the bastion, the foot of the front steps
const T0 = -2.3, T1 = -5.05, TM = -7.7, T2 = -9.45, T3 = -10.9
// the axis of the terrace lies a little right of the colonnade's; u is measured from it, the same on both sides
const C = 0.75, UW = 16.2, UF = 20.2, UE = 22.8 // half widths: upper wall, side stairs, front walls
const YT = -38, TF = -44, TL = -47.3, BY = -48.5, YP = -60.4, YS2 = -65 // heads of the side stairs, upper wall, front walls, centre of the bastion, head and foot of the front steps
const RI = 8, RO = 12, AE = 15.5, A2M = 40, A1M = 50 // bastion, outer edge of the curved stairs, and where these end and rest (degrees off the axis)

/** A vertical face from a to b, seen from the right of that way. */
const side = (p: Part, a: P2, b: P2, z0: number, z1: number) => p.quad([...a, z0], [...b, z0], [...b, z1], [...a, z1])
/** A level rectangle, seen from above. */
const deck = (p: Part, x0: number, x1: number, y0: number, y1: number, z: number) => p.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z])
/** Steps down from z1 to z0 between the lines A and B; `s` is 1 with A on the right of the way down. `open` closes A's side to the ground. */
function flight(p: Part, s: number, A: (t: number) => P2, B: (t: number) => P2, z1: number, z0: number, n: number, open = false) {
  const h = (z1 - z0) / n, q = (a: V3, b: V3, c: V3, d: V3) => (s > 0 ? p.quad(a, b, c, d) : p.quad(d, c, b, a))
  for (let i = 0; i < n; i++) {
    const a = A(i / n), b = A((i + 1) / n), c = B((i + 1) / n), d = B(i / n), z = z1 - (i + 1) * h
    q([...a, z], [...b, z], [...c, z], [...d, z]); q([...a, z], [...d, z], [...d, z + h], [...a, z + h])
    if (open) q([...a, -LIFT], [...b, -LIFT], [...b, z], [...a, z])
  }
}
/** A solid stone parapet along a line [x, y, z]: from `deep` under it to h over it, closed below where it is not sunk into anything. */
function parapet(p: Part, line: V3[], h: number, deep: number, under = false) {
  const w = 0.45
  const dir = (i: number): P2 => { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }, e = line.length - 1
  const off = line.map((_, i): P2 => { const a = dir(Math.max(0, i - 1)), b = dir(Math.min(e - 1, i)), k = w / 2 / (1 + a[0] * b[0] + a[1] * b[1]); return [(a[1] + b[1]) * k, -(a[0] + b[0]) * k] })
  const at = (i: number, s: number, z: number): V3 => [line[i][0] + s * off[i][0], line[i][1] + s * off[i][1], line[i][2] + z], D = -deep
  for (let i = 0; i < e; i++) { p.quad(at(i, 1, D), at(i + 1, 1, D), at(i + 1, 1, h), at(i, 1, h)); p.quad(at(i + 1, -1, D), at(i, -1, D), at(i, -1, h), at(i + 1, -1, h)); p.quad(at(i, 1, h), at(i + 1, 1, h), at(i + 1, -1, h), at(i, -1, h)); if (under) p.quad(at(i, -1, D), at(i + 1, -1, D), at(i + 1, 1, D), at(i, 1, D)) }
  p.quad(at(0, -1, D), at(0, 1, D), at(0, 1, h), at(0, -1, h)); p.quad(at(e, 1, D), at(e, -1, D), at(e, -1, h), at(e, 1, h))
}
/** A street lamp with white globes. */
function lamp(m: M, x: number, y: number, z: number, h: number, globes: number) {
  lathe(m.I, [x, y], [[0.2, z - 0.4], [0.2, z + 0.5], [0.08, z + 0.9], [0.06, z + h]], 5, true)
  if (globes > 1) box(m.I, x - 0.5, x + 0.5, y - 0.04, y + 0.04, z + h - 0.1, z + h)
  for (let i = 0; i < globes; i++) lathe(m.W, [x + (i - (globes - 1) / 2) * 0.48, y], [[0.05, z + h], [0.23, z + h + 0.16], [0.23, z + h + 0.34], [0, z + h + 0.5]], 6, true)
}

/** Grass through a grid of points, smooth-shaded; rows run from the building to the drawn ground. */
function lawn(p: Part, grids: V3[][][]) {
  const key = (v: V3) => v.map((c) => c.toFixed(2)).join(), sum = new Map<string, V3>(), tris: V3[][] = []
  for (const g of grids) for (let i = 0; i + 1 < g.length; i++) for (let j = 0; j + 1 < g[i].length; j++) for (const t of [[g[i][j], g[i + 1][j], g[i + 1][j + 1]], [g[i][j], g[i + 1][j + 1], g[i][j + 1]]]) {
    const a = t[1].map((v, k) => v - t[0][k]), b = t[2].map((v, k) => v - t[0][k]); let n: V3 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
    if (Math.hypot(...n) < 1e-3) continue
    if (n[2] < 0) n = [-n[0], -n[1], -n[2]]
    tris.push(t); for (const v of t) { const o = sum.get(key(v)) ?? [0, 0, 0]; sum.set(key(v), [o[0] + n[0], o[1] + n[1], o[2] + n[2]]) }
  }
  const N = (v: V3): V3 => { const n = sum.get(key(v))!, l = Math.hypot(...n); return [n[0] / l, n[1] / l, n[2] / l] }
  for (const [a, b, c] of tris) p.tri(a, b, c, undefined, undefined, undefined, [N(a), N(b), N(c)])
}

/** Moves the back of a blind arch to the granite, its normals turned down: it lies in the shade of its reveal. */
function shade(p: Part, from: Part) {
  p.pos.push(...from.pos); p.uv.push(...from.uv)
  for (let i = 0; i < from.nrm.length; i += 3) p.nrm.push(from.nrm[i] * 0.5, -0.86, from.nrm[i + 2] * 0.5)
}

function terrace(m: M, fine: boolean) {
  const G = m.G, N = new Part(), X = (s: number, u: number) => C + s * u
  const ring = (s: number, r: number, deg: number): P2 => [X(s, r * Math.sin((deg * Math.PI) / 180)), BY - r * Math.cos((deg * Math.PI) / 180)]
  const run = (s: number, a: P2, b: P2, z0: number, z1: number) => (s > 0 ? side(G, a, b, z0, z1) : side(G, b, a, z0, z1)) // faces given for the right half
  // the forecourt, running on past the colonnade to the wings: paving in the middle, grass further out
  deck(G, X(-1, UF), X(1, UF), YT, -24, 0); deck(G, X(-1, UW), X(1, UW), TF, YT, 0)
  for (const [l, r] of [[X(-1, UF), -13], [13, X(1, UF)]] as P2[]) deck(G, l, r, -24, -12.5, 0)
  for (const [l, r] of [[-35, X(-1, UF)], [X(1, UF), 35]] as P2[]) deck(m.GR, l, r, -25.15, -12.5, -0.1)
  // the upper wall: three blind arches with keystones, a coping and a railing between stone posts
  const Q = pl([X(-1, UW), TF], [X(1, UW), TF]), U = (u: number) => UW + u, arches = [-10.05, 0, 10.05]
  wall(G, Q, 0, 2 * UW, T1 - 0.5, 0, arches.map((u) => ({ u: U(u), w: 4.2, sill: T1, top: -2.5, head: 'round' as const, fill: N, depth: 0.45, frame: fine ? { w: 0.7, out: 0.1, part: G } : undefined })), true, fine ? 6 : 3)
  if (fine) for (const u of arches) block(G, Q, U(u) - 0.35, U(u) + 0.35, -2.55, -1.6, 0, 0.22)
  block(G, Q, 0, 2 * UW, -0.35, 0, 0, 0.25)
  if (fine) {
    const y = TF + 0.05, posts = [2.5, 7.55, 12.6, UW - 0.2]
    for (const s of [-1, 1]) { for (const u of posts) box(G, X(s, u) - 0.28, X(s, u) + 0.28, y - 0.25, y + 0.3, 0, 1.16, 'z-'); box(G, X(s, UW - 0.2) - 0.28, X(s, UW - 0.2) + 0.28, YT - 0.1, YT + 0.45, 0, 1.16, 'z-'); fence(m.I, [[X(s, UW - 0.2), y, 0], [X(s, UW - 0.2), YT, 0]], 1.03, 1.5) }
    fence(m.I, [[X(-1, UW), y, 0], [X(1, UW), y, 0]], 1.03, 1.35)
  }
  // the floor before the arches and the bastion, a low blind niche at its foot
  deck(G, X(-1, RO), X(1, RO), BY, TF, T1)
  const n = fine ? 18 : 8, rim = Array.from({ length: n + 1 }, (_, i) => ring(1, RI, -90 + (180 * i) / n)), half = n / 2, da = 180 / n
  for (let i = 0; i < n; i++) {
    G.tri([C, BY, T1], [...rim[i], T1], [...rim[i + 1], T1])
  }
  for (const l of [rim.slice(0, half), rim.slice(half + 1)]) sweep(G, l, [[0, T2 - 0.3], [0, T1]])
  sweep(G, rim, fine ? [[0, T1 - 0.32], [0.2, T1 - 0.3], [0.2, T1], [-0.3, T1 + 0.01]] : [[0, T1 - 0.35], [0.2, T1 - 0.35], [0.2, T1], [0, T1]])
  const a0 = ring(1, RI, -da), a1 = ring(1, RI, da), W = Math.hypot(a1[0] - a0[0], a1[1] - a0[1])
  G.tri([...a0, T1], [...a1, T1], [...rim[half], T1]); wall(G, pl(a0, a1), 0, W, T2 - 0.3, T1, [{ u: W / 2, w: 2.45, sill: T2 + 0.3, top: -7.65, head: 'round', fill: N, depth: 0.45, frame: fine ? { w: 0.45, out: 0.08, part: G } : undefined }], true, fine ? 8 : 3)
  if (fine) {
    fence(m.I, rim.map((q) => [C + (q[0] - C) * 0.985, BY + (q[1] - BY) * 0.985, T1]), 1.05, 1.4)
    for (const d of [-62, -20, 20, 62]) { const [x, y] = ring(1, RI - 0.12, d); box(G, x - 0.24, x + 0.24, y - 0.24, y + 0.24, T1, T1 + 1.15, 'z-') }
  }
  // the landing at its foot, between the curved stairs and the front steps
  const k = fine ? 4 : 2, AL = AE + 5 // it runs on a little under the curved stairs
  for (let i = 0; i < k; i++) { const [a, b] = [-AL + (2 * AL * i) / k, -AL + (2 * AL * (i + 1)) / k], e = (d: number): V3 => [C + RO * Math.sin((d * Math.PI) / 180), YP, T2], f = (d: number): V3 => [...ring(1, RI - 0.3, d), T2]; G.quad(e(a), e(b), f(b), f(a)) }
  // the curved walls beside the front steps, [u, y, top]
  const flank: V3[] = [[3.45, -60.5, -8.9], [3.65, -62, -9.35], [4.35, -63.7, -9.9], [5.6, -65.1, -10.2]]
  const edge = (y: number) => { let i = 1; while (i < flank.length - 1 && y < flank[i][1]) i++; const [a, b] = [flank[i - 1], flank[i]], t = (y - a[1]) / (b[1] - a[1]); return Math.max(3.2, a[0] + (b[0] - a[0]) * t) }
  flight(G, 1, (t) => [X(-1, edge(YP + (YS2 - YP) * t)), YP + (YS2 - YP) * t], (t) => [X(1, edge(YP + (YS2 - YP) * t)), YP + (YS2 - YP) * t], T2, T3, fine ? 7 : 3)
  side(G, [X(-1, 5.6), YS2], [X(1, 5.6), YS2], -LIFT, T3)
  for (const s of [-1, 1]) {
    run(s, [X(s, UF), YT], [X(s, UF), -12.5], -0.5, 0) // the edge of the paving over the grass
    // side stairs: down beside the upper wall, a landing, and on along its foot to the arches
    flight(G, s, (t) => [X(s, UW - 0.1), YT + (TF + 0.5 - YT) * t], (t) => [X(s, UF), YT + (TF + 0.5 - YT) * t], 0, T0, fine ? 8 : 4)
    const d = (u0: number, u1: number, y0: number, y1: number, z: number) => deck(G, Math.min(X(s, u0), X(s, u1)), Math.max(X(s, u0), X(s, u1)), y0, y1, z)
    d(17, UF, TL, TF + 0.5, T0); d(UW - 0.1, 17, TF, TF + 0.5, T0); run(s, [X(s, UW), TF], [X(s, UW), YT], T0 - 0.5, 0)
    run(s, [X(s, UW - 0.1), TF], [X(s, 17), TF], T0 - 2, T0)
    flight(G, s, (t) => [X(s, 17 - 5 * t), TF], (t) => [X(s, 17 - 5 * t), TL], T0, T1, fine ? 10 : 4)
    parapet(G, [[X(s, UF - 0.2), YT, 0], [X(s, UF - 0.2), TF + 0.5, T0], [X(s, UF - 0.2), TL + 0.2, T0]], 0.85, 1.2)
    const h = (d: number) => (d > A1M ? T1 + ((TM - T1) * (90 - d)) / (90 - A1M) : d > A2M ? TM : TM + ((T2 - TM) * (A2M - d)) / (A2M - AE))
    // the front wall and the parapet of the curved stairs, in one line
    const curb: V3[] = [[X(s, UE), TL + 0.2, T0], [X(s, 17), TL + 0.2, T0], [X(s, RO - 0.2), TL + 0.2, T1 + 0.1], ...[90, ...(fine ? [80, 70, 60] : [70]), A1M, A2M, ...(fine ? [28] : []), AE + 1].map((d): V3 => [...ring(s, RO - 0.2, d), h(d)])]
    parapet(G, curb, 0.75, 1.9)
    for (const [d0, d1, z0, z1, n] of [[90, A1M, T1, TM, fine ? 10 : 4], [A2M, AE, TM, T2, fine ? 7 : 3]]) flight(G, s, (t) => ring(s, RI - 0.2, d0 + (d1 - d0) * t), (t) => ring(s, RO - 0.25, d0 + (d1 - d0) * t), z0, z1, n)
    { const q = [ring(s, RI - 0.2, A1M), ring(s, RI - 0.2, A2M), ring(s, RO - 0.25, A2M), ring(s, RO - 0.25, A1M)].map((v) => [...v, TM] as V3); if (s < 0) q.reverse(); G.quad(q[0], q[1], q[2], q[3]) }
    // the lamp piers, and the walls that sweep out to the street
    { const x = X(s, 3.5), y = YP; box(G, x - 0.5, x + 0.5, y - 0.45, y + 0.55, T2 - 1.4, -8.5, 'z-'); parapet(G, flank.map(([u, y, z]) => [X(s, u), y, z] as V3), 0, 1.3); if (fine) { const [u, yy, z] = flank[3]; box(G, X(s, u) - 0.35, X(s, u) + 0.35, yy - 0.35, yy + 0.35, -LIFT, z + 0.15, 'z-'); lamp(m, x, y, -8.5, 4.4, 3); const [lx, ly] = ring(s, RO + 0.6, 58); lamp(m, lx, ly, -7.4, 3.3, 1); lamp(m, X(s, UE + 0.5), TL + 0.2, -2.7, 3.3, 1); lamp(m, X(s, 15), TF + 1.5, 0, 4.4, 3) } }
  }
  shade(G, N)
  for (const s of [-1, 1]) lawns(m, s, X, ring, fine)
}

/**
 * The grass slopes, from the forecourt and round the wings' front corners down to the drawn ground. Rims: [x, y, height
 * of the drawn ground over the base]; a low stone wall runs along the street. The real slopes run further out on the left, to
 * the street; here they end sooner, so that the base stays as high as the street in front of the steps.
 */
const RIM: Record<string, V3[]> = {
  '-1': [[-4.9, -65.1, 0.3], [-12, -64, 0.3], [-22, -62.5, 0.7], [-32, -59.5, 1.5], [-42, -54.5, 2.8], [-50.5, -47, 4.5], [-56, -37, 6.5], [-58, -25, 8.2], [-58, -10, 9.45], [-57, 4, 10.05], [-50.5, 13.3, 11]],
  '1': [[6.4, -65.1, 1.2], [12, -62, 2.35], [22, -58, 4.35], [34, -52.5, 6.35], [46, -46, 7.7], [54, -39, 8.35], [57, -30, 9.05], [56, -20, 10.15], [50.5, -12, 11.5]],
}
function lawns(m: M, s: number, X: (s: number, u: number) => number, ring: (s: number, r: number, deg: number) => P2, fine: boolean) {
  const walled = s < 0 ? 4 : 5, edge = RIM[s].map(([x, y, z], i): V3 => [x, y, z - LIFT + (i < walled - 1 ? 0.7 : i < walled ? 0.4 : 0.05)]), mix = (a: V3, b: V3, t: number, f: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * f]
  // below the curved stairs: from under their parapet out to the rim
  const foot: V3[] = ([[17, -9.1], [28, -8.7], [40, -7.95], [55, -7.5], [72, -6.4], [90, -5.5]] as P2[]).map(([d, z]) => [...ring(s, RO - 0.3, d), z])
  foot.push([X(s, 13.5), TL + 0.2, -4.2], [X(s, 16.8), TL + 0.2, -2.9], [X(s, UF - 0.1), TL + 0.2, -2.75])
  const along = (t: number): V3 => { const k = Math.min(edge.length - 2, Math.floor(t)), f = t - k; return mix(edge[k], edge[k + 1], f, f) }
  const last = 2, low = foot.map((a, j) => { const b = along((last * j) / (foot.length - 1)); return [a, mix(a, b, 0.5, 0.55), b] })
  low[0][1] = [X(s, 3.9), -62.7, -9.9] // behind the wall beside the front steps
  // above and beside them: crest on the level of the forecourt, a hollow slope below it
  const up: [V3, V3, number][] = [], wx = s * 49.95
  up.push([[X(s, UF - 0.1), -25.15, -0.1], [X(s, UF - 0.1), YT + 1, -0.1], last])
  for (const [x, y, t] of [[30, -36.5, 2.9], [39, -35.5, 3.8]]) up.push([[s * x, -25.15, -0.1], [s * x, y, -0.1], t])
  up.push([[s * 46.5, -25.15, -0.1], [s * 47, -33.5, -0.1], 4.6], [[wx, -25.15, -0.1], [s * 52, -30, -0.1], s < 0 ? 5.8 : 5.4])
  if (s < 0) up.push([[wx, -24, -0.1], [-53, -23.5, -0.1], 7.05], [[wx, -10, -0.1], [-53, -10, -0.1], 8], [[wx, 4, -0.1], [-52.5, 4, -0.1], 9], [[wx, 13.2, -0.5], [-50.2, 13.25, -0.55], 10])
  else up.push([[wx, -22, -0.1], [52.5, -21, -0.1], 7], [[wx, -12.1, -0.06], [50.2, -12.05, -0.06], 8])
  const high = up.map(([a, c, t], j) => { const b = along(t); return [a, c, j ? mix(c, b, 0.42, 0.3) : low[low.length - 1][0], j ? mix(c, b, 0.73, 0.68) : low[low.length - 1][1], b] })
  lawn(m.GR, [low, high])
  { const q = high[high.length - 1]; for (let i = 0; i + 1 < q.length; i++) { const a = q[i], b = q[i + 1], c: V3[] = [[b[0], b[1], -LIFT], [a[0], a[1], -LIFT], a, b]; if (s < 0) c.reverse(); m.GR.quad(c[0], c[1], c[2], c[3]) } }
  // the rim, closed down to the base; a stone wall along the street
  const ts = [...low.map((_, j) => (last * j) / (foot.length - 1)), ...up.slice(1).map((u) => u[2])]
  for (let i = 0; i + 1 < ts.length; i++) { const a = along(ts[i]), b = along(ts[i + 1]), p = ts[i + 1] <= walled ? m.G : m.GR, q: V3[] = [[a[0], a[1], -LIFT], [b[0], b[1], -LIFT], b, a]; if (s < 0) q.reverse(); p.quad(q[0], q[1], q[2], q[3]) }
  if (fine) parapet(m.G, edge.slice(0, walled), 0.12, 0.95, true)
}

export function model(fine: boolean) {
  const n = () => new Part(), Y = n(), W = n(), R = n(), G = n(), I = n(), GL = n(), one = (p: Part) => (fine ? n() : p)
  const GR = n(), m: M = { Y, W, R, I: one(R), G, GL, GR, D: one(GL), L: one(GL), FY: one(Y), FB: one(GL) }
  body(m, fine); roofs(m, fine); hall(m, fine); colonnade(m, fine); terrace(m, fine)
  raise([...new Set(Object.values(m))], LIFT)
  const glow = (p: V3, q: V3) => {
    const x = p[0], y = p[1] - CY, r = Math.hypot(x, y), z = p[2] - LIFT
    if (p[1] < -32) return 1 // the globes of the lamps
    if (y < 0.6 && r < 12.0 && z < 14.6) return r > 11.4 ? 0.5 : 0.85 // inside the colonnade
    if (y < 0.6 && r < 13.4 && z < 14.4) return 0.5
    if (z > 20.2 || q[1] > 0.5) return 0.05
    return (q[1] < -0.5 ? 0.34 : y < 0.6 && r < 14.2 ? 0.34 : 0.2) * (z > 14 ? 0.8 : 1)
  }
  const list: { part: Part; material: MaterialSpec }[] = [{ part: Y, material: { ...YELLOW, floodlight: glow } }, { part: W, material: { ...WHITE, floodlight: glow } }, { part: R, material: ROOF }, { part: G, material: GRANITE }, { part: GL, material: GLASS }, { part: GR, material: finish('grass', 0x8fae6b, 0.95) }]
  if (fine) list.push({ part: m.I, material: { ...IRON, doubleSided: true } }, { part: m.D, material: WOOD }, { part: m.L, material: LIT }, { part: m.FY, material: finish('flag-yellow', 0xf3cf45) }, { part: m.FB, material: finish('flag-blue', 0x3f74b8) })
  return list
}

if (import.meta.main) for (const fine of process.argv[2] ? [process.argv[2] === 'detail'] : [false, true]) save('kyiv-october-palace', 'October Palace', model(fine), fine)
