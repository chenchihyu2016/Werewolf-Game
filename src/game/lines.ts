import type { NightStepId } from './nightFlow'
import type { Msg } from './types'

const hasClose = (step: NightStepId | undefined) => !!step && step !== 'open' && step !== 'dawn'

export function nightScript(steps: NightStepId[], index: number): Msg {
  const prev = index > 0 ? steps[index - 1] : undefined
  return [...(hasClose(prev) ? [`step.close.${prev}`] : []), `step.open.${steps[index]}`]
}

export function dawnScript(deadNames: Msg[], bearGrowl: boolean | null = null): Msg {
  const deaths: Msg =
    deadNames.length === 0 ? 'dawn.peace' : { k: 'dawn.deaths', p: { names: deadNames } }
  if (bearGrowl === null) return deaths
  return [deaths, bearGrowl ? 'dawn.growl' : 'dawn.noGrowl']
}

export function dawnLine(
  steps: NightStepId[],
  deadNames: Msg[],
  bearGrowl: boolean | null = null,
): Msg {
  const prev = steps[steps.length - 2]
  const line = dawnScript(deadNames, bearGrowl)
  return hasClose(prev) ? [`step.close.${prev}`, line] : line
}
