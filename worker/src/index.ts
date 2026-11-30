export { Room } from './room'

interface Env {
  ROOM: DurableObjectNamespace
}

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 4
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST' }

function randomCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_LENGTH))
  return Array.from(bytes, (b) => CODE_CHARS[b % CODE_CHARS.length]).join('')
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS })

    if (url.pathname === '/rooms' && request.method === 'POST') {
      for (let i = 0; i < 5; i++) {
        const code = randomCode()
        const room = env.ROOM.get(env.ROOM.idFromName(code))
        const res = await room.fetch(`https://room/init?code=${code}`)
        if (res.ok) return Response.json({ code }, { headers: CORS })
      }
      return new Response('err.createRoom', { status: 503, headers: CORS })
    }

    const ws = url.pathname.match(/^\/rooms\/([A-Za-z0-9]+)\/ws$/)
    if (ws) {
      const code = ws[1].toUpperCase()
      return env.ROOM.get(env.ROOM.idFromName(code)).fetch(request)
    }

    return new Response('Not found', { status: 404, headers: CORS })
  },
}
