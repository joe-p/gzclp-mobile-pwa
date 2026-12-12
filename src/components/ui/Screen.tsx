import type { ReactNode } from 'react'
import { ScrollView, View, StyleSheet } from 'react-native'
import type { ScrollViewProps, StyleProp, ViewStyle } from 'react-native'
import { maxContentWidth, spacing, useStyles } from '../../theme'
import type { Colors } from '../../theme'

export interface ScreenProps extends Omit<ScrollViewProps, 'contentContainerStyle'> {
  children: ReactNode
  /** Fixed header rendered above the scrolling content, e.g. a large title. */
  header?: ReactNode
  contentContainerStyle?: StyleProp<ViewStyle>
}

export function Screen({
  children,
  header,
  contentContainerStyle,
  ...rest
}: ScreenProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.wrap}>
      {header}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, contentContainerStyle]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        {...rest}
      >
        {children}
      </ScrollView>
    </View>
  )
}

export function Stack({
  children,
  style,
  gap = spacing.lg,
}: {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  gap?: number
}) {
  return <View style={[{ gap }, style]}>{children}</View>
}

const createStyles = (colors: Colors) => StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxl + spacing.md,
    gap: spacing.lg,
    width: '100%' as const,
    maxWidth: maxContentWidth,
    alignSelf: 'center' as const,
  },
})
