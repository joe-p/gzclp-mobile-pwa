import { Platform, StyleSheet } from 'react-native'
import type { TextStyle, ViewStyle } from 'react-native'
import type { ThemePreference, Tier } from '../domain/types'
import type { Colors } from './colors'

export type { ThemePreference }
export { NOTIFICATION_ACCENT, darkColors, lightColors, paletteFor } from './colors'
export type { ColorScheme, Colors } from './colors'

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const

export const radius = {
  xs: 5,
  sm: 8,
  md: 10,
  lg: 12,
  xl: 14,
  sheet: 16,
  pill: 999,
} as const

export const hairline = StyleSheet.hairlineWidth
export const maxContentWidth = 640

export const type = {
  largeTitle: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '700',
    letterSpacing: 0.37,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: 0.36,
  },
  screenTitle: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '700',
    letterSpacing: 0.37,
  },
  cardTitle: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: -0.24,
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
  },
  small: {
    fontSize: 14.5,
    lineHeight: 19,
    fontWeight: '400',
  },
  tiny: {
    fontSize: 12.5,
    lineHeight: 17,
    fontWeight: '400',
  },
  caption: {
    fontSize: 11.5,
    lineHeight: 15,
    fontWeight: '500',
    letterSpacing: 0.06,
  },
  eyebrow: {
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '600',
    letterSpacing: -0.08,
    textTransform: 'uppercase',
  },
  label: {
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '600',
    letterSpacing: -0.08,
    textTransform: 'uppercase',
  },
  number: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  button: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: -0.24,
  },
} satisfies Record<string, TextStyle>

/** Softer, plainer elevation than the previous neon-glow treatment. */
export const shadows = {
  card: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#000',
      shadowOpacity: 0.06,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
    },
    android: { elevation: 1 },
    default: {},
  }),
  sheet: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#000',
      shadowOpacity: 0.18,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: -8 },
    },
    android: { elevation: 16 },
    default: {},
  }),
} as const

export function tierColor(tier: Tier, colors: Colors): string {
  return tier === 'T1' ? colors.t1 : tier === 'T2' ? colors.t2 : colors.t3
}

export function tierSoftColor(tier: Tier, colors: Colors): string {
  return tier === 'T1' ? colors.t1Soft : tier === 'T2' ? colors.t2Soft : colors.t3Soft
}

export interface PlateVisual {
  background: string
  height: number
  color: string
}

/** Physical plate colors stay constant; they describe the iron, not the theme. */
const PLATE_VISUALS: Record<string, PlateVisual> = {
  '45': { background: '#2C62B8', height: 46, color: '#ffffff' },
  '35': { background: '#E0B400', height: 40, color: '#1C1C1E' },
  '25': { background: '#2E8B57', height: 34, color: '#ffffff' },
  '10': { background: '#E9EBEF', height: 26, color: '#1C1C1E' },
  '5': { background: '#C7CDD6', height: 19, color: '#1C1C1E' },
  // Small plates keep enough height for their 10pt labels without clipping.
  '2.5': { background: '#303036', height: 18, color: '#ffffff' },
  '1.25': { background: '#E9EBEF', height: 16, color: '#1C1C1E' },
}

const FALLBACK_PLATE: PlateVisual = {
  background: '#8E8E93',
  height: 27,
  color: '#ffffff',
}

export function plateVisual(size: number): PlateVisual {
  return PLATE_VISUALS[String(size)] ?? FALLBACK_PLATE
}

/** Scale a plate's stack height down for compact previews. */
export function plateChipVisual(size: number): PlateVisual {
  const visual = plateVisual(size)
  return { ...visual, height: 20 }
}

export {
  useColors,
  useStyles,
  useTheme,
  ThemeProvider,
} from './ThemeProvider'
export type { ThemeContextValue } from './ThemeProvider'
