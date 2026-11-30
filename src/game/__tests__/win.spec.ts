import { describe, expect, it } from 'vitest'
import { checkWin, forcedNightWin, winReason } from '../win'
import { kill, mk, opts } from './helpers'
import { translate } from '../../i18n'

describe('checkWin', () => {
  it('狼人全部出局時好人獲勝', () => {
    const ps = kill(mk(['wolf', 'wolf', 'seer', 'witch', 'villager']), 1, 2)
    expect(checkWin(ps, opts())).toBe('good')
  })

  it('遊戲尚未結束時回傳 null', () => {
    const ps = mk(['wolf', 'wolf', 'seer', 'witch', 'villager', 'villager', 'villager'])
    expect(checkWin(ps, opts())).toBeNull()
  })

  it('屠邊：神職全部出局時狼人獲勝', () => {
    const ps = kill(mk(['wolf', 'wolf', 'seer', 'witch', 'villager', 'villager', 'villager']), 3, 4)
    expect(checkWin(ps, opts({ winMode: 'side' }))).toBe('wolf')
  })

  it('屠邊：平民全部出局時狼人獲勝', () => {
    const ps = kill(mk(['wolf', 'wolf', 'seer', 'witch', 'hunter', 'villager', 'villager']), 6, 7)
    expect(checkWin(ps, opts({ winMode: 'side' }))).toBe('wolf')
  })

  it('屠城：平民死光但神職還在時遊戲繼續', () => {
    const ps = kill(
      mk(['wolf', 'wolf', 'seer', 'witch', 'hunter', 'guard', 'villager', 'villager']),
      7,
      8,
    )
    expect(checkWin(ps, opts({ winMode: 'all' }))).toBeNull()
  })

  it('狼人數量追平好人時狼人獲勝', () => {
    const ps = kill(mk(['wolf', 'wolf', 'seer', 'witch', 'villager', 'villager']), 5, 6)
    expect(checkWin(ps, opts())).toBe('wolf')
  })

  it('跨陣營情侶只剩兩人時第三方獲勝', () => {
    const ps = kill(mk(['wolf', 'villager', 'seer', 'witch']), 3, 4)
    expect(checkWin(ps, opts(), [1, 2])).toBe('lovers')
  })

  it('丘比特還活著時，和跨陣營情侶一起獲勝', () => {
    const ps = kill(mk(['wolf', 'villager', 'cupid', 'witch']), 4)
    expect(checkWin(ps, opts(), [1, 2])).toBe('lovers')
  })

  it('場上還有情侶與丘比特以外的人時，第三方還沒贏', () => {
    const ps = mk(['wolf', 'villager', 'cupid', 'witch'])
    expect(checkWin(ps, opts(), [1, 2])).not.toBe('lovers')
  })

  it('同陣營情侶只剩兩人時不算第三方獲勝', () => {
    const ps = kill(mk(['wolf', 'wolf', 'seer', 'witch']), 3, 4)
    expect(checkWin(ps, opts(), [1, 2])).toBe('wolf')
  })

  it('跨陣營情侶還活著時，狼人屠邊或追平都還不算贏', () => {
    const ps = kill(mk(['wolf', 'villager', 'wolf', 'seer', 'villager']), 4)
    expect(checkWin(ps, opts({ winMode: 'side' }), [1, 2])).toBeNull()
  })

  it('情侶殉情後丘比特仍是第三方：丘比特活著時好人殺光狼人也不算贏', () => {
    const ps = kill(mk(['wolf', 'villager', 'cupid', 'wolf', 'seer']), 1, 2, 4)
    expect(checkWin(ps, opts(), [1, 2])).toBeNull()
    kill(ps, 5)
    expect(checkWin(ps, opts(), [1, 2])).toBe('lovers')
  })

  it('第三方全部出局後，好人殺光狼人才獲勝', () => {
    const ps = kill(mk(['wolf', 'villager', 'cupid', 'wolf', 'seer']), 1, 2, 3, 4)
    expect(checkWin(ps, opts(), [1, 2])).toBe('good')
  })

  it('雙狼情侶時丘比特歸狼人陣營', () => {
    const ps = kill(mk(['wolf', 'wolf', 'cupid', 'seer', 'villager']), 1, 2)
    expect(checkWin(ps, opts(), [1, 2])).toBeNull()
    expect(checkWin(kill(ps, 3), opts(), [1, 2])).toBe('good')
    const side = kill(mk(['wolf', 'wolf', 'cupid', 'seer', 'villager', 'villager']), 4)
    expect(checkWin(side, opts({ winMode: 'side' }), [1, 2])).toBe('wolf')
  })

  it('板子裡本來就沒有平民時不會誤判狼勝', () => {
    const ps = mk(['wolf', 'seer', 'witch', 'hunter', 'guard'])
    expect(checkWin(ps, opts({ winMode: 'side' }))).toBeNull()
  })
})

