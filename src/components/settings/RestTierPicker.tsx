import { Pressable, StyleSheet, View } from 'react-native'
import { TIERS } from '../../domain/program'
import { clampRestSeconds, MAX_REST_SECONDS, REST_STEP_SECONDS } from '../../domain/rest'
import type { RestByTier, RestRange, Tier } from '../../domain/types'
import { formatDuration } from '../../domain/units'
import { colors, radius, spacing } from '../../theme'
import { AppText } from '../ui/AppText'

const TIER_LABELS: Record<Tier, string> = {
  T1: 'T1 · main lifts',
  T2: 'T2 · secondary lifts',
  T3: 'T3 · accessories',
}

interface RestTierPickerProps {
  value: RestByTier
  onChange: (tier: Tier, range: RestRange) => void
}

function StepperButton({
  label,
  accessibilityLabel,
  disabled,
  onPress,
}: {
  label: string
  accessibilityLabel: string
  disabled: boolean
  onPress: () => void
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.stepButton,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <AppText style={styles.stepGlyph}>{label}</AppText>
    </Pressable>
  )
}

function DurationStepper({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (seconds: number) => void
}) {
  return (
    <View style={styles.rangeField}>
      <AppText variant="caption" tone="dim" style={styles.caption}>
        {label}
      </AppText>
      <View style={styles.stepper}>
        <StepperButton
          label="−"
          accessibilityLabel={`Decrease ${label.toLowerCase()} rest`}
          disabled={value <= 0}
          onPress={() => onChange(value - REST_STEP_SECONDS)}
        />
        <AppText variant="small" style={styles.duration}>
          {formatDuration(value)}
        </AppText>
        <StepperButton
          label="+"
          accessibilityLabel={`Increase ${label.toLowerCase()} rest`}
          disabled={value >= MAX_REST_SECONDS}
          onPress={() => onChange(value + REST_STEP_SECONDS)}
        />
      </View>
    </View>
  )
}

export function RestTierPicker({ value, onChange }: RestTierPickerProps) {
  return (
    <View style={styles.list}>
      {TIERS.map((tier) => {
        const range = value[tier]
        const setMin = (seconds: number) => {
          const min = clampRestSeconds(seconds)
          // Raising the minimum past the maximum pushes the maximum along with it.
          onChange(tier, { min, max: Math.max(min, range.max) })
        }
        const setMax = (seconds: number) => {
          const max = clampRestSeconds(seconds)
          // Lowering the maximum below the minimum pulls the minimum down too.
          onChange(tier, { min: Math.min(range.min, max), max })
        }

        return (
          <View style={styles.tier} key={tier}>
            <AppText variant="small" style={styles.tierLabel}>
              {TIER_LABELS[tier]}
            </AppText>
            <View style={styles.rangeRow}>
              <DurationStepper label="Min" value={range.min} onChange={setMin} />
              <AppText variant="small" tone="dim" style={styles.sep}>
                –
              </AppText>
              <DurationStepper label="Max" value={range.max} onChange={setMax} />
            </View>
            <AppText variant="tiny" tone="dim" style={styles.hint}>
              Ready at {formatDuration(range.min)} · warning at {formatDuration(range.max)}
            </AppText>
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
  },
  tier: {
    gap: 6,
  },
  tierLabel: {
    fontWeight: '700',
    fontSize: 13.5,
  },
  rangeRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  sep: {
    paddingBottom: 7,
  },
  rangeField: {
    flex: 1,
    gap: 4,
  },
  caption: {
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 38,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    backgroundColor: colors.surface3,
    overflow: 'hidden',
  },
  stepButton: {
    width: 34,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepGlyph: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 20,
  },
  duration: {
    flex: 1,
    textAlign: 'center',
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  hint: {
    lineHeight: 15,
  },
  pressed: {
    opacity: 0.6,
  },
  disabled: {
    opacity: 0.35,
  },
})
