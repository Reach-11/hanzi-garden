import { env } from 'cloudflare:workers'
import { progress } from './store'
export const dynamic = 'force-dynamic'
export function GET(request: Request) { return progress(request, env.DB) }
export function PUT(request: Request) { return progress(request, env.DB) }
