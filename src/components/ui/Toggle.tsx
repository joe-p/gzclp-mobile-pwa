import { Pressable, StyleSheet, View } from 'react-native'
import { colors } from '../../theme'

export interface ToggleProps {
  value: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
  accessibilityLabel?: string
}

export function Toggle({ value, onChange, disabled = false, accessibilityLabel }: ToggleProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onChange(!value)}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <View style={[styles.track, value && styles.trackOn]}>
        <View style={[styles.knob, value && styles.knobOn]} />
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  pressable: {
    paddingVertical: 4,
  },
  track: {
    width: 48,
    height: 28,
    borderRadius: 999,
    backgroundColor: colors.surface3,
    borderWidth: 1,
    borderColor: colors.line,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  trackOn: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  knob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.text,
    transform: [{ translateX: 0 }],
  },
  knobOn: {
    backgroundColor: colors.accentInk,
    transform: [{ translateX: 20 }],
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.4,
  },
})
