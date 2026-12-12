import { Pressable, View, StyleSheet } from 'react-native'
import type { WarmupRecord } from '../domain/types'
import { formatWeight } from '../domain/units'
import { radius, spacing, useStyles, useTheme } from '../theme'
import type { Colors } from '../theme'
import { CheckIcon } from './icons'
import { AppText } from './ui/AppText'

interface WarmupRowProps {
  index: number
  warmup: WarmupRecord
  onToggle: (warmupIndex: number, completed: boolean) => void
}

/** A warmup set, rendered in the same row shape as a work set. */
export function WarmupRow({ index, warmup, onToggle }: WarmupRowProps) {
  const number = index + 1
  const styles = useStyles(createStyles)
  const { colors } = useTheme()
  const done = warmup.completed

  return (
    <View style={[styles.row, done && styles.done]}>
      <View style={styles.line}>
        <AppText variant="small" style={styles.label}>
          Warmup {number}
        </AppText>
        <AppText variant="small" tone="muted" style={styles.target}>
          {formatWeight(warmup.weight)} lb × {warmup.reps}
        </AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${done ? 'Unmark' : 'Mark'} warmup ${number}: ${formatWeight(
          warmup.weight,
        )} lb for ${warmup.reps} reps`}
        accessibilityState={{ checked: done }}
        onPress={() => onToggle(index, !done)}
        style={({ pressed }) => [styles.mark, done && styles.markDone, pressed && styles.pressed]}
      >
        {done && <CheckIcon size={16} color={colors.accent} />}
      </Pressable>
    </View>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.md,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
  },
  done: {
    backgroundColor: colors.accentSoft,
  },
  line: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'baseline' as const,
    flexWrap: 'wrap' as const,
    gap: 8,
  },
  label: {
    fontWeight: '500' as const,
  },
  target: {
    fontVariant: ['tabular-nums' as const],
  },
  mark: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderWidth: 1.5,
    borderColor: colors.lineStrong,
    backgroundColor: 'transparent',
  },
  markDone: {
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.5,
  },
})
