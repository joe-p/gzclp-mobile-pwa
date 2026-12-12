import type { ReactNode } from 'react'
import { View, StyleSheet } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { radius, spacing, useStyles } from '../../theme'
import type { Colors } from '../../theme'

export interface CardProps {
  children: ReactNode
  /** Transparent, for secondary copy that does not need a grouped surface. */
  subtle?: boolean
  style?: StyleProp<ViewStyle>
  padded?: boolean
}

/** A grouped inset surface, the native equivalent of an iOS grouped cell. */
export function Card({ children, subtle = false, style, padded = true }: CardProps) {
  const styles = useStyles(createStyles)
  return (
    <View style={[styles.card, subtle && styles.subtle, padded && styles.padded, style]}>
      {children}
    </View>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden' as const,
  },
  subtle: {
    backgroundColor: 'transparent',
    borderRadius: 0,
  },
  padded: {
    padding: spacing.lg,
  },
})
