import * as Haptics from 'expo-haptics'
import { Platform } from 'react-native'

function run(action: () => Promise<void>): void {
  if (Platform.OS === 'web') return
  void action().catch(() => {
    // Haptics are best-effort; a device may not support them.
  })
}

export function hapticTap(): void {
  run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
}

export function hapticSuccess(): void {
  run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
}

export function hapticWarning(): void {
  run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning))
}

export function hapticSelection(): void {
  run(() => Haptics.selectionAsync())
}
