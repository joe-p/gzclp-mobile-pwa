import { View, StyleSheet } from 'react-native'
import { computePlateLoad, isBarbellLift } from '../domain/plates'
import type { LiftId } from '../domain/types'
import { formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { plateChipVisual, radius, useStyles } from '../theme'
import type { Colors } from '../theme'
import { AppText } from './ui/AppText'

interface PlateChipsProps {
  liftId: LiftId
  weight: number
  name: string
}

/**
 * Compact "plates per side" row for weight previews. Machine/accessory lifts
 * render nothing.
 */
export function PlateChips({ liftId, weight, name }: PlateChipsProps) {
  const { data } = useApp()
  const styles = useStyles(createStyles)

  if (!isBarbellLift(data.lifts[liftId])) return null

  const load = computePlateLoad(weight, data.settings.plates)

  return (
    <View accessibilityLabel={`Plates per side for ${name}`} style={styles.wrap}>
      {load.belowBar ? (
        <AppText variant="tiny" tone="dim" style={styles.note}>
          Lighter than bar
        </AppText>
      ) : load.perSide.length === 0 ? (
        <AppText variant="tiny" tone="dim" style={styles.note}>
          Empty bar
        </AppText>
      ) : (
        <View style={styles.list}>
          {load.perSide.map((size, index) => {
            const visual = plateChipVisual(size)
            return (
              <View
                key={`${size}-${index}`}
                style={[styles.chip, { backgroundColor: visual.background }]}
              >
                <AppText style={[styles.chipText, { color: visual.color }]}>
                  {formatWeight(size)}
                </AppText>
              </View>
            )
          })}
        </View>
      )}
      {!load.exact && !load.belowBar && (
        <AppText variant="tiny" tone="short" style={styles.warn}>
          Short {formatWeight(load.shortPerSide * 2)} lb
        </AppText>
      )}
    </View>
  )
}

const createStyles = (_colors: Colors) => StyleSheet.create({
  wrap: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    alignItems: 'center' as const,
    justifyContent: 'flex-end' as const,
    gap: 5,
    marginTop: 7,
  },
  list: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    alignItems: 'center' as const,
    gap: 4,
  },
  chip: {
    minWidth: 24,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: radius.xs,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  chipText: {
    fontSize: 10,
    lineHeight: 12,
    textAlign: 'center' as const,
    fontWeight: '600' as const,
    fontVariant: ['tabular-nums' as const],
    includeFontPadding: false,
  },
  note: {
    fontWeight: '500' as const,
    fontSize: 11,
  },
  warn: {
    fontWeight: '600' as const,
    fontSize: 11,
  },
})
