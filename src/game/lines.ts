import type { NightStepId } from './nightFlow'

export const STEP_OPEN: Record<NightStepId, string> = {
  open: '天黑請閉眼。',
  cupid: '丘比特請睜眼。請選擇兩位玩家成為情侶。',
  guard: '守衛請睜眼。請選擇你今晚要守護的人。',
  wolf: '狼人請睜眼，請互相確認同伴。請選擇今晚要擊殺的目標。',
  wolfBeauty: '狼美人請睜眼。請選擇你今晚要魅惑的人。',
  witch: '女巫請睜眼。你有一瓶解藥和一瓶毒藥。',
  seer: '預言家請睜眼。請選擇你今晚要查驗的人。',
  gravekeeper: '守墓人請睜眼。',
  dawn: '天亮了，所有人請睜眼。',
}

export const STEP_CLOSE: Partial<Record<NightStepId, string>> = {
  cupid: '丘比特請閉眼。',
  guard: '守衛請閉眼。',
  wolf: '狼人請閉眼。',
  wolfBeauty: '狼美人請閉眼。',
  witch: '女巫請閉眼。',
  seer: '預言家請閉眼。',
  gravekeeper: '守墓人請閉眼。',
}

export function nightScript(steps: NightStepId[], index: number): string {
  const prev = index > 0 ? STEP_CLOSE[steps[index - 1]] : undefined
  return `${prev ? prev + ' ' : ''}${STEP_OPEN[steps[index]] ?? ''}`
}

export function dawnScript(deadNames: string[], bearGrowl: boolean | null = null): string {
  const deaths =
    deadNames.length === 0
      ? '天亮了，所有人請睜眼。昨晚是平安夜，沒有人死亡。'
      : `天亮了，所有人請睜眼。昨晚死亡的是：${deadNames.join('、')}。`
  if (bearGrowl === null) return deaths
  return `${deaths}${bearGrowl ? '熊人咆哮了。' : '熊人沒有咆哮。'}`
}

export function dawnLine(
  steps: NightStepId[],
  deadNames: string[],
  bearGrowl: boolean | null = null,
): string {
  const close = STEP_CLOSE[steps[steps.length - 2]]
  const line = dawnScript(deadNames, bearGrowl)
  return close ? `${close} ${line}` : line
}
