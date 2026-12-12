import { Pressable, View, StyleSheet } from 'react-native'
import { useStyles } from '../../theme'
import type { Colors } from '../../theme'

export interface ToggleProps {
  value: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
  accessibilityLabel?: string
}

/** Switch with the proportions of the native iOS control (51×31). */
export function Toggle({ value, onChange, disabled = false, accessibilityLabel }: ToggleProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onChange(!value)}
      style={({ pressed }) => [
        styles.pressable,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <View style={[styles.track, value && styles.trackOn]}>
        <View style={[styles.knob, value && styles.knobOn]} />
      </View>
    </Pressable>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  pressable: {
    paddingVertical: 4,
  },
  track: {
    width: 51,
    height: 31,
    borderRadius: 16,
    backgroundColor: colors.switchOff,
    justifyContent: 'center' as const,
    paddingHorizontal: 2,
  },
  trackOn: {
    backgroundColor: colors.accent,
  },
  knob: {
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
    transform: [{ translateX: 0 }],
  },
  knobOn: {
    transform: [{ translateX: 20 }],
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.4,
  },
})
