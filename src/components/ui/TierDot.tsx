import { View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import type { Tier } from '../../domain/types'
import { radius, tierColor, tierSoftColor, useTheme } from '../../theme'
import { AppText } from './AppText'

export interface TierDotProps {
  tier: Tier
  size?: 'sm' | 'md' | 'lg' | 'pill'
  style?: StyleProp<ViewStyle>
}

const SIZES = {
  sm: { width: 26, height: 20, borderRadius: radius.xs, fontSize: 9 },
  md: { width: 30, height: 30, borderRadius: 8, fontSize: 10 },
  lg: { width: 34, height: 34, borderRadius: 9, fontSize: 11 },
  pill: { width: 28, height: 20, borderRadius: radius.pill, fontSize: 9 },
} as const

export function TierDot({ tier, size = 'md', style }: TierDotProps) {
  const { colors } = useTheme()
  const dimensions = SIZES[size]

  return (
    <View
      style={[
        {
          width: dimensions.width,
          height: dimensions.height,
          borderRadius: dimensions.borderRadius,
          backgroundColor: tierSoftColor(tier, colors),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        },
        style,
      ]}
    >
      <AppText
        style={{
          color: tierColor(tier, colors),
          fontSize: dimensions.fontSize,
          fontWeight: '600',
          letterSpacing: 0.1,
          lineHeight: dimensions.fontSize + 2,
        }}
      >
        {tier}
      </AppText>
    </View>
  )
}
