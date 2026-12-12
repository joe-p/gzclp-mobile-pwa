import type { ReactNode } from 'react'
import { View, StyleSheet } from 'react-native'
import { computePlateLoad, isBarbellLift } from '../domain/plates'
import type { LiftId } from '../domain/types'
import { formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { plateVisual, radius, spacing, useStyles } from '../theme'
import type { Colors } from '../theme'
import { AppText } from './ui/AppText'

interface PlateBreakdownProps {
  liftId: LiftId
  weight: number
  loaded?: readonly number[]
  liftName?: string
  repsLabel?: string
  setLabel?: string
  actions?: ReactNode
}

/** Shows exactly which plates to slide on each side for the working weight. */
export function PlateBreakdown({
  liftId,
  weight,
  loaded,
  liftName,
  repsLabel,
  setLabel,
  actions,
}: PlateBreakdownProps) {
  const { data } = useApp()
  const styles = useStyles(createStyles)

  const context = (liftName || repsLabel || setLabel) && (
    <View style={styles.context}>
      {liftName && (
        <AppText variant="small" style={styles.contextLift} numberOfLines={1}>
          {liftName}
        </AppText>
      )}
      {repsLabel && (
        <AppText variant="tiny" tone="muted" style={styles.contextMeta}>
          {repsLabel}
        </AppText>
      )}
      {setLabel && (
        <AppText variant="tiny" tone="dim" style={styles.contextMeta}>
          {setLabel}
        </AppText>
      )}
    </View>
  )

  const nextRow = (context || actions) && (
    <View style={styles.nextRow}>
      {context}
      {actions && <View style={styles.actions}>{actions}</View>}
    </View>
  )

  if (!isBarbellLift(data.lifts[liftId])) {
    return (
      <View style={styles.load}>
        <AppText variant="caption" tone="muted" style={styles.title}>
          No bar
        </AppText>
        {nextRow}
        <AppText variant="tiny" tone="muted" style={styles.detail}>
          Set the weight directly — no plate math for this accessory.
        </AppText>
      </View>
    )
  }

  const load = computePlateLoad(weight, data.settings.plates, { loaded })
  const displayWeight = load.belowBar ? weight : load.loadedWeight

  return (
    <View style={[styles.load, !load.exact && styles.short]}>
      <View style={styles.head}>
        <AppText variant="eyebrow" tone="muted">
          Up next
        </AppText>
        <AppText variant="number" style={styles.total}>
          {formatWeight(displayWeight)}{' '}
          <AppText variant="small" tone="muted">
            lb
          </AppText>
        </AppText>
      </View>

      {nextRow}

      {load.belowBar ? (
        <AppText variant="tiny" tone="muted" style={styles.detail}>
          <AppText variant="tiny" style={styles.strong}>
            {formatWeight(weight)} lb
          </AppText>{' '}
          is lighter than your {formatWeight(load.bar)} lb bar — use a lighter bar or dumbbells.
        </AppText>
      ) : load.perSide.length === 0 ? (
        <AppText variant="tiny" tone="muted" style={styles.detail}>
          Empty bar · {formatWeight(load.bar)} lb
        </AppText>
      ) : (
        <>
          <View style={styles.stack}>
            {load.perSide.map((size, index) => {
              const visual = plateVisual(size)
              return (
                <View
                  key={`${size}-${index}`}
                  style={[
                    styles.plate,
                    { backgroundColor: visual.background, height: visual.height },
                  ]}
                >
                  <AppText style={[styles.plateText, { color: visual.color }]}>
                    {formatWeight(size)}
                  </AppText>
                </View>
              )
            })}
          </View>
          <AppText variant="tiny" tone="muted" style={styles.detail}>
            <AppText variant="tiny" style={styles.strong}>
              Per side:
            </AppText>{' '}
            {load.perSide.map(formatWeight).join(' + ')} lb · bar {formatWeight(load.bar)} lb
          </AppText>
        </>
      )}

      {!load.exact && !load.belowBar && (
        <AppText variant="tiny" tone="short" style={styles.warn}>
          Short {formatWeight(load.shortPerSide * 2)} lb — closest load is{' '}
          {formatWeight(load.loadedWeight)} lb.
        </AppText>
      )}
    </View>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  load: {
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  short: {
    borderWidth: 1,
    borderColor: colors.short,
  },
  head: {
    flexDirection: 'row' as const,
    alignItems: 'baseline' as const,
    justifyContent: 'space-between' as const,
    gap: spacing.sm,
  },
  title: {
    fontSize: 13,
  },
  total: {
    fontSize: 20,
    lineHeight: 24,
  },
  nextRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    flexWrap: 'wrap' as const,
    gap: spacing.sm,
    marginTop: 6,
  },
  context: {
    flexDirection: 'row' as const,
    alignItems: 'baseline' as const,
    flexWrap: 'wrap' as const,
    gap: 7,
    flex: 1,
    minWidth: 120,
  },
  contextLift: {
    fontWeight: '600' as const,
  },
  contextMeta: {
    fontWeight: '500' as const,
  },
  actions: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.sm,
    marginLeft: 'auto' as const,
  },
  stack: {
    flexDirection: 'row' as const,
    alignItems: 'flex-end' as const,
    gap: 5,
    minHeight: 46,
    marginTop: 10,
    marginBottom: 8,
  },
  plate: {
    width: 34,
    borderRadius: 5,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 1,
    shadowOffset: { width: 0, height: 2 },
  },
  plateText: {
    fontSize: 10,
    lineHeight: 12,
    textAlign: 'center' as const,
    fontWeight: '600' as const,
    fontVariant: ['tabular-nums' as const],
    includeFontPadding: false,
  },
  detail: {
    fontSize: 12,
    lineHeight: 16,
  },
  strong: {
    fontWeight: '600' as const,
    color: colors.text,
  },
  warn: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600' as const,
  },
})
