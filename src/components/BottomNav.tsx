import type { ReactElement } from 'react'
import type { BottomTabBarProps } from 'expo-router/js-tabs'
import { Pressable, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, maxContentWidth } from '../theme'
import { AppText } from './ui/AppText'
import { DumbbellIcon, HistoryIcon, OverviewIcon, SettingsIcon } from './icons'
import type { IconProps } from './icons'

interface TabMeta {
  label: string
  Icon: (props: IconProps) => ReactElement
}

const TABS: Record<string, TabMeta> = {
  index: { label: 'Workout', Icon: DumbbellIcon },
  overview: { label: 'Overview', Icon: OverviewIcon },
  history: { label: 'History', Icon: HistoryIcon },
  settings: { label: 'Settings', Icon: SettingsIcon },
}

export function BottomNav({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.dock, { paddingBottom: insets.bottom }]}>
      <View style={styles.nav}>
        {state.routes.map((route, index) => {
          const meta = TABS[route.name]
          if (!meta) return null
          const focused = state.index === index
          const color = focused ? colors.accent : colors.dim
          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            })
            if (!focused && !event.defaultPrevented) navigateToTab(route.key)
          }

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityLabel={meta.label}
              accessibilityState={{ selected: focused }}
              onPress={onPress}
              style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            >
              <meta.Icon size={22} color={color} />
              <AppText
                variant="caption"
                style={[styles.label, { color }]}
                numberOfLines={1}
              >
                {meta.label}
              </AppText>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  dock: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.navBackdrop,
  },
  nav: {
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
  },
  button: {
    flex: 1,
    minHeight: 56,
    paddingTop: 6,
    paddingBottom: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  label: {
    fontSize: 9.5,
    letterSpacing: 0.2,
    fontWeight: '700',
    textTransform: 'none',
  },
  pressed: {
    opacity: 0.65,
  },
})
