import type { ReactNode } from 'react'
import { Pressable, View, StyleSheet } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { radius, spacing, useStyles } from '../../theme'
import type { Colors } from '../../theme'
import { AppText } from './AppText'

export type ButtonVariant = 'primary' | 'ghost' | 'ghostDanger' | 'text' | 'textDanger'

export interface ButtonProps {
  label?: string
  icon?: ReactNode
  variant?: ButtonVariant
  block?: boolean
  compact?: boolean
  disabled?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  accessibilityLabel?: string
  testID?: string
}

const TEXT_TONES = {
  primary: 'inverse',
  ghost: 'default',
  ghostDanger: 'miss',
  text: 'accent',
  textDanger: 'miss',
} as const

export function Button({
  label,
  icon,
  variant = 'ghost',
  block = false,
  compact = false,
  disabled = false,
  onPress,
  style,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        block && styles.block,
        compact && styles.compact,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.content}>
        {icon}
        {label !== undefined && (
          <AppText variant="button" tone={TEXT_TONES[variant]} style={styles.label}>
            {label}
          </AppText>
        )}
      </View>
    </Pressable>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  base: {
    minHeight: 50,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.lg,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  primary: {
    backgroundColor: colors.accent,
  },
  ghost: {
    backgroundColor: colors.surface3,
  },
  ghostDanger: {
    backgroundColor: colors.surface3,
  },
  text: {
    backgroundColor: 'transparent',
    minHeight: 44,
    paddingHorizontal: spacing.md,
  },
  textDanger: {
    backgroundColor: 'transparent',
    minHeight: 44,
    paddingHorizontal: spacing.md,
  },
  block: {
    width: '100%' as const,
  },
  compact: {
    minHeight: 38,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
  content: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: spacing.sm,
  },
  label: {
    textAlign: 'center' as const,
  },
  pressed: {
    opacity: 0.6,
  },
  disabled: {
    opacity: 0.35,
  },
})
