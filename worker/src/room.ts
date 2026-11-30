import { DurableObject } from 'cloudflare:workers'
import {
  handle,
  join,
  newRoom,
  rejoin,
  viewFor,
  type ClientMessage,
  type RoomState,
  type ServerMessage,
  CLOSE_KICKED,
  CLOSE_NO_ROOM,
} from './lobby'
import { nextWake, tick } from './engine'

const IDLE_MS = 24 * 60 * 60 * 1000
const rng = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32

interface Attachment {
  you: number | null
}

export class Room extends DurableObject {
  state: RoomState | null = null
  idleAt = 0

  constructor(ctx: DurableObjectState, env: Cloudflare.Env) {
    super(ctx, env)
    ctx.blockConcurrencyWhile(async () => {
      this.state = (await ctx.storage.get<RoomState>('state')) ?? null
      this.idleAt = (await ctx.storage.get<number>('idleAt')) ?? Date.now() + IDLE_MS
    })
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/init') {
      if (this.state) return new Response(null, { status: 409 })
      this.state = newRoom(url.searchParams.get('code') ?? '')
      await this.save()
      return new Response(null, { status: 204 })
    }
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426 })
    }
    const { 0: client, 1: server } = new WebSocketPair()
    if (!this.state) {
      server.accept()
      send(server, { t: 'error', message: { k: 'err.noRoom' } })
      server.close(CLOSE_NO_ROOM, 'room not found')
      return new Response(null, { status: 101, webSocket: client })
    }
    this.ctx.acceptWebSocket(server)
    server.serializeAttachment({ you: null } satisfies Attachment)
    return new Response(null, { status: 101, webSocket: client })
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    const state = this.state
    if (!state || typeof raw !== 'string') return
    let msg: ClientMessage
    try {
      msg = JSON.parse(raw)
    } catch {
      return
    }
    const you = (ws.deserializeAttachment() as Attachment).you

    if (msg.t === 'join' || msg.t === 'rejoin') {
      const seat =
        msg.t === 'join'
          ? join(state, String(msg.name ?? ''), crypto.randomUUID(), String(msg.fallback ?? ''))
          : rejoin(state, msg.token)
      if (seat === null) return send(ws, { t: 'error', message: { k: 'err.rejoin' } })
      if ('k' in seat) return send(ws, { t: 'error', message: seat })
      ws.serializeAttachment({ you: seat.id } satisfies Attachment)
      send(ws, { t: 'welcome', you: seat.id, token: seat.token })
      await this.save()
      return this.broadcast()
    }

    if (you === null) return
    const error = handle(state, you, msg, this.online(), Date.now(), rng)
    if (error) return send(ws, { t: 'error', message: error })
    if (msg.t === 'kick') this.closeSeat(msg.id)
    await this.save()
    this.broadcast()
  }

  webSocketClose(ws: WebSocket) {
    ws.serializeAttachment({ you: null } satisfies Attachment)
    this.broadcast()
  }

  async alarm() {
    const now = Date.now()
    if (now >= this.idleAt || !this.state) {
      await this.ctx.storage.deleteAll()
      this.state = null
      this.ctx.getWebSockets().forEach((ws) => ws.close(CLOSE_NO_ROOM, 'room expired'))
      return
    }
    if (this.state.game && this.online().size > 0 && tick(this.state.game, now, rng)) {
      this.broadcast()
    }
    await this.save(false)
  }

  private online(): Set<number> {
    const ids = this.ctx
      .getWebSockets()
      .map((ws) => (ws.deserializeAttachment() as Attachment).you)
      .filter((id): id is number => id !== null)
    return new Set(ids)
  }

  private closeSeat(id: number) {
    this.ctx.getWebSockets().forEach((ws) => {
      if ((ws.deserializeAttachment() as Attachment).you !== id) return
      send(ws, { t: 'error', message: { k: 'err.kicked' } })
      ws.serializeAttachment({ you: null } satisfies Attachment)
      ws.close(CLOSE_KICKED, 'kicked')
    })
  }

  private broadcast() {
    if (!this.state) return
    const online = this.online()
    this.ctx.getWebSockets().forEach((ws) => {
      const you = (ws.deserializeAttachment() as Attachment).you
      if (you !== null) send(ws, { t: 'state', view: viewFor(this.state!, you, online) })
    })
  }

  private async save(active = true) {
    if (active) this.idleAt = Date.now() + IDLE_MS
    await this.ctx.storage.put({ state: this.state, idleAt: this.idleAt })
    const wake = this.state?.game && this.online().size > 0 ? nextWake(this.state.game) : null
    await this.ctx.storage.setAlarm(
      Math.min(Math.max(wake ?? Infinity, Date.now() + 500), this.idleAt),
    )
  }
}

function send(ws: WebSocket, msg: ServerMessage) {
  try {
    ws.send(JSON.stringify(msg))
  } catch {}
}
