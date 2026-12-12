import { StyleSheet, View } from 'react-native'
import { computePlateLoad, isBarbellLift } from '../domain/plates'
import type { LiftId } from '../domain/types'
import { formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { plateChipVisual, radius } from '../theme'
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

  if (!isBarbellLift(data.lifts[liftId])) return null

  const load = computePlateLoad(weight, data.settings.plates)

  return (
    <View
      accessibilityLabel={`Plates per side for ${name}`}
      style={styles.wrap}
    >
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
        <AppText variant="tiny" style={styles.warn}>
          Short {formatWeight(load.shortPerSide * 2)} lb
        </AppText>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 5,
    marginTop: 7,
  },
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
  },
  chip: {
    minWidth: 24,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: radius.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 9.5,
    lineHeight: 12,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  note: {
    fontWeight: '600',
    fontSize: 10.5,
  },
  warn: {
    color: '#ffc46b',
    fontWeight: '700',
    fontSize: 10.5,
  },
})
