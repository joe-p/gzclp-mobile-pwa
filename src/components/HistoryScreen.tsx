import { useState } from 'react'
import { Pressable, View, StyleSheet } from 'react-native'
import { describeOutcome } from '../domain/progression'
import { programDays, resolveLift, schemeLabel, stageSpec } from '../domain/program'
import type { SessionRecord } from '../domain/types'
import { formatDate, formatTime, formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { hairline, radius, spacing, useStyles, useTheme } from '../theme'
import type { Colors } from '../theme'
import { ChevronIcon } from './icons'
import { AppText } from './ui/AppText'
import { Card } from './ui/Card'
import { LargeTitle } from './ui/LargeTitle'
import { Screen, Stack } from './ui/Screen'
import { Section } from './ui/Section'
import { TierDot } from './ui/TierDot'

export function HistoryScreen() {
  const { data } = useApp()
  const [openId, setOpenId] = useState<string | null>(null)
  const styles = useStyles(createStyles)

  const count = data.sessions.length
  const header = (
    <LargeTitle
      title="History"
      subtitle={count === 0 ? 'No workouts yet' : `${count} session${count === 1 ? '' : 's'} logged`}
    />
  )

  if (count === 0) {
    return (
      <Screen header={header}>
        <Card style={styles.empty}>
          <AppText style={styles.emptyTitle}>No workouts yet</AppText>
          <AppText variant="small" tone="muted" center>
            Finish your first session and it will land here with AMRAP reps, estimated 1RMs, and
            the weight you earned for next time.
          </AppText>
        </Card>
      </Screen>
    )
  }

  return (
    <Screen header={header}>
      <Stack>
        <Section>
          {data.sessions.map((session, index) => (
            <HistoryItem
              key={session.id}
              session={session}
              divider={index > 0}
              open={openId === session.id}
              onToggle={() => setOpenId(openId === session.id ? null : session.id)}
            />
          ))}
        </Section>
      </Stack>
    </Screen>
  )
}

function HistoryItem({
  session,
  open,
  divider,
  onToggle,
}: {
  session: SessionRecord
  open: boolean
  divider: boolean
  onToggle: () => void
}) {
  const { data } = useApp()
  const styles = useStyles(createStyles)
  const { colors } = useTheme()
  const days = programDays(data.t3ByDay)
  const day = days.find((item) => item.id === session.dayId) ?? days[0]
  const successes = session.exercises.filter((exercise) => exercise.outcome?.success).length

  return (
    <View style={divider && styles.divider}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={({ pressed }) => [styles.head, pressed && styles.pressed]}
      >
        <View style={styles.dayBox}>
          <AppText variant="small" tone="accent" style={styles.dayBoxText}>
            {day.label}
          </AppText>
        </View>
        <View style={styles.main}>
          <AppText variant="body" numberOfLines={1} style={styles.focus}>
            {day.focus}
          </AppText>
          <AppText variant="tiny" tone="muted">
            {formatDate(session.startedAt)} · {formatTime(session.startedAt)}
          </AppText>
        </View>
        <AppText
          variant="tiny"
          tone={successes === session.exercises.length ? 'ok' : 'muted'}
          style={styles.score}
        >
          {successes}/{session.exercises.length}
        </AppText>
        <ChevronIcon open={open} size={16} color={colors.dim} />
      </Pressable>

      {open && (
        <View style={styles.body}>
          {session.exercises.map((exercise, index) => {
            const lift = resolveLift(data.lifts, exercise.liftId)
            const spec = stageSpec(exercise.tier, exercise.stage)
            const description = exercise.outcome ? describeOutcome(exercise.outcome) : null
            const warmupsDone = exercise.warmups.filter((warmup) => warmup.completed).length
            return (
              <View
                key={`${exercise.liftId}:${exercise.tier}`}
                style={[styles.exercise, index > 0 && styles.exerciseDivider]}
              >
                <View style={styles.exHead}>
                  <TierDot tier={exercise.tier} size="sm" />
                  <AppText variant="small" style={styles.exName}>
                    {lift.name}
                  </AppText>
                  <AppText variant="tiny" tone="muted">
                    {schemeLabel(spec.sets, spec.reps)} · {formatWeight(exercise.weight)} lb
                  </AppText>
                </View>

                <View style={styles.setChips}>
                  {exercise.sets.map((set, setIndex) => {
                    const short = set.reps !== null && set.reps < set.target
                    const state = set.amrap
                      ? 'amrap'
                      : set.reps === null
                        ? 'none'
                        : short
                          ? 'short'
                          : 'ok'
                    return (
                      <View
                        key={setIndex}
                        style={[styles.setChip, { backgroundColor: CHIP_BG[state](colors) }]}
                        accessibilityLabel={
                          set.reps === null
                            ? `Set ${setIndex + 1}: not logged (${set.target}${set.amrap ? '+' : ''} reps)`
                            : `Set ${setIndex + 1}: ${set.reps} of ${set.target}${set.amrap ? '+' : ''} reps`
                        }
                      >
                        <AppText
                          variant="caption"
                          tone={SET_CHIP_TONES[state]}
                          style={styles.setChipText}
                        >
                          {set.amrap
                            ? `AMRAP ${set.reps ?? '–'}`
                            : set.reps === null
                              ? '–'
                              : set.reps}
                        </AppText>
                      </View>
                    )
                  })}
                </View>

                {exercise.warmups.length > 0 && (
                  <View style={styles.warmups}>
                    <AppText variant="tiny" tone="muted">
                      Warmups
                    </AppText>
                    <View style={styles.setChips}>
                      {exercise.warmups.map((warmup, warmupIndex) => (
                        <View
                          key={warmupIndex}
                          style={[
                            styles.setChip,
                            styles.warmupChip,
                            warmup.completed && styles.warmupChipOk,
                          ]}
                          accessibilityLabel={`${formatWeight(warmup.weight)} lb × ${
                            warmup.reps
                          } — ${warmup.completed ? 'completed' : 'not logged'}`}
                        >
                          <AppText
                            variant="caption"
                            tone={warmup.completed ? 'ok' : 'muted'}
                            style={styles.setChipText}
                          >
                            {formatWeight(warmup.weight)}
                          </AppText>
                        </View>
                      ))}
                    </View>
                    <AppText variant="tiny" tone="muted">
                      {warmupsDone}/{exercise.warmups.length}
                    </AppText>
                  </View>
                )}

                {(description !== null || exercise.e1rm !== null) && (
                  <View style={styles.foot}>
                    {description && (
                      <AppText
                        variant="tiny"
                        tone={
                          description.tone === 'ok'
                            ? 'ok'
                            : description.tone === 'miss'
                              ? 'miss'
                              : 'muted'
                        }
                        style={styles.outcome}
                      >
                        {description.title}{' '}
                        <AppText variant="tiny" tone="muted">
                          · {description.detail}
                        </AppText>
                      </AppText>
                    )}
                    {exercise.e1rm !== null && (
                      <AppText variant="tiny" tone="muted">
                        e1RM {exercise.e1rm} lb
                      </AppText>
                    )}
                  </View>
                )}
              </View>
            )
          })}
          <AppText variant="tiny" tone="muted">
            Started {formatTime(session.startedAt)}
            {session.finishedAt ? ` · finished ${formatTime(session.finishedAt)}` : ''}
          </AppText>
        </View>
      )}
    </View>
  )
}

const CHIP_BG = {
  none: (colors: Colors) => colors.surface2,
  ok: (colors: Colors) => colors.okSoft,
  short: (colors: Colors) => colors.shortSoft,
  amrap: (colors: Colors) => colors.accentSoft,
} as const

const SET_CHIP_TONES = {
  none: 'muted',
  ok: 'ok',
  short: 'short',
  amrap: 'accent',
} as const

const createStyles = (colors: Colors) => StyleSheet.create({
  empty: {
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    alignItems: 'center' as const,
    gap: spacing.sm,
  },
  emptyTitle: {
    fontWeight: '600' as const,
  },
  divider: {
    borderTopWidth: hairline,
    borderTopColor: colors.line,
  },
  head: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 60,
  },
  pressed: {
    backgroundColor: colors.surface2,
  },
  dayBox: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.accentSoft,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  dayBoxText: {
    fontWeight: '600' as const,
  },
  main: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  focus: {
    fontWeight: '500' as const,
  },
  score: {
    fontVariant: ['tabular-nums' as const],
  },
  body: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  exercise: {
    gap: spacing.sm,
  },
  exerciseDivider: {
    borderTopWidth: hairline,
    borderTopColor: colors.line,
    paddingTop: spacing.md,
  },
  exHead: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    flexWrap: 'wrap' as const,
    gap: spacing.sm,
  },
  exName: {
    fontWeight: '500' as const,
    marginRight: 'auto' as const,
  },
  setChips: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 6,
  },
  setChip: {
    minWidth: 36,
    height: 28,
    paddingHorizontal: 8,
    borderRadius: radius.xs,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: colors.surface2,
  },
  setChipText: {
    fontVariant: ['tabular-nums' as const],
    fontWeight: '500' as const,
  },
  warmups: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    flexWrap: 'wrap' as const,
    gap: spacing.sm,
  },
  warmupChip: {
    minWidth: 28,
    height: 24,
    paddingHorizontal: 6,
  },
  warmupChipOk: {
    backgroundColor: colors.okSoft,
  },
  foot: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    flexWrap: 'wrap' as const,
    gap: spacing.sm,
  },
  outcome: {
    flexShrink: 1,
    fontWeight: '500' as const,
  },
})
