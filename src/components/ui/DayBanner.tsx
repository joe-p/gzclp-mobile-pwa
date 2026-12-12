import { StyleSheet, View } from 'react-native'
import { colors } from '../../theme'
import { AppText } from './AppText'

export interface DayBannerProps {
  eyebrow: string
  title: string
  subtitle?: string
}

export function DayBanner({ eyebrow, title, subtitle }: DayBannerProps) {
  return (
    <View style={styles.wrap}>
      <AppText variant="eyebrow">{eyebrow}</AppText>
      <AppText variant="screenTitle" style={styles.title}>
        {title}
      </AppText>
      {subtitle && (
        <AppText variant="small" tone="muted" style={styles.subtitle}>
          {subtitle}
        </AppText>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    gap: 5,
    paddingTop: 4,
    paddingBottom: 2,
  },
  title: {
    fontSize: 23,
    lineHeight: 28,
    color: colors.text,
  },
  subtitle: {
    lineHeight: 19,
  },
})
