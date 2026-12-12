import { View, StyleSheet } from 'react-native'
import { upcomingWorkouts } from '../domain/overview'
import { programDays } from '../domain/program'
import { useApp } from '../store/context'
import { radius, spacing, useStyles } from '../theme'
import type { Colors } from '../theme'
import { DayPreview } from './DayPreview'
import { AppText } from './ui/AppText'
import { Card } from './ui/Card'
import { LargeTitle } from './ui/LargeTitle'
import { Screen, Stack } from './ui/Screen'
import { Divider } from './ui/Section'

const UPCOMING_COUNT = 4

function workoutTag(offset: number, inProgress: boolean): string {
  if (inProgress) return 'In progress'
  if (offset === 0) return 'Up next'
  return `In ${offset} workout${offset === 1 ? '' : 's'}`
}

/** The next full rotation, each day shown like the "up next" workout card. */
export function OverviewScreen() {
  const { data } = useApp()
  const styles = useStyles(createStyles)
  const days = programDays(data.t3ByDay)
  const workouts = upcomingWorkouts(days, data.nextDayIndex, UPCOMING_COUNT)
  const activeDayId = data.activeSession?.dayId

  return (
    <Screen
      header={
        <LargeTitle
          title="Overview"
          subtitle={`Next ${UPCOMING_COUNT} workouts in order`}
        />
      }
    >
      <Stack>
        <AppText variant="tiny" tone="muted" style={styles.intro}>
          Weights and plates update as you finish sessions.
        </AppText>

        {workouts.map((workout) => {
          const inProgress = workout.offset === 0 && activeDayId === workout.day.id
          const tag = workoutTag(workout.offset, inProgress)
          const next = workout.offset === 0

          return (
            <Card key={`${workout.day.id}-${workout.offset}`} padded={false}>
              <View style={styles.head}>
                <View style={styles.headTitle}>
                  <AppText style={styles.dayLabel}>{workout.day.label}</AppText>
                  <AppText variant="small" tone="muted" numberOfLines={1} style={styles.focus}>
                    {workout.day.focus}
                  </AppText>
                </View>
                <View style={[styles.tag, next && styles.tagNext]}>
                  <AppText
                    variant="caption"
                    tone={next ? 'accent' : 'muted'}
                    style={styles.tagText}
                  >
                    {tag}
                  </AppText>
                </View>
              </View>
              <Divider />
              <View style={styles.preview}>
                <DayPreview day={workout.day} />
              </View>
            </Card>
          )
        })}
      </Stack>
    </Screen>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  intro: {
    paddingHorizontal: spacing.xs,
  },
  head: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headTitle: {
    flexDirection: 'row' as const,
    alignItems: 'baseline' as const,
    gap: spacing.sm,
    flex: 1,
    minWidth: 0,
  },
  dayLabel: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600' as const,
    letterSpacing: -0.24,
  },
  focus: {
    flexShrink: 1,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surface2,
  },
  tagNext: {
    backgroundColor: colors.accentSoft,
  },
  tagText: {
    fontWeight: '500' as const,
  },
  preview: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
})
