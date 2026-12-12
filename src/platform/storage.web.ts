import type { AppData } from '../domain/types'
import { createInitialData } from '../store/defaults'
import { migrate, STORAGE_KEY } from '../store/storage'

/** Browser fallback used by the local visual preview; native uses SQLite. */
export function loadData(): AppData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return createInitialData()
    return migrate(JSON.parse(stored)) ?? createInitialData()
  } catch {
    return createInitialData()
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // ignore
  }
}

export function clearData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
