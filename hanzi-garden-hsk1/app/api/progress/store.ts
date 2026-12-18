// Sites provides the verified account header on authenticated requests.
export async function progress(request: Request, db: D1Database) {
  const account = request.headers.get("oai-authenticated-user-id")
  const send = (body: unknown, status = 200) => Response.json(body, {
    status, headers: {"Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff"}
  })
  if (!account) return send({error:"Sign in to sync"}, 401)
  const latest = async (status = 200) => {
    const row = await db.prepare("SELECT revision, payload FROM progress WHERE account_id = ?")
      .bind(account).first<{revision:number,payload:string}>()
    return send(row ? {revision:row.revision, data:JSON.parse(row.payload)} : {revision:0, data:{}}, status)
  }
  if (request.method === 'GET') return latest()
  if (request.method !== 'PUT') return send({},405)
  if (!request.headers.get('content-type')?.startsWith('application/json') ||
      request.headers.get('sec-fetch-site') === 'cross-site') return send({},403)
  const limit = 240000
  if (Number(request.headers.get('content-length')) > limit) return send({},413)
  const bytes = await request.arrayBuffer()
  if (bytes.byteLength > limit) return send({},413)
  let update
  try { update = JSON.parse(new TextDecoder().decode(bytes)) } catch { return send({},400) }
  const {data, revision} = update || {}
  if (!Number.isSafeInteger(revision) || revision < 0 || !data || typeof data !== 'object' || Array.isArray(data) ||
      !Object.keys(data).every(k=>/^(resume|(?:cards|saved|writing|spoken|answers|runs|pos|history|days|grammar|draft):[\w.\u3400-\u9fff-]{1,100})$/.test(k))) return send({},400)
  const payload = JSON.stringify(data)
  // Compare-and-swap prevents a stale browser from overwriting concurrent edits.
  const row = revision === 0
    ? await db.prepare("INSERT INTO progress (account_id,revision,payload) VALUES (?,1,?) ON CONFLICT(account_id) DO NOTHING RETURNING revision")
      .bind(account,payload).first()
    : await db.prepare("UPDATE progress SET revision=revision+1, payload=? WHERE account_id=? AND revision=? RETURNING revision")
      .bind(payload,account,revision).first()
  return row ? send(row) : latest(409)
}
