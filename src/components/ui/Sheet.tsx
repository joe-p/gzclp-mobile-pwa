import type { ReactNode } from 'react'
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  maxContentWidth,
  radius,
  shadows,
  spacing,
  useStyles,
  useTheme,
} from '../../theme'
import type { Colors } from '../../theme'

export interface SheetProps {
  visible: boolean
  onClose: () => void
  children: ReactNode
  dismissable?: boolean
  style?: StyleProp<ViewStyle>
}

/** Native-style bottom sheet with a grabber, rounded top corners, and a dimmed backdrop. */
export function Sheet({ visible, onClose, children, dismissable = true, style }: SheetProps) {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const styles = useStyles(createStyles)

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={() => {
        if (dismissable) onClose()
      }}
    >
      <View style={[styles.backdrop, { backgroundColor: colors.backdrop }]}>
        <Pressable
          accessibilityLabel="Close sheet"
          style={StyleSheet.absoluteFill}
          onPress={dismissable ? onClose : undefined}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboard}
        >
          <View
            style={[
              styles.sheet,
              { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.md },
              style,
            ]}
          >
            <View style={styles.handle} />
            {children}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end' as const,
  },
  keyboard: {
    flex: 1,
    justifyContent: 'flex-end' as const,
  },
  sheet: {
    width: '100%' as const,
    maxWidth: maxContentWidth,
    maxHeight: '92%' as const,
    alignSelf: 'center' as const,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    backgroundColor: colors.surface,
    overflow: 'hidden' as const,
    ...shadows.sheet,
  },
  handle: {
    width: 36,
    height: 5,
    alignSelf: 'center' as const,
    marginBottom: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.lineStrong,
  },
})
