import { View, StyleSheet } from 'react-native'
import {
  MAX_PLATE_PAIRS,
  STANDARD_PLATE_SIZES,
  normalizePlateInventory,
  pairsFor,
  totalPlateWeight,
  withPairs,
} from '../../domain/plates'
import type { PlateInventory } from '../../domain/types'
import { formatWeight } from '../../domain/units'
import { hairline, plateVisual, spacing, useStyles } from '../../theme'
import type { Colors } from '../../theme'
import { AppText } from '../ui/AppText'
import { PairStepper, WeightInput } from '../ui/Steppers'

interface PlateInventoryEditorProps {
  value: PlateInventory
  onChange: (value: PlateInventory) => void
}

/**
 * Bar weight plus a pairs stepper for every standard plate size. Pair counts
 * (not individual plates) match how people think about a rack, and 0 means
 * "I don't have these".
 */
export function PlateInventoryEditor({ value, onChange }: PlateInventoryEditorProps) {
  const styles = useStyles(createStyles)
  const inventory = normalizePlateInventory(value)
  const total = totalPlateWeight(inventory)

  const setPairs = (size: number, pairs: number) => {
    onChange(withPairs(inventory, size, pairs))
  }

  return (
    <View style={styles.editor}>
      <View style={styles.barRow}>
        <View style={styles.barLabel}>
          <AppText variant="small" style={styles.barTitle}>
            Bar weight
          </AppText>
          <AppText variant="tiny" tone="muted">
            Used for every barbell lift
          </AppText>
        </View>
        <WeightInput
          value={inventory.bar}
          label="Bar weight"
          step={5}
          onChange={(bar) => onChange(normalizePlateInventory({ ...inventory, bar }))}
        />
      </View>

      <View style={styles.list}>
        {STANDARD_PLATE_SIZES.map((size) => {
          const pairs = pairsFor(inventory, size)
          const visual = plateVisual(size)
          return (
            <View key={size} style={[styles.row, pairs === 0 && styles.rowEmpty]}>
              <View style={[styles.swatch, { backgroundColor: visual.background }]}>
                <AppText style={[styles.swatchText, { color: visual.color }]}>
                  {formatWeight(size)}
                </AppText>
              </View>
              <View style={styles.rowText}>
                <AppText variant="small" style={styles.rowTitle}>
                  {formatWeight(size)} lb
                </AppText>
                <AppText variant="tiny" tone="muted">
                  {pairs === 0
                    ? 'none'
                    : `${pairs} pair${pairs === 1 ? '' : 's'} · ${pairs * 2} plates`}
                </AppText>
              </View>
              <PairStepper
                value={pairs}
                onChange={(next) => setPairs(size, next)}
                max={MAX_PLATE_PAIRS}
                label={`${formatWeight(size)} pound plates`}
              />
            </View>
          )
        })}
      </View>

      <AppText variant="tiny" tone="muted">
        You own {formatWeight(total)} lb of plates
        {inventory.bar > 0 ? ` plus a ${formatWeight(inventory.bar)} lb bar.` : '.'}
      </AppText>
    </View>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  editor: {
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: hairline,
    borderBottomColor: colors.line,
  },
  barLabel: {
    flex: 1,
    gap: 1,
  },
  barTitle: {
    fontWeight: '500',
    fontSize: 14.5,
  },
  list: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowEmpty: {
    opacity: 0.55,
  },
  swatch: {
    width: 38,
    height: 32,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchText: {
    fontSize: 10,
    lineHeight: 12,
    textAlign: 'center',
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  rowTitle: {
    fontWeight: '500',
    fontSize: 14.5,
  },
})
