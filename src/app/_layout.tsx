import { useEffect } from 'react'
import { DarkTheme, Stack, ThemeProvider } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { Platform } from 'react-native'
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { SummaryOverlay } from '../components/SummarySheet'
import { AppProvider } from '../store/AppProvider'
import { RestProvider } from '../store/RestProvider'
import { useApp } from '../store/context'
import { colors } from '../theme'

SplashScreen.preventAutoHideAsync().catch(() => {
  // The splash may already be gone during fast refresh.
})

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.bg,
    text: colors.text,
    border: colors.line,
    primary: colors.accent,
    notification: colors.miss,
  },
}

function SessionKeepAwake() {
  useEffect(() => {
    if (Platform.OS === 'web') return
    let mounted = true
    let activated = false
    const tag = 'gzclp-session'
    void activateKeepAwakeAsync(tag)
      .then(() => {
        activated = true
        // The session may have ended while the lock was being acquired.
        if (!mounted) void deactivateKeepAwake(tag).catch(() => {})
      })
      .catch(() => {
        // Keep-awake is best-effort; the session still works without it.
      })
    return () => {
      mounted = false
      if (activated) void deactivateKeepAwake(tag).catch(() => {})
    }
  }, [])
  return null
}

function RootNavigator() {
  const { data } = useApp()

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="onboarding"
          options={{ animation: 'fade', gestureEnabled: false }}
        />
      </Stack>
      {data.settings.setupComplete && data.activeSession && <SessionKeepAwake />}
      {data.settings.setupComplete && <SummaryOverlay />}
    </>
  )
}

export default function RootLayout() {
  useEffect(() => {
    void SplashScreen.hideAsync().catch(() => {})
  }, [])

  return (
    <SafeAreaProvider>
      <AppProvider>
        <RestProvider>
          <ThemeProvider value={navigationTheme}>
            <StatusBar style="light" />
            <RootNavigator />
          </ThemeProvider>
        </RestProvider>
      </AppProvider>
    </SafeAreaProvider>
  )
}
