import { onScopeDispose, ref } from 'vue'

type WakeLockSentinel = { release: () => Promise<void> }

/**
 * 防止螢幕自動鎖定。一局狼人殺中間法官常常好幾分鐘沒碰螢幕，
 * 鎖屏會直接中斷語音。
 */
export function useWakeLock() {
  const active = ref(false)
  let sentinel: WakeLockSentinel | null = null

  async function request() {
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

  async function release() {
    try {
      await sentinel?.release()
    } catch {
      /* noop */
    }
    sentinel = null
    active.value = false
  }

  onScopeDispose(() => {
    void release()
  })

  return { request, release, active }
}
