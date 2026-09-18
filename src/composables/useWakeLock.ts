import { onScopeDispose, ref } from 'vue'

type WakeLockSentinel = { release: () => Promise<void> }

export function useWakeLock() {
  const active = ref(false)
  let sentinel: WakeLockSentinel | null = null
  let wanted = false

  async function acquire() {
    const nav = navigator as Navigator & {
      wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinel> }
    }
    if (!nav.wakeLock) return
    try {
      sentinel = await nav.wakeLock.request('screen')
      active.value = true
    } catch {
      active.value = false
    }
  }

  async function request() {
    wanted = true
    await acquire()
  }

  async function release() {
    wanted = false
    try {
      await sentinel?.release()
    } catch {}
    sentinel = null
    active.value = false
  }

  // The spec drops the lock whenever the document is hidden, and never restores it.
  // Without this the screen sleeps once mid-game and stays sleepy for the rest of it.
  const onVisibility = () => {
    if (wanted && document.visibilityState === 'visible') void acquire()
  }
  document.addEventListener('visibilitychange', onVisibility)

  onScopeDispose(() => {
    document.removeEventListener('visibilitychange', onVisibility)
    void release()
  })

  return { request, release, active }
}
