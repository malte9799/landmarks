/** Where the standalone viewer's model and its placement come from: a link, or dropped files. */
import type { CatalogLandmark } from '../src/catalog'

export type ModelLink = {
  /** The low LOD's URL, then the high one's. */
  low: string
  detail: string
  /** Which of the two the link named. The other is a guess from its name and may not exist. */
  named: 'low' | 'detail'
  /** Its catalog entry, where the link is to a model in a copy of this repository. Only one asked for by name must exist. */
  placement?: { url: string; footprints: string; required: boolean }
}

const DETAIL = /\.detail\.glb$/i
const GLB = /\.glb$/i
const JSON_FILE = /\.json$/i
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const isLocal = (url: URL) => url.hostname === 'localhost' || url.hostname === '127.0.0.1'

/** A GitHub file page (`/blob/` or `/raw/`) as its raw file, which other sites may read. */
function rawUrl(url: URL): URL {
  const file = url.hostname === 'github.com' && /^\/([^/]+\/[^/]+)\/(?:blob|raw)\/(.+)$/.exec(url.pathname)
  return file ? new URL(`https://raw.githubusercontent.com/${file[1]}/${file[2]}`) : url
}

/** The model's name, without its folder, its extension or its LOD. */
export const modelName = (path: string) => path.split('/').pop()!.replace(DETAIL, '').replace(GLB, '')

/**
 * Read `?model=<url>&landmark=<id>`; undefined when no model is given. `page`
 * is the viewer's own URL, so a relative model works too. The placement and
 * the footprints are read from beside `models/`, so they are from the same
 * commit. Without `landmark`, the one named after the model is tried.
 */
export function readModelLink(page: string): ModelLink | undefined {
  const params = new URL(page).searchParams
  const model = params.get('model')?.trim()
  if (!model) return undefined
  if (!URL.canParse(model, page)) throw new Error('That model link is not a valid URL.')
  const url = rawUrl(new URL(model, page))
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && (isLocal(url) || url.origin === new URL(page).origin)))
    throw new Error('A model link must start with https://.')
  if (!GLB.test(url.pathname)) throw new Error('A model link must lead to a .glb file.')
  const landmark = params.get('landmark')
  if (landmark !== null && !SLUG.test(landmark)) throw new Error('The landmark must be an id from the catalog.')
  const named = DETAIL.test(url.pathname) ? 'detail' : 'low'
  const other = new URL(url)
  other.pathname = named === 'detail' ? url.pathname.replace(DETAIL, '.glb') : url.pathname.replace(GLB, '.detail.glb')
  const [low, detail] = named === 'low' ? [url, other] : [other, url]
  const root = /^(.*\/)models\/[^/]+$/.exec(url.pathname)?.[1]
  if (root === undefined && landmark !== null) throw new Error('A landmark can only be placed for a model in a models/ folder.')
  const id = landmark ?? modelName(url.pathname)
  const beside = (path: string) => Object.assign(new URL(url), { pathname: root + path }).href
  const placement = root !== undefined && SLUG.test(id)
    ? { url: beside(`catalog/landmarks/${id}.json`), footprints: beside('web/replacement-footprints.json'), required: landmark !== null }
    : undefined
  return { low: low.href, detail: detail.href, named, ...(placement ? { placement } : {}) }
}

/** Check a catalog/landmarks entry, which may come from anywhere, for what placing `model` needs. */
export function readPlacement(entry: unknown, model: string): CatalogLandmark {
  const l = entry as CatalogLandmark | null
  const number = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
  const optional = (v: unknown) => v === undefined || number(v)
  if (!l || typeof l !== 'object' || typeof l.id !== 'string' || typeof l.name !== 'string' ||
    !number(l.lng) || Math.abs(l.lng) > 180 || !number(l.lat) || Math.abs(l.lat) > 85 ||
    !optional(l.bearing) || !optional(l.elevation) || (l.cutsGround !== undefined && typeof l.cutsGround !== 'boolean') || !optional(l.scale) || (l.scale ?? 1) <= 0 ||
    (l.replaces !== undefined && !(Array.isArray(l.replaces) && l.replaces.every(ref => /^(node|way|relation)\/\d+$/.test(ref)))))
    throw new Error('The placement is not a valid catalog/landmarks entry.')
  if (l.model !== model) throw new Error(`The placement "${l.id}" is for the model "${l.model}", not "${model}".`)
  return l
}

