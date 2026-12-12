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
import { colors, maxContentWidth, radius, shadows, spacing } from '../../theme'

export interface SheetProps {
  visible: boolean
  onClose: () => void
  children: ReactNode
  dismissable?: boolean
  style?: StyleProp<ViewStyle>
}

export function Sheet({ visible, onClose, children, dismissable = true, style }: SheetProps) {
  const insets = useSafeAreaInsets()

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
      <View style={styles.backdrop}>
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

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.backdrop,
    justifyContent: 'flex-end',
  },
  keyboard: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxWidth: maxContentWidth,
    maxHeight: '92%',
    alignSelf: 'center',
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    ...shadows.sheet,
  },
  handle: {
    width: 40,
    height: 4,
    alignSelf: 'center',
    marginBottom: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.lineStrong,
  },
})
