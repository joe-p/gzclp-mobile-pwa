import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { colors, radius, spacing } from '../../theme'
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

const VARIANT_STYLES: Record<ButtonVariant, ViewStyle> = {
  primary: {
    backgroundColor: colors.accent,
    borderColor: 'transparent',
  },
  ghost: {
    backgroundColor: colors.surface2,
    borderColor: colors.line,
  },
  ghostDanger: {
    backgroundColor: colors.surface2,
    borderColor: 'rgba(255, 128, 128, 0.3)',
  },
  text: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    minHeight: 40,
    paddingHorizontal: 10,
  },
  textDanger: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    minHeight: 40,
    paddingHorizontal: 10,
  },
}

const TEXT_TONES = {
  primary: 'default',
  ghost: 'default',
  ghostDanger: 'miss',
  text: 'muted',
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
  const tone = TEXT_TONES[variant]
  const textColor = variant === 'primary' ? colors.accentInk : undefined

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
        VARIANT_STYLES[variant],
        block && styles.block,
        compact && styles.compact,
        variant === 'primary' && styles.primary,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.content}>
        {icon}
        {label !== undefined && (
          <AppText
            variant="button"
            tone={tone}
            style={[
              styles.label,
              textColor ? { color: textColor } : undefined,
              variant === 'text' || variant === 'textDanger' ? styles.underlined : undefined,
            ]}
          >
            {label}
          </AppText>
        )}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    shadowColor: colors.accent,
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  block: {
    width: '100%',
  },
  compact: {
    minHeight: 38,
    paddingHorizontal: spacing.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  label: {
    textAlign: 'center',
  },
  underlined: {
    textDecorationLine: 'underline',
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.45,
  },
})
