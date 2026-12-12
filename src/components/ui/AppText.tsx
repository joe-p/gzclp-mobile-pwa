import { Text } from 'react-native'
import type { StyleProp, TextProps, TextStyle } from 'react-native'
import { colors, type } from '../../theme'

export type TextVariant =
  | 'body'
  | 'small'
  | 'tiny'
  | 'eyebrow'
  | 'title'
  | 'screenTitle'
  | 'cardTitle'
  | 'label'
  | 'number'
  | 'button'
  | 'caption'

export type TextTone =
  | 'default'
  | 'muted'
  | 'dim'
  | 'accent'
  | 'ok'
  | 'miss'
  | 'short'
  | 't1'
  | 't2'
  | 't3'

const TONES: Record<TextTone, string> = {
  default: colors.text,
  muted: colors.muted,
  dim: colors.dim,
  accent: colors.accent,
  ok: colors.ok,
  miss: colors.miss,
  short: colors.short,
  t1: colors.t1,
  t2: colors.t2,
  t3: colors.t3,
}

const DEFAULT_TONES: Partial<Record<TextVariant, TextTone>> = {
  eyebrow: 'accent',
  label: 'muted',
  caption: 'dim',
  tiny: 'muted',
}

export interface AppTextProps extends TextProps {
  variant?: TextVariant
  tone?: TextTone
  center?: boolean
  style?: StyleProp<TextStyle>
}

export function AppText({
  variant = 'body',
  tone,
  center = false,
  style,
  ...rest
}: AppTextProps) {
  const resolvedTone = tone ?? DEFAULT_TONES[variant] ?? 'default'
  return (
    <Text
      style={[
        type[variant],
        { color: TONES[resolvedTone] },
        center && { textAlign: 'center' },
        style,
      ]}
      {...rest}
    />
  )
}
