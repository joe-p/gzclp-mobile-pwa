import type { AppData } from '../domain/types'
import { parseImportText, readImportUrl, serializeBackup } from '../store/storage'

/** Browser fallback used by the local visual preview; native uses the share sheet. */
export async function exportBackup(data: AppData): Promise<void> {
  const blob = new Blob([serializeBackup(data)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `gzclp-backup-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function pickBackupFile(): Promise<AppData | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json,.json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) {
        resolve(null)
        return
      }
      try {
        const parsed = parseImportText(await file.text())
        if (!parsed) throw new Error('That file is not a GZCLP backup.')
        resolve(parsed)
      } catch (error) {
        reject(error)
      }
    }
    input.oncancel = () => resolve(null)
    input.click()
  })
}

export function importBackupFromUrl(url: string): Promise<AppData> {
  return readImportUrl(url)
}
