import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { blank, pack, unpack, merge, changes, newRun } from '../lib/progress.ts'
import { idsFor } from '../lib/course.ts'
import { openDatabase, progress } from '../app/api/progress/store.ts'

const host = '127.0.0.1:3100',
  origin = 'http://' + host,
  url = origin + '/api/progress'
function put(data: unknown, headers: Record<string, string> = {}) {
  return new Request(url, {
    method: 'PUT',
    headers: { host, origin, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(data),
  })
}
test('open the pre-Next database, merge two clients and reopen after shutdown', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'hanzi-migrate-'))
  const old = new DatabaseSync(join(folder, 'progress.sqlite'))
  old.exec(readFileSync('drizzle/0000_progress.sql', 'utf8'))
  const initial = blank()
  initial.mode = 'pinyin'
  initial.pos['2pyPage'] = 3
  initial.cards[2] = 'got'
  initial.runs['2pinyin'] = { ...newRun(idsFor(2, 'pinyin')), i: 1, chosen: [2] }
  initial.draft['2conversation'] = '我叫小明。'
  old
    .prepare('INSERT INTO progress VALUES(?,?,?)')
    .run('local-student', 7, JSON.stringify(pack(initial)))
  old.close()
  let db = openDatabase(folder)
  const request = (req: Request) => progress(req, () => db, '3100')
  const get = () => request(new Request(url, { headers: { host } })).then((res) => res.json())
  try {
    const saved = await get()
    assert.equal(saved.revision, 7)
    assert.deepEqual(unpack(saved.data, blank()), initial)
    const first = { ...saved.data, 'saved:7': true }
    assert.equal((await request(put({ revision: 7, data: first }))).status, 200)
    const second = { ...saved.data, 'cards:9': 'again' }
    const conflict = await request(put({ revision: 7, data: second }))
    assert.equal(conflict.status, 409)
    const latest = await conflict.json()
    const merged = merge(latest.data, {}, changes(saved.data, second))
    assert.equal((await request(put({ revision: latest.revision, data: merged }))).status, 200)
    db.close()
    db = openDatabase(folder)
    const after = await get()
    assert.equal(after.revision, 9)
    assert.equal(after.data['cards:9'], 'again')
    assert.equal(after.data['saved:7'], true)
    assert.equal(after.data['draft:2conversation'], '我叫小明。')
  } finally {
    db.close()
    rmSync(folder, { recursive: true, force: true })
  }
})
test('reject foreign origins, wrong hosts, malformed and oversized writes', async () => {
  const reject = () => {
    throw new Error('Should not open storage for a rejected request')
  }
  const row = { revision: 0, data: {} }
  for (const [req, status] of [
    [put(row, { origin: 'https://example.org' }), 403],
    [put(row, { host: 'other.invalid' }), 403],
    [put(row, { 'sec-fetch-site': 'same-site' }), 403],
    [put(row, { 'content-type': 'text/plain' }), 415],
    [put({ revision: 0, data: { secret: 1 } }), 400],
    [put({ revision: 0, data: { 'draft:one': '字'.repeat(81000) } }), 413],
    [new Request(url, { method: 'PUT', headers: { host } }), 403],
  ] as const)
    assert.equal((await progress(req, reject, '3100')).status, status)
})
test('offline edits, legacy values, tombstones, invalid runs and settings', () => {
  const s = blank()
  s.hide = true
  s.slow = true
  s.draft['1sentences'] = '你好'
  const cached = pack(s)
  const remote = { ...cached, 'saved:2': true, 'cards:4': 'got' }
  const replay = merge(
    remote,
    { 'cards:4': 'again', 'cards:6': 'again' },
    {
      'saved:2': null,
      'draft:1sentences': '你好！',
      'runs:2quiz': { ids: ['invalid'], i: 1, chosen: [9] },
    },
  )
  const recovered = unpack(replay, s)
  assert.equal(recovered.cards[4], 'got')
  assert.equal(recovered.cards[6], 'again')
  assert.equal(recovered.saved[2], undefined)
  assert.equal(recovered.draft['1sentences'], '你好！')
  assert.deepEqual(recovered.runs, {})
  assert.ok(recovered.slow && recovered.hide)
})
