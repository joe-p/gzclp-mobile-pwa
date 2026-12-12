import { Text } from 'react-native'
import type { StyleProp, TextProps, TextStyle } from 'react-native'
import { useTheme } from '../../theme'
import type { Colors } from '../../theme'
import { type } from '../../theme'

export type TextVariant =
  | 'body'
  | 'small'
  | 'tiny'
  | 'eyebrow'
  | 'title'
  | 'screenTitle'
  | 'largeTitle'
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
  | 'inverse'
  | 't1'
  | 't2'
  | 't3'

function toneColor(tone: TextTone, colors: Colors): string {
  switch (tone) {
    case 'muted':
      return colors.muted
    case 'dim':
      return colors.dim
    case 'accent':
      return colors.accent
    case 'ok':
      return colors.ok
    case 'miss':
      return colors.miss
    case 'short':
      return colors.short
    case 'inverse':
      return colors.accentInk
    case 't1':
      return colors.t1
    case 't2':
      return colors.t2
    case 't3':
      return colors.t3
    default:
      return colors.text
  }
}

const DEFAULT_TONES: Partial<Record<TextVariant, TextTone>> = {
  eyebrow: 'muted',
  label: 'muted',
  caption: 'muted',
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
  const { colors } = useTheme()
  const resolvedTone = tone ?? DEFAULT_TONES[variant] ?? 'default'

  return (
    <Text
      style={[
        type[variant],
        { color: toneColor(resolvedTone, colors) },
        center && { textAlign: 'center' },
        style,
      ]}
      {...rest}
    />
  )
}
