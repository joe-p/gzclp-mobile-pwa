import { Pressable, View, StyleSheet } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { hairline, radius, useStyles } from '../../theme'
import type { Colors } from '../../theme'
import { AppText } from './AppText'

export interface Segment<T extends string> {
  value: T
  label: string
  accessibilityLabel?: string
}

export interface SegmentedControlProps<T extends string> {
  options: readonly Segment<T>[]
  value: T
  onChange: (value: T) => void
  style?: StyleProp<ViewStyle>
}

/** iOS-style segmented control: a track with a raised selected segment. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  style,
}: SegmentedControlProps<T>) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.track, style]}>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.segment,
              selected && styles.selected,
              pressed && !selected && styles.pressed,
            ]}
          >
            <AppText
              variant="tiny"
              tone={selected ? 'default' : 'muted'}
              style={[styles.label, selected && styles.selectedLabel]}
              numberOfLines={1}
            >
              {option.label}
            </AppText>
          </Pressable>
        )
      })}
    </View>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  track: {
    flexDirection: 'row' as const,
    padding: 2,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
    borderWidth: hairline,
    borderColor: colors.line,
  },
  segment: {
    flex: 1,
    minHeight: 32,
    paddingHorizontal: 6,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: radius.sm,
  },
  selected: {
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  label: {
    fontWeight: '500' as const,
    textAlign: 'center' as const,
  },
  selectedLabel: {
    fontWeight: '600' as const,
  },
  pressed: {
    opacity: 0.6,
  },
})
