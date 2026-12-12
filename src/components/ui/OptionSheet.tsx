import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { colors, radius, spacing } from '../../theme'
import { CheckIcon } from '../icons'
import { AppText } from './AppText'
import { Sheet } from './Sheet'

export interface Option {
  value: string
  label: string
  detail?: string
}

export interface OptionSheetProps {
  visible: boolean
  title: string
  options: readonly Option[]
  selectedValue?: string
  emptyLabel?: string
  onSelect: (value: string) => void
  onClose: () => void
}

export function OptionSheet({
  visible,
  title,
  options,
  selectedValue,
  emptyLabel = 'No options available.',
  onSelect,
  onClose,
}: OptionSheetProps) {
  return (
    <Sheet visible={visible} onClose={onClose}>
      <AppText variant="cardTitle" style={styles.title}>
        {title}
      </AppText>
      {options.length === 0 ? (
        <AppText variant="small" tone="muted" style={styles.empty}>
          {emptyLabel}
        </AppText>
      ) : (
        <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
          {options.map((option) => {
            const selected = option.value === selectedValue
            return (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  onSelect(option.value)
                  onClose()
                }}
                style={({ pressed }) => [
                  styles.row,
                  selected && styles.selected,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.rowText}>
                  <AppText variant="body" style={styles.rowLabel}>
                    {option.label}
                  </AppText>
                  {option.detail && (
                    <AppText variant="tiny" tone="dim">
                      {option.detail}
                    </AppText>
                  )}
                </View>
                {selected && <CheckIcon size={18} color={colors.accent} />}
              </Pressable>
            )
          })}
        </ScrollView>
      )}
    </Sheet>
  )
}

const styles = StyleSheet.create({
  title: {
    marginBottom: spacing.md,
  },
  list: {
    flexGrow: 0,
  },
  row: {
    minHeight: 52,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.sm,
  },
  selected: {
    backgroundColor: colors.accentSoft,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
  empty: {
    marginBottom: spacing.lg,
  },
})