describe('winReason', () => {
  it('依勝負說明原因', () => {
    const side = kill(
      mk(['wolf', 'wolf', 'seer', 'witch', 'villager', 'villager', 'villager']),
      3,
      4,
    )
    expect(translate('zh-TW', winReason(side, opts({ winMode: 'side' }), 'wolf'))).toBe(
      '神職全部出局（屠邊）。',
    )
    const good = kill(mk(['wolf', 'seer', 'villager']), 1)
    expect(translate('zh-TW', winReason(good, opts(), 'good'))).toBe('狼人全部出局。')
    const tie = kill(mk(['wolf', 'wolf', 'seer', 'villager', 'villager', 'villager']), 4, 5)
    expect(translate('zh-TW', winReason(tie, opts({ winMode: 'all' }), 'wolf'))).toBe(
      '存活的狼人數已追平好人。',
    )
    const third = kill(mk(['wolf', 'villager', 'cupid', 'wolf', 'seer']), 1, 2, 3, 4)
    expect(translate('zh-TW', winReason(third, opts(), 'good', [1, 2]))).toBe(
      '狼人與第三方全部出局。',
    )
    expect(translate('zh-TW', winReason(kill(third, 5), opts(), 'lovers', [1, 2]))).toBe(
      '第三方淘汰了其他所有陣營，獲勝。',
    )
  })
})

describe('forcedNightWin', () => {
  const stock = (antidote: boolean, poison: boolean) => ({ antidote, poison })
  const board = () =>
    mk(['wolf', 'wolf', 'seer', 'witch', 'guard', 'villager', 'villager', 'villager'])

  it('最後一位神職沒有任何保護時提前結束', () => {
    const ps = kill(board(), 4, 5)
    expect(translate('zh-TW', forcedNightWin(ps, opts(), null, stock(false, false), 3)!)).toBe(
      '最後一位神職 3號玩家 - P3 今晚無法被保護，狼人必定得手，提前結束。',
    )
  })

  it('守衛還活著、女巫還能救、或是屠城時都不提前結束', () => {
    expect(forcedNightWin(kill(board(), 3, 4), opts(), null, stock(false, false), 3)).toBeNull()
    expect(forcedNightWin(kill(board(), 5, 6, 7), opts(), null, stock(true, false), 3)).toBeNull()
    const witchLast = kill(board(), 3, 5)
    expect(
      translate('zh-TW', forcedNightWin(witchLast, opts(), null, stock(true, false), 3)!),
    ).toContain('P4')
    expect(
      forcedNightWin(kill(board(), 4, 5), opts({ winMode: 'all' }), null, stock(false, false), 3),
    ).toBeNull()
  })

  it('只剩一隻狼而女巫還有毒藥、最後一人是獵人、或第三方還活著時不提前結束', () => {
    const oneWolf = kill(board(), 1, 3, 5)
    expect(forcedNightWin(oneWolf, opts(), null, stock(false, true), 3)).toBeNull()
    const hunterLast = kill(mk(['wolf', 'wolf', 'hunter', 'witch', 'villager', 'villager']), 4)
    expect(forcedNightWin(hunterLast, opts(), null, stock(false, false), 3)).toBeNull()
    expect(forcedNightWin(kill(board(), 4, 5), opts(), [1, 6], stock(false, false), 3)).toBeNull()
  })

  it('同陣營情侶不阻止提前結束，但雙狼情侶可被一瓶毒藥同時帶走時不提前結束', () => {
    expect(
      translate(
        'zh-TW',
        forcedNightWin(kill(board(), 4, 5), opts(), [6, 7], stock(false, false), 3)!,
      ),
    ).toContain('P3')
    const pair = kill(mk(['wolf', 'wolf', 'seer', 'witch', 'villager', 'villager']), 3)
    expect(forcedNightWin(pair, opts(), [1, 2], stock(false, true), 3)).toBeNull()
  })
})
