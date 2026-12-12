import { useState } from 'react'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { colors, radius } from '../../theme'
import { AppText } from './AppText'

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function digits(text: string): string {
  return text.replace(/[^0-9]/g, '')
}

interface StepperButtonProps {
  label: string
  accessibilityLabel: string
  disabled?: boolean
  onPress: () => void
  compact?: boolean
  joined?: boolean
}

function StepperButton({
  label,
  accessibilityLabel,
  disabled,
  onPress,
  compact,
  joined = false,
}: StepperButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.stepButton,
        compact && styles.stepButtonCompact,
        joined && styles.joinedButton,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <AppText style={styles.stepGlyph}>{label}</AppText>
    </Pressable>
  )
}

export interface RepStepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  disabled?: boolean
  compact?: boolean
  accessibilityLabel?: string
  style?: StyleProp<ViewStyle>
}

/** Integer reps stepper used for work sets, warmups, and the pinned log card. */
export function RepStepper({
  value,
  onChange,
  min = 0,
  max = 99,
  disabled = false,
  compact = false,
  accessibilityLabel = 'Reps',
  style,
}: RepStepperProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const shown = draft ?? String(value)

  const commit = (text: string) => {
    const parsed = text.trim() === '' ? min : Number(digits(text))
    const next = clamp(Number.isFinite(parsed) ? Math.round(parsed) : value, min, max)
    setDraft(null)
    onChange(next)
  }

  const bump = (delta: number) => {
    setDraft(null)
    onChange(clamp(value + delta, min, max))
  }

  return (
    <View style={[styles.stepper, compact && styles.stepperCompact, disabled && styles.disabled, style]}>
      <StepperButton
        label="−"
        accessibilityLabel={`Decrease ${accessibilityLabel.toLowerCase()}`}
        disabled={disabled || value <= min}
        onPress={() => bump(-1)}
        compact={compact}
        joined
      />
      <TextInput
        accessibilityLabel={accessibilityLabel}
        editable={!disabled}
        keyboardType="number-pad"
        selectTextOnFocus
        value={shown}
        onChangeText={(text) => {
          const next = digits(text).slice(0, 2)
          setDraft(next)
          if (next !== '') onChange(clamp(Number(next), min, max))
        }}
        onBlur={() => commit(shown)}
        style={[styles.repInput, compact && styles.repInputCompact, disabled && styles.disabledText]}
      />
      <StepperButton
        label="+"
        accessibilityLabel={`Increase ${accessibilityLabel.toLowerCase()}`}
        disabled={disabled || value >= max}
        onPress={() => bump(1)}
        compact={compact}
        joined
      />
    </View>
  )
}

export interface WeightInputProps {
  value: number
  onChange: (value: number) => void
  label: string
  min?: number
  step?: number
  compact?: boolean
  style?: StyleProp<ViewStyle>
}

/** Weight entry with a ± step, rounded to the smallest plate jump. */
export function WeightInput({
  value,
  onChange,
  label,
  min = 5,
  step = 5,
  compact = false,
  style,
}: WeightInputProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const shown = draft ?? String(value)

  const sanitize = (next: number) => Math.max(min, Math.round(next / step) * step)

  const commit = (text: string) => {
    const parsed = Number(text)
    const next = sanitize(Number.isFinite(parsed) ? parsed : value)
    setDraft(null)
    onChange(next)
  }

  const nudge = (delta: number) => {
    const typed = draft !== null && draft.trim() !== '' ? Number(draft) : NaN
    const base = Number.isFinite(typed) ? typed : value
    setDraft(null)
    onChange(sanitize(base + delta))
  }

  return (
    <View style={[styles.weightRow, style]}>
      <StepperButton
        label="−"
        accessibilityLabel={`Decrease ${label}`}
        onPress={() => nudge(-step)}
        compact={compact}
      />
      <View style={[styles.weightField, compact && styles.weightFieldCompact]}>
        <TextInput
          accessibilityLabel={`${label} in pounds`}
          keyboardType="decimal-pad"
          selectTextOnFocus
          value={shown}
          onChangeText={(text) => setDraft(text.replace(/[^0-9.]/g, ''))}
          onBlur={() => commit(shown)}
          onSubmitEditing={() => commit(shown)}
          style={[styles.weightInput, compact && styles.weightInputCompact]}
        />
        <AppText variant="tiny" tone="dim" style={styles.unit}>
          lb
        </AppText>
      </View>
      <StepperButton
        label="+"
        accessibilityLabel={`Increase ${label}`}
        onPress={() => nudge(step)}
        compact={compact}
      />
    </View>
  )
}

export interface PairStepperProps {
  value: number
  onChange: (value: number) => void
  max: number
  label: string
}

/** Plate pair count. */
export function PairStepper({ value, onChange, max, label }: PairStepperProps) {
  return (
    <View style={styles.pairStepper}>
      <StepperButton
        label="−"
        accessibilityLabel={`Remove a pair of ${label}`}
        disabled={value <= 0}
        onPress={() => onChange(value - 1)}
      />
      <AppText variant="number" style={styles.pairCount}>
        {value}
      </AppText>
      <StepperButton
        label="+"
        accessibilityLabel={`Add a pair of ${label}`}
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    backgroundColor: colors.surface3,
    overflow: 'hidden',
    flexShrink: 0,
  },
  stepperCompact: {
    height: 38,
  },
  stepButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepButtonCompact: {
    width: 32,
    height: 36,
  },
  joinedButton: {
    backgroundColor: 'transparent',
  },
  stepGlyph: {
    fontSize: 21,
    lineHeight: 24,
    fontWeight: '600',
  },
  repInput: {
    width: 46,
    height: 44,
    padding: 0,
    color: colors.text,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  repInputCompact: {
    width: 38,
    height: 36,
    fontSize: 15,
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  weightField: {
    height: 40,
    minWidth: 74,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    backgroundColor: colors.bg,
  },
  weightFieldCompact: {
    height: 36,
    minWidth: 58,
    flex: 1,
    paddingHorizontal: 6,
  },
  weightInput: {
    width: 44,
    padding: 0,
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  weightInputCompact: {
    width: '100%',
    fontSize: 14.5,
    flex: 1,
  },
  unit: {
    fontWeight: '700',
  },
  pairStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pairCount: {
    minWidth: 26,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  disabled: {
    opacity: 0.35,
  },
  disabledText: {
    color: colors.dim,
  },
})
