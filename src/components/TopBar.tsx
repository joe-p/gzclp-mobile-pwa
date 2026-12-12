import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { programDays } from '../domain/program'
import { useApp } from '../store/context'
import { colors, maxContentWidth, radius, spacing } from '../theme'
import { AppText } from './ui/AppText'

export function TopBar() {
  const { data } = useApp()
  const insets = useSafeAreaInsets()
  const active = data.activeSession
  const days = programDays(data.t3ByDay)
  const next = days[data.nextDayIndex] ?? days[0]

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 10 }]}>
      <View style={styles.bar}>
        <View style={styles.brand}>
          <View style={styles.mark}>
            <AppText style={styles.markText}>GZ</AppText>
          </View>
          <View style={styles.brandText}>
            <AppText style={styles.brandName}>GZCLP</AppText>
            <AppText variant="tiny" tone="dim" style={styles.brandSub}>
              Linear progression
            </AppText>
          </View>
        </View>

        <View style={[styles.pill, active && styles.pillLive]}>
          <View style={[styles.dot, active && styles.dotLive]} />
          <AppText variant="tiny" tone={active ? 'accent' : 'muted'} style={styles.pillText}>
            {active ? `Day ${active.dayId}` : `Next ${next.label}`}
          </AppText>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.bg,
  },
  bar: {
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  mark: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  markText: {
    color: colors.accentInk,
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: -0.4,
  },
  brandText: {
    gap: 1,
  },
  brandName: {
    fontWeight: '900',
    fontSize: 15,
    letterSpacing: -0.2,
    lineHeight: 18,
  },
  brandSub: {
    lineHeight: 13,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface2,
  },
  pillLive: {
    borderColor: 'rgba(201, 247, 92, 0.28)',
    backgroundColor: 'rgba(201, 247, 92, 0.08)',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.dim,
  },
  dotLive: {
    backgroundColor: colors.accent,
  },
  pillText: {
    fontWeight: '800',
    letterSpacing: 0.3,
  },
})
