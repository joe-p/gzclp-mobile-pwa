import { StyleSheet, View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import type { Tier } from '../../domain/types'
import { radius, tierColor, tierSoftColor } from '../../theme'
import { AppText } from './AppText'

export interface TierDotProps {
  tier: Tier
  size?: 'sm' | 'md' | 'lg' | 'pill'
  style?: StyleProp<ViewStyle>
}

const SIZES = {
  sm: { width: 24, height: 20, borderRadius: radius.xs, fontSize: 8 },
  md: { width: 30, height: 30, borderRadius: 9, fontSize: 9.5 },
  lg: { width: 34, height: 34, borderRadius: 10, fontSize: 10 },
  pill: { width: 26, height: 20, borderRadius: radius.pill, fontSize: 8 },
} as const

export function TierDot({ tier, size = 'md', style }: TierDotProps) {
  const dimensions = SIZES[size]
  return (
    <View
      style={[
        styles.dot,
        {
          width: dimensions.width,
          height: dimensions.height,
          borderRadius: dimensions.borderRadius,
          backgroundColor: tierSoftColor(tier),
        },
        style,
      ]}
    >
      <AppText
        style={{
          color: tierColor(tier),
          fontSize: dimensions.fontSize,
          fontWeight: '800',
          letterSpacing: 0.2,
          lineHeight: dimensions.fontSize + 2,
        }}
      >
        {tier}
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  dot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
})
