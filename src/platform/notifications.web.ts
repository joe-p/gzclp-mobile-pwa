export async function configureNotifications(): Promise<void> {
  // Notifications are native-only.
}

export async function ensureNotificationPermission(): Promise<boolean> {
  return false
}

export async function scheduleRestAlerts(): Promise<string[]> {
  return []
}

export async function cancelRestAlerts(): Promise<void> {
  // no-op
}

export async function clearScheduledRestAlerts(): Promise<void> {
  // no-op
}
