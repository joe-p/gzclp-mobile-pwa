import { StyleSheet, View } from 'react-native'
import type { WarmupRecord } from '../domain/types'
import { formatWeight } from '../domain/units'
import { colors, radius, spacing } from '../theme'
import { CheckIcon } from './icons'
import { AppText } from './ui/AppText'
import { Button } from './ui/Button'

interface WarmupRowProps {
  index: number
  warmup: WarmupRecord
  onToggle: (warmupIndex: number, completed: boolean) => void
}

/** A warmup set, rendered in the same row shape as a work set. */
export function WarmupRow({ index, warmup, onToggle }: WarmupRowProps) {
  const number = index + 1

  return (
    <View style={[styles.row, warmup.completed && styles.done]}>
      <View style={styles.line}>
        <AppText variant="small" tone={warmup.completed ? 'ok' : 'muted'} style={styles.label}>
          Warmup {number}
        </AppText>
        <AppText variant="small" tone="muted" style={styles.target}>
          {formatWeight(warmup.weight)} lb × {warmup.reps} reps
        </AppText>
      </View>
      <View style={styles.action}>
        <Button
          variant="ghost"
          compact
          icon={<CheckIcon size={18} color={warmup.completed ? colors.ok : colors.muted} />}
          accessibilityLabel={`${warmup.completed ? 'Unmark' : 'Mark'} warmup ${number}: ${formatWeight(
            warmup.weight,
          )} lb for ${warmup.reps} reps`}
          onPress={() => onToggle(index, !warmup.completed)}
          style={styles.mark}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
  },
  done: {
    borderColor: 'rgba(94, 224, 138, 0.24)',
  },
  line: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 8,
  },
  label: {
    fontWeight: '700',
  },
  target: {
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  action: {
    width: 64,
    flexShrink: 0,
  },
  mark: {
    width: '100%',
    minHeight: 42,
    paddingHorizontal: 0,
  },
})
