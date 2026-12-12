import { ScrollView, View, StyleSheet } from 'react-native'
import { describeOutcome } from '../domain/progression'
import { programDays, resolveLift, schemeLabel, stageSpec, t3TargetLabel } from '../domain/program'
import { levelForLift } from '../domain/standards'
import type { SessionRecord } from '../domain/types'
import { formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { radius, spacing, useStyles } from '../theme'
import type { Colors } from '../theme'
import { LevelBadge } from './StrengthStandards'
import { AppText } from './ui/AppText'
import { Button } from './ui/Button'
import { Sheet } from './ui/Sheet'
import { TierDot } from './ui/TierDot'

export function SummarySheet({ session }: { session: SessionRecord }) {
  const { data, dispatch } = useApp()
  const styles = useStyles(createStyles)
  const days = programDays(data.t3ByDay)
  const day = days.find((item) => item.id === session.dayId) ?? days[0]
  const increased = session.exercises.filter(
    (exercise) => exercise.outcome?.action === 'increase',
  ).length

  return (
    <Sheet visible onClose={() => undefined} dismissable={false}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <AppText variant="eyebrow">Workout complete</AppText>
        <AppText variant="title" style={styles.title}>
          {day.label} · {day.focus}
        </AppText>
        <AppText variant="small" tone="muted" style={styles.intro}>
          {increased} of {session.exercises.length} lifts move up next session. T3 adds 5 lb at{' '}
          {t3TargetLabel()} and holds otherwise.
        </AppText>

        <View style={styles.list}>
          {session.exercises.map((exercise) => {
            const lift = resolveLift(data.lifts, exercise.liftId)
            const spec = stageSpec(exercise.tier, exercise.stage)
            const description = exercise.outcome ? describeOutcome(exercise.outcome) : null
            const level = levelForLift(exercise.liftId, exercise.e1rm, data.settings.profile)
            return (
              <View key={`${exercise.liftId}:${exercise.tier}`} style={styles.row}>
                <View style={styles.head}>
                  <TierDot tier={exercise.tier} size="sm" />
                  <AppText variant="small" style={styles.name}>
                    {lift.name}
                  </AppText>
                  {level && <LevelBadge level={level.level} />}
                  <AppText variant="tiny" tone="muted" style={styles.scheme}>
                    {schemeLabel(spec.sets, spec.reps)} · {formatWeight(exercise.weight)} lb
                  </AppText>
                </View>

                {description ? (
                  <View style={styles.outcome}>
                    <AppText
                      variant="small"
                      tone={
                        description.tone === 'ok'
                          ? 'ok'
                          : description.tone === 'miss'
                            ? 'miss'
                            : 'muted'
                      }
                      style={styles.outcomeTitle}
                    >
                      {description.title}
                    </AppText>
                    <AppText variant="tiny" tone="muted">
                      {description.detail}
                    </AppText>
                  </View>
                ) : (
                  <View style={styles.outcome}>
                    <AppText variant="small" tone="muted" style={styles.outcomeTitle}>
                      {exercise.sets.some((set) => set.reps !== null) ? 'incomplete' : 'skipped'}
                    </AppText>
                    <AppText variant="tiny" tone="muted">
                      weight unchanged
                    </AppText>
                  </View>
                )}

                <View style={styles.metaRow}>
                  {exercise.e1rm !== null && (
                    <AppText variant="tiny" tone="muted">
                      e1RM {exercise.e1rm} lb
                    </AppText>
                  )}
                  {exercise.warmups.length > 0 && (
                    <AppText variant="tiny" tone="muted">
                      Warmups {exercise.warmups.filter((warmup) => warmup.completed).length}/
                      {exercise.warmups.length}
                    </AppText>
                  )}
                </View>
              </View>
            )
          })}
        </View>

        <Button
          label="Done"
          variant="primary"
          block
          onPress={() => dispatch({ type: 'dismissSummary' })}
          style={styles.done}
        />
      </ScrollView>
    </Sheet>
  )
}

/** Wires the sheet to the last finished session. */
export function SummaryOverlay() {
  const { data } = useApp()
  const summary = data.lastSummaryId
    ? data.sessions.find((session) => session.id === data.lastSummaryId)
    : undefined
  if (!summary || data.activeSession) return null
  return <SummarySheet session={summary} />
}

const createStyles = (colors: Colors) => StyleSheet.create({
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  content: {
    paddingBottom: spacing.xs,
  },
  title: {
    marginTop: 6,
    marginBottom: 4,
    fontSize: 21,
    lineHeight: 26,
  },
  intro: {
    marginBottom: spacing.lg,
  },
  list: {
    gap: 10,
    marginBottom: spacing.lg,
  },
  row: {
    gap: 6,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  name: {
    fontWeight: '600',
    marginRight: 'auto',
  },
  scheme: {
    fontSize: 10.5,
  },
  outcome: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  outcomeTitle: {
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  done: {
    marginBottom: spacing.sm,
  },
})
