import { Pressable, ScrollView, View, StyleSheet } from 'react-native'
import { hairline, radius, spacing, useStyles, useTheme } from '../../theme'
import type { Colors } from '../../theme'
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
  const styles = useStyles(createStyles)
  const { colors } = useTheme()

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
          {options.map((option, index) => {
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
                  index > 0 && styles.divider,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.rowText}>
                  <AppText variant="body" style={styles.rowLabel}>
                    {option.label}
                  </AppText>
                  {option.detail && (
                    <AppText variant="tiny" tone="muted">
                      {option.detail}
                    </AppText>
                  )}
                </View>
                {selected && <CheckIcon size={20} color={colors.accent} />}
              </Pressable>
            )
          })}
        </ScrollView>
      )}
    </Sheet>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  title: {
    marginBottom: spacing.md,
  },
  list: {
    flexGrow: 0,
  },
  row: {
    minHeight: 48,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.md,
    borderRadius: radius.xs,
  },
  divider: {
    borderTopWidth: hairline,
    borderTopColor: colors.line,
    borderRadius: 0,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontWeight: '500',
  },
  pressed: {
    backgroundColor: colors.surface2,
  },
  empty: {
    marginBottom: spacing.lg,
  },
})
