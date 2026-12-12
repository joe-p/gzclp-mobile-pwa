import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import type { ScrollViewProps, StyleProp, ViewStyle } from 'react-native'
import { colors, spacing } from '../../theme'

export interface ScreenProps extends Omit<ScrollViewProps, 'contentContainerStyle'> {
  children: ReactNode
  contentContainerStyle?: StyleProp<ViewStyle>
}

export function Screen({ children, contentContainerStyle, ...rest }: ScreenProps) {
  return (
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
  return <View style={[styles.stack, { gap }, style]}>{children}</View>
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
  },
  stack: {
    gap: spacing.lg,
  },
})
