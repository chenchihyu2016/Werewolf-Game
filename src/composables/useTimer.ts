import { computed, onScopeDispose, ref } from 'vue'

/** 發言計時器：支援倒數與正數兩種模式。 */
export function useTimer() {
  const seconds = ref(0)
  const running = ref(false)
  const mode = ref<'countdown' | 'stopwatch'>('countdown')
  let handle: ReturnType<typeof setInterval> | null = null

  const label = computed(() => {
    const s = Math.max(0, seconds.value)
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  })
  const low = computed(() => mode.value === 'countdown' && seconds.value <= 10)

  function tick() {
    if (mode.value === 'countdown') {
      seconds.value -= 1
      if (seconds.value <= 0) {
        seconds.value = 0
        stop()
      }
    } else {
      seconds.value += 1
    }
  }

  function start(from: number, m: 'countdown' | 'stopwatch' = 'countdown') {
    stop()
    mode.value = m
    seconds.value = from
    running.value = true
    handle = setInterval(tick, 1000)
  }

  function resume() {
    if (running.value) return
    running.value = true
    handle = setInterval(tick, 1000)
  }

  function stop() {
    if (handle) clearInterval(handle)
    handle = null
    running.value = false
  }

  function reset() {
    stop()
    seconds.value = 0
  }

  onScopeDispose(stop)

  return { seconds, running, label, low, mode, start, resume, stop, reset }
}
