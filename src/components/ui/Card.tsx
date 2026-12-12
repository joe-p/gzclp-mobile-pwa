import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { colors, radius, spacing } from '../../theme'

export interface CardProps {
  children: ReactNode
  subtle?: boolean
  style?: StyleProp<ViewStyle>
  padded?: boolean
}

export function Card({ children, subtle = false, style, padded = true }: CardProps) {
  return (
    <View style={[styles.card, subtle && styles.subtle, style]}>
      {!subtle && (
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(255,255,255,0.028)', 'rgba(255,255,255,0)']}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View style={padded ? styles.content : undefined}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  subtle: {
    backgroundColor: 'transparent',
  },
  content: {
    padding: spacing.lg,
  },
})
