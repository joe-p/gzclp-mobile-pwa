import { StyleSheet, View } from 'react-native'
import { upcomingWorkouts } from '../domain/overview'
import { programDays } from '../domain/program'
import { useApp } from '../store/context'
import { colors, radius, spacing } from '../theme'
import { DayPreview } from './DayPreview'
import { AppText } from './ui/AppText'
import { Card } from './ui/Card'
import { Screen, Stack } from './ui/Screen'

const UPCOMING_COUNT = 4

function workoutTag(offset: number, inProgress: boolean): string {
  if (inProgress) return 'In progress'
  if (offset === 0) return 'Up next'
  return `In ${offset} workout${offset === 1 ? '' : 's'}`
}

/** The next full rotation, each day shown like the "up next" workout card. */
export function OverviewScreen() {
  const { data } = useApp()
  const days = programDays(data.t3ByDay)
  const workouts = upcomingWorkouts(days, data.nextDayIndex, UPCOMING_COUNT)
  const activeDayId = data.activeSession?.dayId

  return (
    <Screen>
      <Stack>
        <View>
          <AppText variant="screenTitle" style={styles.title}>
            Overview
          </AppText>
          <AppText variant="small" tone="muted" style={styles.intro}>
            Your next {UPCOMING_COUNT} workouts in order. Weights and plates update as you finish
            sessions.
          </AppText>
        </View>

        {workouts.map((workout) => {
          const inProgress = workout.offset === 0 && activeDayId === workout.day.id
          const tag = workoutTag(workout.offset, inProgress)
          const next = workout.offset === 0

          return (
            <Card key={`${workout.day.id}-${workout.offset}`} style={styles.card}>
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
                    tone={next ? 'accent' : 'dim'}
                    style={styles.tagText}
                  >
                    {tag}
                  </AppText>
                </View>
              </View>
              <DayPreview day={workout.day} />
            </Card>
          )
        })}
      </Stack>
    </Screen>
  )
}

const styles = StyleSheet.create({
  title: {
    marginTop: spacing.sm,
    marginHorizontal: 2,
  },
  intro: {
    marginTop: 2,
  },
  card: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: 4,
  },
  headTitle: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
    flex: 1,
    minWidth: 0,
  },
  dayLabel: {
    fontSize: 16.5,
    lineHeight: 21,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  focus: {
    flexShrink: 1,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.pill,
  },
  tagNext: {
    borderColor: 'rgba(201, 247, 92, 0.35)',
    backgroundColor: colors.accentSoft,
  },
  tagText: {
    fontSize: 9.5,
    letterSpacing: 0.4,
  },
})
