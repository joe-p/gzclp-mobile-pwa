import { useState } from 'react'
import { Pressable, View, StyleSheet } from 'react-native'
import { programDays } from '../domain/program'
import { hapticTap } from '../platform/haptics'
import { useApp } from '../store/context'
import { spacing, useStyles, useTheme } from '../theme'
import type { Colors } from '../theme'
import { DayPreview } from './DayPreview'
import { ChevronIcon } from './icons'
import { AppText } from './ui/AppText'
import { Button } from './ui/Button'
import { Card } from './ui/Card'
import { LargeTitle } from './ui/LargeTitle'
import { Screen, Stack } from './ui/Screen'
import { Divider } from './ui/Section'
import { SegmentedControl } from './ui/SegmentedControl'

export function StartSessionCard() {
  const { data, dispatch } = useApp()
  const [changingDay, setChangingDay] = useState(false)
  const styles = useStyles(createStyles)
  const { colors } = useTheme()
  const days = programDays(data.t3ByDay)
  const dayIndex = Math.min(Math.max(data.nextDayIndex, 0), days.length - 1)
  const day = days[dayIndex] ?? days[0]

  return (
    <Screen
      header={
        <LargeTitle
          eyebrow="Up next"
          title={`${day.label} · ${day.focus}`}
          subtitle={`Day ${dayIndex + 1} of ${days.length} in the rotation`}
        />
      }
    >
      <Stack>
        <Card padded={false}>
          <View style={styles.preview}>
            <DayPreview day={day} />
          </View>

          <Divider />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={changingDay ? 'Cancel changing day' : 'Change workout day'}
            onPress={() => setChangingDay((open) => !open)}
            style={({ pressed }) => [styles.changeRow, pressed && styles.pressed]}
          >
            <AppText variant="body">
              {changingDay ? 'Cancel' : 'Change day'}
            </AppText>
            <ChevronIcon open={changingDay} size={18} color={colors.dim} />
          </Pressable>

          {changingDay && (
            <>
              <Divider />
              <View style={styles.changeBody}>
                <SegmentedControl
                  options={days.map((option) => ({
                    value: option.id,
                    label: option.label,
                    accessibilityLabel: `${option.label}, ${option.focus}`,
                  }))}
                  value={day.id}
                  onChange={(nextId) => {
                    const index = days.findIndex((option) => option.id === nextId)
                    if (index < 0) return
                    dispatch({ type: 'selectDay', dayIndex: index })
                    hapticTap()
                    setChangingDay(false)
                  }}
                />
                <AppText variant="tiny" tone="muted" style={styles.dayNote}>
                  Skipping ahead or repeating a day doesn't change any weights.
                </AppText>
              </View>
            </>
          )}
        </Card>

        <Button
          label={`Start ${day.label} workout`}
          variant="primary"
          block
          onPress={() => {
            hapticTap()
            dispatch({ type: 'startSession' })
          }}
        />
      </Stack>
    </Screen>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  preview: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  changeRow: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: spacing.md,
  },
  changeBody: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  dayNote: {
    textAlign: 'center' as const,
  },
  pressed: {
    backgroundColor: colors.surface2,
  },
})
