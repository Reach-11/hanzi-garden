import {
  idsFor,
  lessons,
  modes,
  questions,
  today,
  type Mode,
  type Scored,
  type Lesson,
} from './course.ts'

export type Run = { ids: string[]; i: number; chosen: number[]; tiles?: number[] }
export type Score = {
  id: string
  at: number
  l: number
  k: Scored | 'mixed'
  n: number
  total: number
  date: string
}
type MapOf<T> = Record<string, T>
export type StudyState = {
  lesson: number
  mode: Mode
  mixed: boolean
  slow: boolean
  hide: boolean
  grammar: MapOf<boolean>
  draft: MapOf<string>
  days: string[]
  cards: MapOf<'got' | 'again'>
  saved: MapOf<boolean>
  writing: MapOf<boolean>
  spoken: MapOf<boolean>
  answers: MapOf<number>
  runs: MapOf<Run>
  history: Score[]
  pos: MapOf<string | number>
}
export const newRun = (ids: string[]): Run => ({ ids, i: 0, chosen: [] })
export const blank = (): StudyState => ({
  lesson: 2,
  mode: 'cards',
  mixed: false,
  grammar: {},
  draft: {},
  days: [],
  cards: {},
  saved: {},
  writing: {},
  spoken: {},
  answers: {},
  runs: {},
  history: [],
  pos: {},
  slow: false,
  hide: false,
})
export const wrong = (s: StudyState) =>
  Object.keys(questions).filter(
    (id) => s.answers[id] !== undefined && s.answers[id] !== questions[id].answer,
  )
export function metric(s: StudyState, l: Lesson, k: Mode): [number, number] {
  if (k === 'grammar') return [Number(!!s.grammar[l.id]), 1]
  if (k === 'cards' || k === 'speak')
    return [
      l.deck.filter((i) => (k === 'cards' ? s.cards[i] === 'got' : s.spoken[i])).length,
      l.deck.length,
    ]
  if (k === 'write') return [[...l.chars].filter((c) => s.writing[l.id + c]).length, l.chars.length]
  const ids = idsFor(l.id, k)
  return [ids.filter((id) => s.answers[id] === questions[id].answer).length, ids.length]
}
export function totals(s: StudyState, items: Lesson[]) {
  let done = 0,
    total = 0
  for (const l of items)
    for (const [k] of modes) {
      const [d, t] = metric(s, l, k)
      done += d
      total += t
    }
  return done === total ? 100 : Math.min(99, Math.round((100 * done) / total))
}
export function score(r: Run) {
  return r.chosen.filter((x, i) => x === questions[r.ids[i]].answer).length
}
export function answer(s: StudyState, r: Run, n: number, kind: Scored | 'mixed' | 'retry') {
  if (r.i !== r.chosen.length || r.i >= r.ids.length) return
  const id = r.ids[r.i]
  r.chosen.push(n)
  s.answers[id] = n
  if (r.chosen.length === r.ids.length && kind !== 'retry') {
    const at = Date.now()
    s.history.unshift({
      id: at + '-' + Math.random().toString(36).slice(2),
      at,
      l: kind === 'mixed' ? 0 : questions[id].l,
      k: kind,
      n: score(r),
      total: r.ids.length,
      date: today(),
    })
    s.history = s.history.slice(0, 100)
  }
}

