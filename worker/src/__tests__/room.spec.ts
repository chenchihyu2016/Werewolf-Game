import { describe, expect, it, vi } from 'vitest'
import { handle, join, newRoom } from '../lobby'

vi.mock('cloudflare:workers', () => ({
  DurableObject: class {
    ctx: unknown
    constructor(ctx: unknown) {
      this.ctx = ctx
    }
  },
}))

const { Room } = await import('../room')

async function setup(onlineIds: number[]) {
  const alarms: number[] = []
  let ready: Promise<void> = Promise.resolve()
  const sockets = onlineIds.map((you) => ({ deserializeAttachment: () => ({ you }), send() {} }))
  const ctx = {
    blockConcurrencyWhile: (fn: () => Promise<void>) => (ready = fn()),
    getWebSockets: () => sockets,
    storage: {
      get: async () => undefined,
      put: async () => {},
      deleteAll: async () => {},
      setAlarm: async (t: number) => void alarms.push(t),
    },
  }
  const room = new Room(ctx as never, {} as never)
  await ready
  const state = newRoom('ABCD')
  for (let i = 1; i <= 7; i++) join(state, `P${i}`, `t${i}`)
  handle(state, 1, { t: 'start' }, new Set([1]), Date.now(), () => 0.5)
  state.game!.deadline = Date.now() - 1
  room.state = state
  room.idleAt = Date.now() + 60_000
  return { room, alarms }
}

describe('Room alarm', () => {
  it('沒有人在線時不推進遊戲，下一次 alarm 排到房間到期時間', async () => {
    const { room, alarms } = await setup([])
    await room.alarm()
    expect(room.state!.game!.stage.k).toBe('deal')
    expect(alarms.at(-1)).toBe(room.idleAt)
  })

  it('有人在線時照常依倒數推進', async () => {
    const { room } = await setup([1])
    await room.alarm()
    expect(room.state!.game!.stage.k).toBe('night')
  })
})
