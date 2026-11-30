import { onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import {
  CLOSE_KICKED,
  CLOSE_NO_ROOM,
  type ClientMessage,
  type RoomView,
  type ServerMessage,
} from '../../worker/src/lobby'
import { botMove } from '../../worker/src/bot'
import type { Msg } from '../game/types'
import { t } from '../i18n'

export const SERVER_URL: string = import.meta.env.DEV
  ? `${location.protocol}//${location.hostname}:8787`
  : location.origin

const RETRY_MS = 1500

export async function createRoom(): Promise<string> {
  const res = await fetch(`${SERVER_URL}/rooms`, { method: 'POST' })
  if (!res.ok) throw new Error(await res.text())
  return ((await res.json()) as { code: string }).code
}

function readToken(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeToken(key: string, token: string | null) {
  try {
    if (token) localStorage.setItem(key, token)
    else localStorage.removeItem(key)
  } catch {}
}

export function useRoom(code: string, slot: string, bot: () => boolean) {
  const view = shallowRef<RoomView | null>(null)
  const error = shallowRef<Msg>('')
  const connected = ref(false)
  const gone = ref(false)
  const tokenKey = `werewolf:room:${code}${slot ? `:${slot}` : ''}`
  let ws: WebSocket | null = null
  let pendingName: string | null = null
  let retryTimer: ReturnType<typeof setTimeout> | null = null
  let botTimer: ReturnType<typeof setTimeout> | null = null
  let stopped = false

  function send(msg: ClientMessage) {
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg))
  }

  function join(name: string) {
    pendingName = name
    send({ t: 'join', name, fallback: t('namePrefix') })
  }

  function playBot() {
    if (botTimer) clearTimeout(botTimer)
    botTimer = setTimeout(
      () => {
        const move = view.value && botMove(view.value)
        if (move) send(move)
      },
      400 + Math.random() * 800,
    )
  }

  function connect() {
    ws = new WebSocket(`${SERVER_URL.replace(/^http/, 'ws')}/rooms/${code}/ws`)
    ws.onopen = () => {
      connected.value = true
      const token = readToken(tokenKey)
      if (token) send({ t: 'rejoin', token })
      else if (pendingName !== null)
        send({ t: 'join', name: pendingName, fallback: t('namePrefix') })
    }
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data) as ServerMessage
      if (msg.t === 'welcome') {
        writeToken(tokenKey, msg.token)
        error.value = ''
      } else if (msg.t === 'state') {
        view.value = msg.view
        if (bot()) playBot()
      } else {
        error.value = msg.message
        if (!view.value) writeToken(tokenKey, null)
      }
    }
    ws.onclose = (e) => {
      connected.value = false
      if (e.code === CLOSE_KICKED || e.code === CLOSE_NO_ROOM) {
        writeToken(tokenKey, null)
        view.value = null
        gone.value = true
        return
      }
      if (!stopped) retryTimer = setTimeout(connect, RETRY_MS)
    }
  }

  connect()
  watch(bot, (on) => {
    if (on) playBot()
    else if (botTimer) clearTimeout(botTimer)
  })
  onBeforeUnmount(() => {
    stopped = true
    if (retryTimer) clearTimeout(retryTimer)
    if (botTimer) clearTimeout(botTimer)
    ws?.close()
  })

  return { view, error, connected, gone, send, join }
}
