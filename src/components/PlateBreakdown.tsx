import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { computePlateLoad, isBarbellLift } from '../domain/plates'
import type { LiftId } from '../domain/types'
import { formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { colors, plateVisual, radius, spacing } from '../theme'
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

  const context =
    (liftName || repsLabel || setLabel) && (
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
        <AppText variant="caption" tone="muted" style={styles.title}>
          Up next
        </AppText>
        <AppText variant="number" style={styles.total}>
          {formatWeight(displayWeight)}{' '}
          <AppText variant="tiny" tone="muted">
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
        <AppText variant="tiny" style={styles.warn}>
          Short {formatWeight(load.shortPerSide * 2)} lb — closest load is{' '}
          {formatWeight(load.loadedWeight)} lb.
        </AppText>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  load: {
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: 'rgba(255,255,255,0.025)',
  },
  short: {
    borderColor: 'rgba(255, 196, 107, 0.32)',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    fontSize: 9.5,
    letterSpacing: 1,
  },
  total: {
    fontSize: 19,
    lineHeight: 22,
  },
  nextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: 6,
  },
  context: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 7,
    flex: 1,
    minWidth: 120,
  },
  contextLift: {
    fontWeight: '800',
    fontSize: 13.5,
    lineHeight: 18,
  },
  contextMeta: {
    fontWeight: '700',
    fontSize: 10.5,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginLeft: 'auto',
  },
  stack: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 5,
    minHeight: 46,
    marginTop: 10,
    marginBottom: 8,
  },
  plate: {
    width: 34,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 1,
    shadowOffset: { width: 0, height: 3 },
  },
  plateText: {
    fontSize: 9.5,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  detail: {
    fontSize: 11,
    lineHeight: 16,
  },
  strong: {
    fontWeight: '800',
    color: colors.text,
  },
  warn: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: '700',
    color: '#ffc46b',
  },
})