export type Snapshot = Record<string, unknown>
const sections = [
  'cards',
  'saved',
  'spoken',
  'writing',
  'pos',
  'runs',
  'answers',
  'grammar',
  'draft',
] as const
export function pack(s: StudyState) {
  const out: Snapshot = { resume: { lesson: s.lesson, mode: s.mode, mixed: s.mixed } }
  for (const key of sections) for (const [id, v] of Object.entries(s[key])) out[key + ':' + id] = v
  for (const d of s.days) out['days:' + d] = true
  for (const h of s.history) out['history:' + h.id] = h
  return out
}
export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
export function changes(a: Snapshot, b: Snapshot) {
  const delta: Snapshot = {}
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)]))
    if (!same(a[key], b[key])) delta[key] = b[key] ?? null
  return delta
}
export function merge(remote: Snapshot, seed: Snapshot, pending: Snapshot) {
  const out = { ...seed, ...remote }
  for (const [key, value] of Object.entries(pending)) {
    if (value === null) delete out[key]
    else out[key] = value
  }
  const history = Object.keys(out).filter((k) => k.startsWith('history:'))
  history.sort((a, b) => Number((out[b] as Score)?.at || 0) - Number((out[a] as Score)?.at || 0))
  for (const k of history.slice(100)) delete out[k]
  return out
}
function validRun(id: string, v: unknown): v is Run {
  const r = v as Run
  if (
    !r ||
    !Array.isArray(r.ids) ||
    !r.ids.length ||
    !Array.isArray(r.chosen) ||
    !Number.isInteger(r.i) ||
    r.i < 0 ||
    r.i > r.ids.length
  )
    return false
  if (r.chosen.length < r.i || r.chosen.length > Math.min(r.i + 1, r.ids.length)) return false
  if (id === 'mixed' ? r.ids.length !== 30 : !same(r.ids, idsFor(parseInt(id), id.replace(/^\d+/, ''))))
    return false
  if (
    !r.ids.every((q) => Object.hasOwn(questions, q)) ||
    !r.chosen.every((n) => Number.isInteger(n) && n >= 0 && n < 4)
  )
    return false
  if (r.tiles) {
    const q = questions[r.ids[r.i]]
    const tiles = q?.mode === 'sentences' ? lessons[q.l - 1].scene.turns[q.turn!].tiles : null
    if (
      !tiles ||
      !Array.isArray(r.tiles) ||
      new Set(r.tiles).size !== r.tiles.length ||
      !r.tiles.every((i) => Number.isInteger(i) && !!tiles[i])
    )
      return false
  }
  return true
}
export function unpack(data: Snapshot, prefs: Pick<StudyState, 'hide' | 'slow'>) {
  const s = blank()
  s.hide = prefs.hide === true
  s.slow = prefs.slow === true
  const resume = data.resume as StudyState
  if (
    resume &&
    Number.isInteger(resume.lesson) &&
    lessons[resume.lesson - 1] &&
    modes.some((m) => m[0] === resume.mode)
  ) {
    s.lesson = resume.lesson
    s.mode = resume.mode
    s.mixed = !!resume.mixed
  }
  for (const [key, v] of Object.entries(data)) {
    const [section, id] = key.split(':')
    if (!id || id in Object.prototype) continue
    switch (section) {
      case 'days':
        if (v && /^\d{4}-\d\d-\d\d$/.test(id)) s.days.push(id)
        break
      case 'history': {
        const h = v as Score
        if (
          h &&
          Number.isInteger(h.n) &&
          Number.isInteger(h.total) &&
          typeof h.date === 'string' &&
          (h.k === 'mixed' || modes.some((m) => m[0] === h.k))
        )
          s.history.push({ ...h, id })
        break
      }
      case 'cards':
        if (v === 'got' || v === 'again') s.cards[id] = v
        break
      case 'grammar':
      case 'saved':
      case 'writing':
      case 'spoken':
        if (typeof v === 'boolean') s[section][id] = v
        break
      case 'answers':
        if (
          typeof v === 'number' &&
          Number.isInteger(v) &&
          Object.hasOwn(questions, id) &&
          questions[id].options[v] !== undefined
        )
          s.answers[id] = v
        break
      case 'pos':
        if ((typeof v === 'number' && Number.isInteger(v)) || (typeof v === 'string' && v.length === 1))
          s.pos[id] = v
        break
      case 'draft':
        if (typeof v === 'string' && v.length <= 900) s.draft[id] = v
        break
      case 'runs':
        if (validRun(id, v)) s.runs[id] = v
        break
    }
  }
  s.history.sort((a, b) => b.at - a.at)
  if (!s.runs.mixed) s.mixed = false
  return s
}
