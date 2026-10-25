import type { ClientMessage, RoomView } from './lobby'
import type { Action, Rng } from './engine'

const pick = <T>(list: T[], rng: Rng): T => list[Math.floor(rng() * list.length)]

export function botMove(view: RoomView, rng: Rng = Math.random): ClientMessage | null {
  const g = view.game
  if (!g) return null
  const act = (a: Action): ClientMessage => ({ t: 'act', a })
  if (g.events.duel?.length && rng() < 0.02)
    return act({ t: 'duel', target: pick(g.events.duel, rng) })
  if (g.events.detonate && rng() < 0.01) {
    const take = g.events.detonate.take
    return act({ t: 'detonate', take: take?.length ? pick(take, rng) : null })
  }
  const p = g.prompt
  if (!p || g.acted) return null
  const orNull = (chance: number, list: number[]) =>
    list.length && rng() >= chance ? pick(list, rng) : null
  switch (p.k) {
    case 'ready':
      return p.done ? null : act({ t: 'ready' })
    case 'lovers': {
      const a = pick(p.options, rng)
      return act({
        t: 'lovers',
        ids: [
          a,
          pick(
            p.options.filter((id) => id !== a),
            rng,
          ),
        ],
      })
    }
    case 'guard':
      return act({
        t: 'guard',
        target: orNull(
          0.2,
          p.options.filter((id) => id !== p.blocked),
        ),
      })
    case 'wolf': {
      const leader = Object.keys(p.picks)
        .map(Number)
        .sort((a, b) => a - b)[0]
      if (leader === undefined) return act({ t: 'wolf', target: orNull(0.1, p.options) })
      if (leader === view.you || p.picks[view.you] === p.picks[leader]) return null
      return act({ t: 'wolf', target: p.picks[leader] })
    }
    case 'charm':
      return act({ t: 'charm', target: orNull(0.2, p.options) })
    case 'witch': {
      const save = p.canSave && rng() < 0.5
      const poison =
        p.canPoison && !(save && p.noDouble) && rng() < 0.2 ? pick(p.options, rng) : null
      return act({ t: 'witch', save, poison })
    }
    case 'seer':
      return act({ t: 'seer', target: pick(p.options, rng) })
    case 'shoot':
      return act({ t: 'shoot', target: orNull(0.3, p.options) })
    case 'speak':
      return act({ t: 'done' })
    case 'vote':
      return p.chosen !== undefined ? null : act({ t: 'vote', target: orNull(0.15, p.options) })
  }
}
