import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { programDays } from '../domain/program'
import { hapticTap } from '../platform/haptics'
import { useApp } from '../store/context'
import { spacing } from '../theme'
import { DayPreview } from './DayPreview'
import { AppText } from './ui/AppText'
import { Button } from './ui/Button'
import { Card } from './ui/Card'
import { Chip } from './ui/Chip'
import { DayBanner } from './ui/DayBanner'
import { Screen, Stack } from './ui/Screen'

export function StartSessionCard() {
  const { data, dispatch } = useApp()
  const [changingDay, setChangingDay] = useState(false)
  const days = programDays(data.t3ByDay)
  const dayIndex = Math.min(Math.max(data.nextDayIndex, 0), days.length - 1)
  const day = days[dayIndex] ?? days[0]

  return (
    <Screen>
      <Stack>
        <DayBanner
          eyebrow="Up next"
          title={`${day.label} · ${day.focus}`}
          subtitle={`Day ${dayIndex + 1} of ${days.length} in the rotation`}
        />

        <Card>
          <DayPreview day={day} />

          <View style={styles.daySwitch}>
            <Button
              label={changingDay ? 'Cancel' : 'Change day'}
              variant="text"
              onPress={() => setChangingDay((open) => !open)}
              accessibilityLabel={changingDay ? 'Cancel changing day' : 'Change workout day'}
              style={styles.daySwitchButton}
            />

            {changingDay && (
              <View style={styles.daySwitchOptions}>
                <View style={styles.chipRow}>
                  {days.map((option, index) => (
                    <Chip
                      key={option.id}
                      label={option.label}
                      selected={index === dayIndex}
                      onPress={() => {
                        dispatch({ type: 'selectDay', dayIndex: index })
                        hapticTap()
                        setChangingDay(false)
                      }}
                      style={styles.dayChip}
                    />
                  ))}
                </View>
                <AppText variant="tiny" tone="dim" style={styles.dayNote}>
                  Skipping ahead or repeating a day doesn't change any weights.
                </AppText>
              </View>
            )}
          </View>

          <Button
            label={`Start ${day.label} workout`}
            variant="primary"
            block
            onPress={() => {
              hapticTap()
              dispatch({ type: 'startSession' })
            }}
            style={styles.start}
          />
        </Card>
      </Stack>
    </Screen>
  )
}

const styles = StyleSheet.create({
  daySwitch: {
    marginTop: spacing.md,
    alignItems: 'center',
  },
  daySwitchButton: {
    alignSelf: 'center',
    minHeight: 38,
  },
  daySwitchOptions: {
    width: '100%',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dayChip: {
    flex: 1,
  },
  dayNote: {
    textAlign: 'center',
    lineHeight: 15,
  },
  start: {
    marginTop: spacing.lg,
  },
})
