import { Redirect } from 'expo-router'
import { Tabs } from 'expo-router/js-tabs'
import { BottomNav } from '../../components/BottomNav'
import { useApp } from '../../store/context'
import { useTheme } from '../../theme/ThemeProvider'

export default function TabsLayout() {
  const { data } = useApp()
  const { colors } = useTheme()

  if (!data.settings.setupComplete) return <Redirect href="/onboarding" />

  return (
    <Tabs
      tabBar={(props) => <BottomNav {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Workout' }} />
      <Tabs.Screen name="overview" options={{ title: 'Overview' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  )
}