/** Sort dropped files into one model's LODs and its catalog/landmarks entry, which may be named after another landmark. */
export function pairFiles<T extends { name: string }>(dropped: T[]): { low?: T; detail?: T; placement?: T } {
  const placements = dropped.filter(f => JSON_FILE.test(f.name))
  const files = dropped.filter(f => !JSON_FILE.test(f.name))
  if (!files.length || files.some(f => !GLB.test(f.name))) throw new Error('Choose a .glb file, and its placement (.json) if you like.')
  if (placements.length > 1) throw new Error('Choose one placement (.json) at a time.')
  const details = files.filter(f => DETAIL.test(f.name))
  const lows = files.filter(f => !DETAIL.test(f.name))
  if (details.length > 1 || lows.length > 1 || new Set(files.map(f => modelName(f.name))).size > 1)
    throw new Error('Choose one model at a time: <id>.glb, <id>.detail.glb, or both.')
  return { low: lows[0], detail: details[0], placement: placements[0] }
}

/** The repository pull request links read, and where its commits' files are served, a fork's too once its pull request is open. */
export const REPO = 'alexwohlbruck/landmarks'
const RAW_REPO = `https://raw.githubusercontent.com/${REPO}`

/** `?pr=<number>&landmark=<id>`, or a pull request's address pasted as the model link; undefined when neither is given. */
export function readPullLink(page: string): { pr: number; landmark?: string } | undefined {
  const params = new URL(page).searchParams
  const pasted = /^https:\/\/github\.com\/([^/]+\/[^/]+)\/pull\/(\d+)(?:[/?#].*)?$/.exec(params.get('model')?.trim() ?? '')
  if (pasted && pasted[1].toLowerCase() !== REPO) throw new Error(`Only pull requests to ${REPO} can be opened.`)
  const pr = pasted?.[2] ?? params.get('pr')?.trim()
  if (!pr) return undefined
  if (!/^[1-9]\d{0,6}$/.test(pr)) throw new Error('A pull request must be given by its number.')
  const landmark = pasted ? null : params.get('landmark')
  if (landmark !== null && !SLUG.test(landmark)) throw new Error('The landmark must be an id from the catalog.')
  return { pr: Number(pr), ...(landmark !== null ? { landmark } : {}) }
}

/**
 * What a pull request's changed files may have changed, by id: placements it
 * adds or changes, and models whose entry or GLB it changes. A model's
 * landmark is looked for under the model's own name, as most are named. A
 * generator alone changes no model until its GLB is rebuilt.
 */
export function pullChanges(files: { filename: string; status: string }[]): { landmarks: string[]; models: string[] } {
  const landmarks = new Set<string>(), models = new Set<string>()
  for (const { filename, status } of files) {
    if (status === 'removed') continue
    const placement = /^catalog\/landmarks\/([^/]+)\.json$/.exec(filename)?.[1]
    const model = /^catalog\/models\/([^/]+)\.json$/.exec(filename)?.[1] ?? /^models\/([^/]+?)(?:\.detail)?\.glb$/.exec(filename)?.[1]
    if (placement && SLUG.test(placement)) landmarks.add(placement)
    if (model && SLUG.test(model)) models.add(model)
  }
  return { landmarks: [...landmarks].sort(), models: [...models].sort() }
}

/** The viewer's own query for a model at a commit, placed by its landmark when it has one. */
export const commitModelQuery = (commit: string, model: string, landmark?: string) =>
  new URLSearchParams({ model: `${RAW_REPO}/${commit}/models/${model}.glb`, ...(landmark ? { landmark } : {}) })

/** A file at a commit, as raw.githubusercontent.com serves it. */
export const commitFile = (commit: string, path: string) => `${RAW_REPO}/${commit}/${path}`
