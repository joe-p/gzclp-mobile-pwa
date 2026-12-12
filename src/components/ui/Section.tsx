import type { ReactNode } from 'react'
import { Pressable, View, StyleSheet } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { hairline, radius, spacing, useStyles } from '../../theme'
import type { Colors } from '../../theme'
import { AppText } from './AppText'

export interface SectionProps {
  title?: string
  /** Explanatory copy below the group, like an iOS section footer. */
  footer?: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

/** Inset grouped list: a section header, one rounded surface, an optional footer. */
export function Section({ title, footer, children, style }: SectionProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.section, style]}>
      {title && (
        <AppText variant="eyebrow" tone="muted" style={styles.title}>
          {title}
        </AppText>
      )}
      <View style={styles.group}>{children}</View>
      {footer && (
        <AppText variant="tiny" tone="muted" style={styles.footer}>
          {footer}
        </AppText>
      )}
    </View>
  )
}

export interface RowProps {
  children: ReactNode
  onPress?: () => void
  /** Draws the hairline above this row. Use on every row except the first. */
  divider?: boolean
  style?: StyleProp<ViewStyle>
  accessibilityLabel?: string
  accessibilityRole?: 'button' | 'none'
  testID?: string
}

/** A 44pt minimum grouped-list row with a leading hairline separator. */
export function Row({
  children,
  onPress,
  divider = false,
  style,
  accessibilityLabel,
  accessibilityRole,
  testID,
}: RowProps) {
  const styles = useStyles(createStyles)
  const rowStyle = [styles.row, divider && styles.divider, style]

  if (!onPress) return <View style={rowStyle}>{children}</View>

  return (
    <Pressable
      accessibilityRole={accessibilityRole ?? 'button'}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [rowStyle, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  )
}

/** Hairline separator between arbitrary content inside a group. */
export function Divider() {
  const styles = useStyles(createStyles)
  return <View style={styles.divider} />
}

const createStyles = (colors: Colors) => StyleSheet.create({
  section: {
    gap: 0,
  },
  title: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 7,
  },
  group: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden' as const,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: 7,
  },
  row: {
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.md,
  },
  divider: {
    borderTopWidth: hairline,
    borderTopColor: colors.line,
  },
  pressed: {
    backgroundColor: colors.surface2,
  },
})
