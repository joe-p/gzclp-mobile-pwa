import * as DocumentPicker from 'expo-document-picker'
import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { Platform } from 'react-native'
import type { AppData } from '../domain/types'
import { parseImportText, readImportUrl, serializeBackup } from '../store/storage'

const DOCUMENT_TYPES = Platform.OS === 'ios' ? ['public.json'] : ['application/json']

function backupFilename(): string {
  return `gzclp-backup-${new Date().toISOString().slice(0, 10)}.json`
}

/** Writes a backup to cache and opens the system share sheet. */
export async function exportBackup(data: AppData): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Sharing is not available on this device.')
  }

  const file = new File(Paths.cache, backupFilename())
  file.create({ overwrite: true })
  await file.write(serializeBackup(data))
  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Export GZCLP backup',
    UTI: 'public.json',
  })
}

/** Opens the document picker and parses the chosen backup. Null means cancelled. */
export async function pickBackupFile(): Promise<AppData | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: DOCUMENT_TYPES,
    copyToCacheDirectory: true,
    multiple: false,
  })
  if (result.canceled) return null

  const asset = result.assets?.[0]
  if (!asset) return null

  const text = await new File(asset.uri).text()
  const data = parseImportText(text)
  if (!data) throw new Error('That file is not a GZCLP backup.')
  return data
}

/** Fetches a backup over HTTP(S). The same JSON format the PWA exported. */
export function importBackupFromUrl(url: string): Promise<AppData> {
  return readImportUrl(url)
}
