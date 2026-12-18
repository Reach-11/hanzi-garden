import { blank, pack, unpack, changes, merge, same, type StudyState, type Snapshot } from './progress.ts'
import { today } from './course.ts'

export const cacheKey = 'hanzi-garden-pc-v1'
export type Edit = (change: (s: StudyState) => void, practiced?: boolean) => void
const has = (obj: Snapshot) => Object.keys(obj).length > 0
type Row = { revision: number; data?: Snapshot }
async function request(update?: Row): Promise<Row> {
  const res = await fetch('/api/progress', {
    method: update ? 'PUT' : 'GET',
    headers: update ? { 'Content-Type': 'application/json' } : undefined,
    body: update ? JSON.stringify(update) : undefined,
    cache: 'no-store',
    keepalive: !!update && JSON.stringify(update).length < 15000,
    signal: AbortSignal.timeout(18000),
  })
  if (!res.ok && res.status !== 409) throw new Error('Save failed')
  const row = await res.json()
  if (
    !Number.isSafeInteger(row.revision) ||
    ((!update || res.status === 409) && (!row.data || typeof row.data !== 'object'))
  )
    throw new Error('Invalid progress response')
  return row
}

// Each edit queues only the changed card, draft or exercise. A conflict returns the
// current database row so edits from another tab need not be overwritten.
export function connect(render: (s: StudyState) => void, status: (s: string) => void) {
  let s = blank(),
    seed: Snapshot = {},
    pending: Snapshot = {},
    persistent = true
  let busy = false,
    rerun = false,
    disposed = false,
    timer: ReturnType<typeof setTimeout> | undefined
  try {
    const saved = localStorage.getItem(cacheKey)
    if (saved) {
      const cached = JSON.parse(saved)
      const original: StudyState = { ...s, ...cached }
      original.history = original.history.map((h, i) =>
        h.id
          ? h
          : { ...h, id: [h.date, h.l, h.k, h.n, h.total, i].join('-'), at: Date.parse(h.date) || 0 },
      )
      s = unpack(pack(original), original)
      pending = cached.queue || {}
      seed = cached.seed ?? (cached.migrated ? {} : pack(s))
    }
  } catch {
    persistent = false
  }
  render(s)
  function persist() {
    try {
      localStorage.setItem(cacheKey, JSON.stringify({ ...s, queue: pending, seed, migrated: true }))
      persistent = true
    } catch {
      persistent = false
    }
  }
  function schedule() {
    clearTimeout(timer)
    timer = setTimeout(sync, 180)
  }
  const edit: Edit = (change, practiced = false) => {
    const next = structuredClone(s)
    change(next)
    if (practiced && !next.days.includes(today())) next.days.push(today())
    Object.assign(pending, changes(pack(s), pack(next)))
    s = next
    persist()
    render(s)
    if (has(pending)) {
      status('Syncing…')
      schedule()
    }
  }
  async function sync() {
    if (disposed) return
    if (busy) {
      rerun = true
      return
    }
    clearTimeout(timer)
    busy = true
    try {
      let row = await request()
      for (let attempt = 0; attempt < 5 && !disposed; attempt++) {
        const batch = { ...pending }
        const merged = merge(row.data!, seed, batch)
        if (has(changes(row.data!, merged))) {
          const result = await request({ revision: row.revision, data: merged })
          if (disposed) return
          if (result.data) {
            row = result
            continue
          }
        }
        for (const k of Object.keys(batch)) if (same(pending[k], batch[k])) delete pending[k]
        seed = {}
        const view = unpack(merge(merged, {}, pending), s)
        if (!same(view, s)) {
          s = view
          render(s)
        }
        persist()
        if (has(pending)) rerun = true
        status(rerun ? 'Syncing…' : 'Saved on this computer')
        return
      }
      throw new Error('Changes pending')
    } catch {
      if (!disposed) status(persistent ? 'Saved locally · Retry' : 'Sync needed · Retry')
    } finally {
      busy = false
      if (rerun && !disposed) {
        rerun = false
        schedule()
      }
    }
  }
  const refresh = () => {
    if (!document.hidden || has(pending)) void sync()
  }
  const interval = setInterval(() => {
    if (!document.hidden) void sync()
  }, 30000)
  document.addEventListener('visibilitychange', refresh)
  for (const event of ['focus', 'online', 'pagehide']) window.addEventListener(event, refresh)
  void sync()
  return {
    edit,
    sync,
    dispose() {
      disposed = true
      clearTimeout(timer)
      clearInterval(interval)
      document.removeEventListener('visibilitychange', refresh)
      for (const event of ['focus', 'online', 'pagehide']) window.removeEventListener(event, refresh)
    },
  }
}
