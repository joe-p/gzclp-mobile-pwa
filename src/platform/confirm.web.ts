import type { ConfirmOptions } from './confirm'

export function confirmAction({
  title,
  message,
  confirmLabel = 'OK',
  cancelLabel = 'Cancel',
}: ConfirmOptions): Promise<boolean> {
  return Promise.resolve(window.confirm([title, message, `${cancelLabel} / ${confirmLabel}`].filter(Boolean).join('\n\n')))
}

export function notify(title: string, message?: string): void {
  window.alert([title, message].filter(Boolean).join('\n\n'))
}
