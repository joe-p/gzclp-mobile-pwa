import Storage from 'expo-sqlite/kv-store'
import { parseRestTimer, REST_TIMER_KEY } from '../store/restTimer'
import type { RestTimerState } from '../store/restTimer'

/** Rest is throwaway UI state, so it lives in its own key and never in backups. */
export function loadRestTimer(now = Date.now()): RestTimerState | null {
  try {
    const stored = Storage.getItemSync(REST_TIMER_KEY)
    if (!stored) return null
    return parseRestTimer(JSON.parse(stored), now)
  } catch {
    return null
  }
}

export function saveRestTimer(timer: RestTimerState): void {
  try {
    Storage.setItemSync(REST_TIMER_KEY, JSON.stringify(timer))
  } catch {
    // The timer still runs in memory.
  }
}

export function clearRestTimer(): void {
  try {
    Storage.removeItemSync(REST_TIMER_KEY)
  } catch {
    // ignore
  }
}
