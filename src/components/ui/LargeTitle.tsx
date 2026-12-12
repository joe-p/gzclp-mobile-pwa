import type { ReactNode } from 'react'
import { View, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { maxContentWidth, spacing, useStyles } from '../../theme'
import type { Colors } from '../../theme'
import { AppText } from './AppText'

export interface LargeTitleProps {
  title: string
  eyebrow?: string
  subtitle?: string
  /** Trailing accessory, typically a status pill. */
  accessory?: ReactNode
}

/** Native-style pinned screen header with an iOS large title. */
export function LargeTitle({ title, eyebrow, subtitle, accessory }: LargeTitleProps) {
  const insets = useSafeAreaInsets()
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.inner}>
        <View style={styles.text}>
          {eyebrow && (
            <AppText variant="eyebrow" tone="muted">
              {eyebrow}
            </AppText>
          )}
          <AppText variant="screenTitle" numberOfLines={2}>
            {title}
          </AppText>
          {subtitle && (
            <AppText variant="small" tone="muted">
              {subtitle}
            </AppText>
          )}
        </View>
        {accessory}
      </View>
    </View>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  wrap: {
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  inner: {
    width: '100%' as const,
    maxWidth: maxContentWidth,
    alignSelf: 'center' as const,
    flexDirection: 'row' as const,
    alignItems: 'flex-end' as const,
    justifyContent: 'space-between' as const,
    gap: spacing.md,
  },
  text: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
})
