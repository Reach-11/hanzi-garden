import { openDatabase, progress } from './store'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

let db: ReturnType<typeof openDatabase> | undefined
function database() {
  return (db ??= openDatabase())
}
export function GET(request: Request) {
  return progress(request, database)
}
export function PUT(request: Request) {
  return progress(request, database)
}
