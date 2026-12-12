import type { ReactElement } from 'react'
import type { BottomTabBarProps } from 'expo-router/js-tabs'
import { Pressable, View, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { hairline, maxContentWidth, useStyles, useTheme } from '../theme'
import type { Colors } from '../theme'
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
  const styles = useStyles(createStyles)
  const { colors } = useTheme()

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
              <meta.Icon size={24} color={color} />
              <AppText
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

const createStyles = (colors: Colors) => StyleSheet.create({
  dock: {
    borderTopWidth: hairline,
    borderTopColor: colors.line,
    backgroundColor: colors.navBackdrop,
  },
  nav: {
    width: '100%' as const,
    maxWidth: maxContentWidth,
    alignSelf: 'center' as const,
    flexDirection: 'row' as const,
  },
  button: {
    flex: 1,
    minHeight: 49,
    paddingTop: 6,
    paddingBottom: 3,
    paddingHorizontal: 4,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 2,
  },
  label: {
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '500' as const,
    letterSpacing: 0.1,
  },
  pressed: {
    opacity: 0.5,
  },
})
