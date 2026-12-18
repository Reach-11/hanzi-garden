import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const keyPattern =
  /^(resume|(?:cards|saved|writing|spoken|answers|runs|pos|history|days|grammar|draft):[\w.\u3400-\u9fff-]{1,100})$/
const limit = 240000
const account = 'local-student'
function reply(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  })
}

// Keep the database and row used by the original desktop launcher.
export function openDatabase(
  folder = process.env.HANZI_DATA_DIR || join(homedir(), '.hanzi-garden-hsk1'),
) {
  mkdirSync(folder, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(join(folder, 'progress.sqlite'))
  db.exec('PRAGMA busy_timeout=3000')
  db.exec(
    'CREATE TABLE IF NOT EXISTS progress(account_id TEXT PRIMARY KEY NOT NULL,revision INTEGER NOT NULL,payload TEXT NOT NULL)',
  )
  return db
}

function latest(db: DatabaseSync, status = 200) {
  const row = db.prepare('SELECT revision, payload FROM progress WHERE account_id=?').get(account)
  return reply(
    row ? { revision: row.revision, data: JSON.parse(String(row.payload)) } : { revision: 0, data: {} },
    status,
  )
}

export async function progress(
  request: Request,
  getDB: () => DatabaseSync,
  port = process.env.PORT || '3000',
) {
  const host = '127.0.0.1:' + port
  const origin = request.headers.get('origin')
  const site = request.headers.get('sec-fetch-site')
  if (
    request.headers.get('host') !== host ||
    ((origin !== null || request.method === 'PUT') && origin !== 'http://' + host) ||
    site === 'cross-site' ||
    site === 'same-site'
  )
    return reply({ error: 'Use the local app address.' }, 403)
  if (request.method === 'GET') return latest(getDB())
  if (request.method !== 'PUT') return reply({}, 405)
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || ''))
    return reply({}, 415)
  if (Number(request.headers.get('content-length')) > limit) return reply({}, 413)
  const reader = request.body?.getReader()
  if (!reader) return reply({}, 400)
  let body = '',
    length = 0
  const decoder = new TextDecoder()
  while (true) {
    const chunk = await reader.read()
    if (chunk.done) break
    length += chunk.value.byteLength
    if (length > limit) {
      await reader.cancel()
      return reply({}, 413)
    }
    body += decoder.decode(chunk.value, { stream: true })
  }
  let update
  try {
    update = JSON.parse(body + decoder.decode())
  } catch {
    return reply({}, 400)
  }
  const { revision, data } = update ?? {}
  if (
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    !Object.keys(data).every((key) => keyPattern.test(key))
  )
    return reply({}, 400)
  const db = getDB()
  const payload = JSON.stringify(data)
  // A stale tab must merge its edits with the latest row before saving again.
  const saved =
    revision === 0
      ? db
          .prepare(
            'INSERT INTO progress(account_id,revision,payload) VALUES (?,1,?) ON CONFLICT(account_id) DO NOTHING RETURNING revision',
          )
          .get(account, payload)
      : db
          .prepare(
            'UPDATE progress SET revision=revision+1,payload=? WHERE account_id=? AND revision=? RETURNING revision',
          )
          .get(payload, account, revision)
  return saved ? reply(saved) : latest(db, 409)
}
