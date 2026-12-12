export type ColorScheme = 'light' | 'dark'

/**
 * Semantic color tokens. Names mirror platform roles so the same components
 * read correctly in both appearances:
 *
 * - `bg`      screen / grouped background
 * - `surface` grouped cell or raised card
 * - `surface2` secondary fill (inputs, chips, grouped cells inside a card)
 * - `surface3` tertiary fill (tracks, pressed states)
 * - `line`    hairline separator
 */
export interface Colors {
  readonly scheme: ColorScheme
  bg: string
  surface: string
  surface2: string
  surface3: string
  line: string
  lineStrong: string
  text: string
  muted: string
  dim: string
  accent: string
  accentInk: string
  accentSoft: string
  ok: string
  okSoft: string
  miss: string
  missSoft: string
  short: string
  shortSoft: string
  t1: string
  t1Soft: string
  t2: string
  t2Soft: string
  t3: string
  t3Soft: string
  backdrop: string
  navBackdrop: string
  switchOff: string
  mark: string
}

export const lightColors: Colors = {
  scheme: 'light',
  bg: '#F2F2F7',
  surface: '#FFFFFF',
  surface2: '#F2F2F7',
  surface3: '#E5E5EA',
  line: 'rgba(60, 60, 67, 0.18)',
  lineStrong: 'rgba(60, 60, 67, 0.36)',
  text: '#1C1C1E',
  muted: '#6C6C70',
  dim: '#8E8E93',
  accent: '#007AFF',
  accentInk: '#FFFFFF',
  accentSoft: 'rgba(0, 122, 255, 0.12)',
  ok: '#248A3D',
  okSoft: 'rgba(52, 199, 89, 0.14)',
  miss: '#D70015',
  missSoft: 'rgba(255, 59, 48, 0.12)',
  short: '#B25000',
  shortSoft: 'rgba(255, 149, 0, 0.14)',
  t1: '#007AFF',
  t1Soft: 'rgba(0, 122, 255, 0.12)',
  t2: '#5856D6',
  t2Soft: 'rgba(88, 86, 214, 0.12)',
  t3: '#AF52DE',
  t3Soft: 'rgba(175, 82, 222, 0.12)',
  backdrop: 'rgba(0, 0, 0, 0.4)',
  navBackdrop: '#F9F9F9',
  switchOff: '#E5E5EA',
  mark: '#007AFF',
}

export const darkColors: Colors = {
  scheme: 'dark',
  bg: '#000000',
  surface: '#1C1C1E',
  surface2: '#2C2C2E',
  surface3: '#3A3A3C',
  line: 'rgba(84, 84, 88, 0.65)',
  lineStrong: 'rgba(120, 120, 128, 0.6)',
  text: '#FFFFFF',
  muted: '#A1A1A6',
  dim: '#8E8E93',
  accent: '#0A84FF',
  accentInk: '#FFFFFF',
  accentSoft: 'rgba(10, 132, 255, 0.18)',
  ok: '#30D158',
  okSoft: 'rgba(48, 209, 88, 0.16)',
  miss: '#FF453A',
  missSoft: 'rgba(255, 69, 58, 0.16)',
  short: '#FF9F0A',
  shortSoft: 'rgba(255, 159, 10, 0.16)',
  t1: '#0A84FF',
  t1Soft: 'rgba(10, 132, 255, 0.18)',
  t2: '#5E5CE6',
  t2Soft: 'rgba(94, 92, 230, 0.2)',
  t3: '#BF5AF2',
  t3Soft: 'rgba(191, 90, 242, 0.2)',
  backdrop: 'rgba(0, 0, 0, 0.55)',
  navBackdrop: '#161618',
  switchOff: '#3A3A3C',
  mark: '#0A84FF',
}

export function paletteFor(scheme: ColorScheme): Colors {
  return scheme === 'dark' ? darkColors : lightColors
}

/** Highlight color baked into the Android notification channel, independent of appearance. */

/** Highlight color baked into the Android notification channel, independent of appearance. */
export const NOTIFICATION_ACCENT = '#0A84FF'
