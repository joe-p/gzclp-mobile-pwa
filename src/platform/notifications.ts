import * as Notifications from 'expo-notifications'
import { AppState, Platform } from 'react-native'
import { NOTIFICATION_ACCENT } from '../theme'

const CHANNEL_ID = 'rest'
const REST_KIND = 'gzclp-rest'

Notifications.setNotificationHandler({
  handleNotification: async () => {
    // The in-app rest bar already buzzes and shows the countdown, so a
    // foreground notification would only duplicate it. Keep it quiet but
    // visible in the notification list.
    const foreground = AppState.currentState === 'active'
    return {
      shouldShowBanner: !foreground,
      shouldShowList: true,
      shouldPlaySound: !foreground,
      shouldSetBadge: false,
    }
  },
})

let configured = false

/** Sets up the Android channel once. Safe to call repeatedly. */
export async function configureNotifications(): Promise<void> {
  if (configured) return
  configured = true

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Rest timer',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 180, 80, 180],
        lightColor: NOTIFICATION_ACCENT,
        sound: 'default',
      })
    }
  } catch {
    // Expo Go or a denied channel should not break logging sets.
  }
}

export async function ensureNotificationPermission(): Promise<boolean> {
  try {
    const current = await Notifications.getPermissionsAsync()
    if (current.granted) return true
    const requested = await Notifications.requestPermissionsAsync()
    return requested.granted
  } catch {
    return false
  }
}

export interface RestAlertTimes {
  startedAt: number
  min: number
  max: number
}

/**
 * Schedules local notifications for "rest ready" and "max rest". Returns the
 * identifiers so the caller can cancel them when rest is skipped.
 */
export async function scheduleRestAlerts({
  startedAt,
  min,
  max,
}: RestAlertTimes): Promise<string[]> {
  await configureNotifications()
  if (!(await ensureNotificationPermission())) return []

  const ids: string[] = []
  const now = Date.now()
  const alerts: Array<{ at: number; title: string; body: string; kind: string }> = []

  const readyAt = startedAt + min * 1000
  const maxAt = startedAt + max * 1000
  if (readyAt > now + 750) {
    alerts.push({
      at: readyAt,
      title: 'Rest ready',
      body: 'Minimum rest is done. Start the next set when you are ready.',
      kind: `${REST_KIND}-min`,
    })
  }
  if (maxAt > now + 750 && maxAt !== readyAt) {
    alerts.push({
      at: maxAt,
      title: 'Max rest reached',
      body: 'You have rested longer than the target. Time for the next set.',
      kind: `${REST_KIND}-max`,
    })
  }

  for (const alert of alerts) {
    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: alert.title,
          body: alert.body,
          sound: true,
          data: { kind: alert.kind },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(alert.at),
          channelId: CHANNEL_ID,
        },
      })
      ids.push(id)
    } catch {
      // If scheduling fails, foreground haptics still work.
    }
  }

  return ids
}

export async function cancelRestAlerts(ids: readonly string[]): Promise<void> {
  await Promise.all(
    ids.map((id) =>
      Notifications.cancelScheduledNotificationAsync(id).catch(() => {
        // Already delivered or removed.
      }),
    ),
  )
}

/** Clears any rest alerts left over from a previous app process. */
export async function clearScheduledRestAlerts(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync()
  } catch {
    // ignore
  }
}
