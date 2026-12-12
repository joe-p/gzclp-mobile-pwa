import { parseRestTimer, REST_TIMER_KEY } from '../store/restTimer'
import type { RestTimerState } from '../store/restTimer'

export function loadRestTimer(now = Date.now()): RestTimerState | null {
  try {
    const stored = localStorage.getItem(REST_TIMER_KEY)
    if (!stored) return null
    return parseRestTimer(JSON.parse(stored), now)
  } catch {
    return null
  }
}

export function saveRestTimer(timer: RestTimerState): void {
  try {
    localStorage.setItem(REST_TIMER_KEY, JSON.stringify(timer))
  } catch {
    // ignore
  }
}

export function clearRestTimer(): void {
  try {
    localStorage.removeItem(REST_TIMER_KEY)
  } catch {
    // ignore
  }
}
