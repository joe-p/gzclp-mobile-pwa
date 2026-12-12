import { Platform } from 'react-native'
import type { TextStyle, ViewStyle } from 'react-native'
import type { Tier } from '../domain/types'

export const colors = {
  bg: '#0a0c10',
  surface: '#12151b',
  surface2: '#181c24',
  surface3: '#20252f',
  line: '#262c37',
  lineStrong: '#364050',
  text: '#f1f4f9',
  muted: '#98a3b3',
  dim: '#6a7484',
  accent: '#c9f75c',
  accentInk: '#11170a',
  ok: '#5ee08a',
  okSoft: 'rgba(94, 224, 138, 0.12)',
  miss: '#ff8080',
  missSoft: 'rgba(255, 128, 128, 0.12)',
  short: '#ffc861',
  shortSoft: 'rgba(255, 200, 97, 0.1)',
  t1: '#c9f75c',
  t2: '#74c4ff',
  t3: '#c3a1ff',
  t1Soft: 'rgba(201, 247, 92, 0.14)',
  t2Soft: 'rgba(116, 196, 255, 0.14)',
  t3Soft: 'rgba(195, 161, 255, 0.14)',
  accentSoft: 'rgba(201, 247, 92, 0.12)',
  backdrop: 'rgba(4, 6, 9, 0.72)',
  navBackdrop: 'rgba(10, 12, 16, 0.94)',
} as const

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
  xs: 6,
  sm: 10,
  md: 12,
  lg: 14,
  xl: 18,
  sheet: 26,
  pill: 999,
} as const

export const font = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
}) as string

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  } satisfies ViewStyle,
  sheet: {
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: -10 },
    elevation: 24,
  } satisfies ViewStyle,
  accent: {
    shadowColor: colors.accent,
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  } satisfies ViewStyle,
}

export const maxContentWidth = 540

export const type = {
  body: { fontSize: 16, lineHeight: 23, fontWeight: '500' },
  small: { fontSize: 13, lineHeight: 19, fontWeight: '500' },
  tiny: { fontSize: 11.5, lineHeight: 16, fontWeight: '500' },
  eyebrow: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '800',
    letterSpacing: 1.3,
    textTransform: 'uppercase',
  },
  title: { fontSize: 24, lineHeight: 29, fontWeight: '800', letterSpacing: -0.4 },
  screenTitle: { fontSize: 22, lineHeight: 28, fontWeight: '800', letterSpacing: -0.3 },
  cardTitle: { fontSize: 15.5, lineHeight: 20, fontWeight: '800' },
  label: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  number: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  button: { fontSize: 15, lineHeight: 20, fontWeight: '800' },
  caption: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
} satisfies Record<string, TextStyle>

export function tierColor(tier: Tier): string {
  return tier === 'T1' ? colors.t1 : tier === 'T2' ? colors.t2 : colors.t3
}

export function tierSoftColor(tier: Tier): string {
  return tier === 'T1' ? colors.t1Soft : tier === 'T2' ? colors.t2Soft : colors.t3Soft
}

export interface PlateVisual {
  background: string
  height: number
  color: string
}

const PLATE_VISUALS: Record<string, PlateVisual> = {
  '45': { background: '#1f5fbf', height: 46, color: '#ffffff' },
  '35': { background: '#f2c200', height: 40, color: '#0b0e12' },
  '25': { background: '#1f8a4c', height: 34, color: '#ffffff' },
  '10': { background: '#eef1f5', height: 26, color: '#0b0e12' },
  '5': { background: '#cfd6e2', height: 19, color: '#0b0e12' },
  '2.5': { background: '#11151c', height: 15, color: '#ffffff' },
  '1.25': { background: '#eef1f5', height: 13, color: '#0b0e12' },
}

const FALLBACK_PLATE: PlateVisual = {
  background: '#9aa5b5',
  height: 27,
  color: '#0b0e12',
}

export function plateVisual(size: number): PlateVisual {
  return PLATE_VISUALS[String(size)] ?? FALLBACK_PLATE
}

/** Scale a plate's stack height down for compact previews. */
export function plateChipVisual(size: number): PlateVisual {
  const visual = plateVisual(size)
  return { ...visual, height: 20 }
}
