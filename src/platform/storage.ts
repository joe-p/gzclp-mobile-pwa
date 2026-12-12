import Storage from 'expo-sqlite/kv-store'
import type { AppData } from '../domain/types'
import { createInitialData } from '../store/defaults'
import { migrate, STORAGE_KEY } from '../store/storage'

/**
 * Loads the app synchronously so the reducer can initialize without a splash
 * gate. expo-sqlite's key-value store is a drop-in AsyncStorage replacement
 * that also exposes sync methods.
 */
export function loadData(): AppData {
  try {
    const stored = Storage.getItemSync(STORAGE_KEY)
    if (!stored) return createInitialData()
    return migrate(JSON.parse(stored)) ?? createInitialData()
  } catch {
    return createInitialData()
  }
}

export function saveData(data: AppData): void {
  try {
    Storage.setItemSync(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Storage can be full or unavailable; the app still works in memory.
  }
}

export function clearData(): void {
  try {
    Storage.removeItemSync(STORAGE_KEY)
  } catch {
    // ignore
  }
}
