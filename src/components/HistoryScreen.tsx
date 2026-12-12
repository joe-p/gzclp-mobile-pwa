import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { describeOutcome } from '../domain/progression'
import { programDays, resolveLift, schemeLabel, stageSpec } from '../domain/program'
import type { SessionRecord } from '../domain/types'
import { formatDate, formatTime, formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { colors, radius, spacing } from '../theme'
import { ChevronIcon } from './icons'
import { AppText } from './ui/AppText'
import { Card } from './ui/Card'
import { Screen, Stack } from './ui/Screen'
import { TierDot } from './ui/TierDot'

export function HistoryScreen() {
  const { data } = useApp()
  const [openId, setOpenId] = useState<string | null>(null)

  if (data.sessions.length === 0) {
    return (
      <Screen>
        <Stack>
          <AppText variant="screenTitle" style={styles.title}>
            History
          </AppText>
          <Card style={styles.empty}>
            <AppText style={styles.emptyTitle}>No workouts yet</AppText>
            <AppText variant="small" tone="muted" center>
              Finish your first session and it will land here with AMRAP reps, estimated 1RMs, and
              the weight you earned for next time.
            </AppText>
          </Card>
        </Stack>
      </Screen>
    )
  }

  return (
    <Screen>
      <Stack>
        <View>
          <AppText variant="screenTitle" style={styles.title}>
            History
          </AppText>
          <AppText variant="small" tone="muted" style={styles.count}>
            {data.sessions.length} session{data.sessions.length === 1 ? '' : 's'} logged
          </AppText>
        </View>
        <View style={styles.list}>
          {data.sessions.map((session) => (
            <HistoryItem
              key={session.id}
              session={session}
              open={openId === session.id}
              onToggle={() => setOpenId(openId === session.id ? null : session.id)}
            />
          ))}
        </View>
      </Stack>
    </Screen>
  )
}

function HistoryItem({
  session,
  open,
  onToggle,
}: {
  session: SessionRecord
  open: boolean
  onToggle: () => void
}) {
  const { data } = useApp()
  const days = programDays(data.t3ByDay)
  const day = days.find((item) => item.id === session.dayId) ?? days[0]
  const successes = session.exercises.filter((exercise) => exercise.outcome?.success).length

  return (
    <View style={[styles.item, open && styles.itemOpen]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={({ pressed }) => [styles.head, pressed && styles.pressed]}
      >
        <View style={styles.dayBox}>
          <AppText style={styles.dayBoxText}>{day.label}</AppText>
        </View>
        <View style={styles.main}>
          <AppText variant="small" style={styles.focus}>
            {day.focus}
          </AppText>
          <AppText variant="tiny" tone="muted">
            {formatDate(session.startedAt)} · {formatTime(session.startedAt)}
          </AppText>
        </View>
        <AppText
          variant="small"
          tone={successes === session.exercises.length ? 'ok' : 'muted'}
          style={styles.score}
        >
          {successes}/{session.exercises.length}
        </AppText>
        <ChevronIcon open={open} size={18} color={colors.dim} />
      </Pressable>

      {open && (
        <View style={styles.body}>
          {session.exercises.map((exercise) => {
            const lift = resolveLift(data.lifts, exercise.liftId)
            const spec = stageSpec(exercise.tier, exercise.stage)
            const description = exercise.outcome ? describeOutcome(exercise.outcome) : null
            const warmupsDone = exercise.warmups.filter((warmup) => warmup.completed).length
            return (
              <View key={`${exercise.liftId}:${exercise.tier}`} style={styles.exercise}>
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
                  {exercise.sets.map((set, index) => {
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
                        key={index}
                        style={[styles.setChip, SET_CHIP_STATES[state]]}
                        accessibilityLabel={
                          set.reps === null
                            ? `Set ${index + 1}: not logged (${set.target}${set.amrap ? '+' : ''} reps)`
                            : `Set ${index + 1}: ${set.reps} of ${set.target}${set.amrap ? '+' : ''} reps`
                        }
                      >
                        <AppText style={[styles.setChipText, SET_CHIP_TEXT[state]]}>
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
                      {exercise.warmups.map((warmup, index) => (
                        <View
                          key={index}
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
                            style={[
                              styles.warmupChipText,
                              warmup.completed && { color: colors.ok },
                            ]}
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

const SET_CHIP_STATES = {
  none: {},
  ok: { backgroundColor: colors.okSoft },
  short: { backgroundColor: colors.shortSoft },
  amrap: { backgroundColor: colors.accentSoft },
} as const

const SET_CHIP_TEXT = {
  none: { color: colors.muted },
  ok: { color: colors.ok },
  short: { color: colors.short },
  amrap: { color: colors.accent },
} as const

const styles = StyleSheet.create({
  title: {
    marginTop: spacing.sm,
    marginHorizontal: 2,
  },
  count: {
    marginTop: 2,
  },
  list: {
    gap: 10,
  },
  item: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  itemOpen: {
    borderColor: colors.lineStrong,
    backgroundColor: colors.surface2,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: 14,
  },
  pressed: {
    opacity: 0.75,
  },
  dayBox: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.surface3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBoxText: {
    fontSize: 12,
    fontWeight: '800',
  },
  main: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  focus: {
    fontWeight: '700',
    fontSize: 14,
  },
  score: {
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  body: {
    gap: spacing.md,
    paddingHorizontal: 14,
    paddingBottom: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  exercise: {
    gap: spacing.sm,
    paddingTop: 0,
  },
  exHead: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  exName: {
    fontWeight: '700',
    marginRight: 'auto',
  },
  setChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  setChip: {
    minWidth: 34,
    height: 28,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface3,
  },
  setChipText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  warmups: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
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
  warmupChipText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: colors.muted,
    fontVariant: ['tabular-nums'],
  },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  outcome: {
    flexShrink: 1,
    fontWeight: '700',
  },
  empty: {
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  emptyTitle: {
    fontWeight: '800',
    marginBottom: 6,
  },
})
