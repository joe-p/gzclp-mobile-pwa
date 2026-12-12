import { Pressable, StyleSheet } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { radius, spacing, useStyles } from '../../theme'
import type { Colors } from '../../theme'
import { AppText } from './AppText'

export interface ChipProps {
  label: string
  selected?: boolean
  onPress?: () => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  accessibilityLabel?: string
}

/** A compact tinted pill, used for tags and single-choice filters. */
export function Chip({
  label,
  selected = false,
  onPress,
  disabled,
  style,
  accessibilityLabel,
}: ChipProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <AppText
        variant="small"
        tone={selected ? 'accent' : 'default'}
        style={styles.label}
      >
        {label}
      </AppText>
    </Pressable>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  chip: {
    minHeight: 34,
    paddingHorizontal: spacing.md,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
  },
  selected: {
    backgroundColor: colors.accentSoft,
  },
  label: {
    fontWeight: '500' as const,
  },
  pressed: {
    opacity: 0.55,
  },
  disabled: {
    opacity: 0.35,
  },
})
