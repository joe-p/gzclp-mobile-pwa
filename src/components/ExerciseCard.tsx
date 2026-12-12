import { useState } from 'react'
import { Pressable, View, StyleSheet } from 'react-native'
import { applyProgression, describeOutcome, exerciseSucceeded } from '../domain/progression'
import { resolveLift, schemeLabel, stageSpec, t3TargetLabel } from '../domain/program'
import { isSetLogged, loggedReps, setHitTarget, stageRepsTarget } from '../domain/session'
import type { ExerciseRecord } from '../domain/types'
import { formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { radius, spacing, useStyles, useTheme } from '../theme'
import type { Colors } from '../theme'
import { ExerciseEditSheet } from './ExerciseEditSheet'
import { CheckIcon, ChevronRightIcon, XIcon } from './icons'
import { AppText } from './ui/AppText'
import { Card } from './ui/Card'
import { TierDot } from './ui/TierDot'

interface ExerciseCardProps {
  exercise: ExerciseRecord
  lockedSetIndex: number | null
  onLogSet: (setIndex: number, reps: number | null) => void
  onToggleWarmup: (warmupIndex: number, completed: boolean) => void
}

export function ExerciseCard({
  exercise,
  lockedSetIndex,
  onLogSet,
  onToggleWarmup,
}: ExerciseCardProps) {
  const { data } = useApp()
  const [editing, setEditing] = useState(false)
  const styles = useStyles(createStyles)
  const { colors } = useTheme()
  const lift = resolveLift(data.lifts, exercise.liftId)
  const spec = stageSpec(exercise.tier, exercise.stage)
  const logged = exercise.sets.filter(isSetLogged).length
  const firstOpen = exercise.sets.findIndex((set) => !isSetLogged(set))
  const complete = firstOpen === -1
  const passed = exerciseSucceeded(exercise)
  const isT3 = exercise.tier === 'T3'
  const reps = { logged: loggedReps(exercise.sets), target: stageRepsTarget(exercise.sets) }
  const outcome = complete
    ? applyProgression(
        exercise.liftId,
        exercise.tier,
        { weight: exercise.weight, stage: exercise.stage },
        passed,
      )
    : null
  const preview = outcome ? describeOutcome(outcome) : null

  return (
    <>
      <Card padded={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit ${lift.name} log`}
          onPress={() => setEditing(true)}
          style={({ pressed }) => [styles.head, pressed && styles.pressed]}
        >
          <TierDot tier={exercise.tier} size="lg" />
          <View style={styles.title}>
            <View style={styles.headline}>
              <AppText numberOfLines={1} style={styles.name}>
                {lift.name}
              </AppText>
              {exercise.weight > 0 && (
                <AppText variant="tiny" tone="muted" style={styles.weight}>
                  {formatWeight(exercise.weight)} lb
                </AppText>
              )}
            </View>
            <AppText variant="tiny" tone="muted">
              {schemeLabel(spec.sets, spec.reps)}
              {isT3 ? ' · accessory' : ` · stage ${exercise.stage + 1}/3`}
            </AppText>
          </View>
          <View style={styles.trailing}>
            {complete ? (
              passed ? (
                <CheckIcon size={18} color={colors.ok} />
              ) : (
                <XIcon size={18} color={colors.miss} />
              )
            ) : (
              <AppText variant="small" tone="muted" style={styles.count}>
                {logged}/{exercise.sets.length}
              </AppText>
            )}
            <ChevronRightIcon size={16} color={colors.dim} />
          </View>
        </Pressable>

        <View style={styles.body}>
          {exercise.warmups.length > 0 && (
            <View style={styles.progressRow}>
              <AppText variant="tiny" tone="muted" style={styles.rowLabel}>
                Warmups
              </AppText>
              <View style={styles.chips}>
                {exercise.warmups.map((warmup, index) => (
                  <View
                    key={`${warmup.weight}-${warmup.reps}-${index}`}
                    style={[styles.chip, warmup.completed && styles.chipOk]}
                    accessibilityLabel={`Warmup ${index + 1}: ${formatWeight(
                      warmup.weight,
                    )} lb × ${warmup.reps} reps${warmup.completed ? ' · done' : ''}`}
                  >
                    <AppText
                      variant="caption"
                      tone={warmup.completed ? 'accent' : 'muted'}
                      style={styles.chipText}
                    >
                      {formatWeight(warmup.weight)}×{warmup.reps}
                    </AppText>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.progressRow}>
            <AppText variant="tiny" tone="muted" style={styles.rowLabel}>
              Sets
            </AppText>
            <View style={styles.chips}>
              {exercise.sets.map((set, index) => {
                const state = set.reps === null ? 'open' : setHitTarget(set) ? 'ok' : 'short'
                const target = `${set.target}${set.amrap ? '+' : ''} reps`
                const result =
                  set.reps === null
                    ? 'not logged'
                    : `${set.reps} reps${
                        set.reps >= set.target
                          ? set.reps > set.target && !set.amrap
                            ? ' (extra)'
                            : ''
                          : ` (${set.target - set.reps} short)`
                      }`
                const chip = CHIP_STATES[state](colors)
                return (
                  <View
                    key={index}
                    style={[styles.chip, { backgroundColor: chip.background }]}
                    accessibilityLabel={`Set ${index + 1}: ${target} · ${result}`}
                  >
                    <AppText variant="caption" style={[styles.chipText, { color: chip.text }]}>
                      {index + 1}
                      {set.amrap ? '+' : ''}
                    </AppText>
                    {set.reps !== null && (
                      <AppText
                        style={[styles.setChipReps, { color: chip.text }]}
                      >
                        {set.reps}
                      </AppText>
                    )}
                  </View>
                )
              })}
            </View>
          </View>

          <View style={styles.progressRow}>
            <AppText variant="tiny" tone="muted" style={styles.rowLabel}>
              Reps
            </AppText>
            <AppText variant="tiny" tone="muted" style={styles.repCount}>
              {reps.logged}/{reps.target}
            </AppText>
            <AppText variant="tiny" tone="dim" style={styles.progressNote}>
              {complete
                ? passed
                  ? isT3
                    ? 'adds 5 lb'
                    : 'stage hit'
                  : isT3
                    ? 'holds weight'
                    : `${reps.target - reps.logged} short`
                : isT3
                  ? `${t3TargetLabel()} target`
                  : 'stage total'}
            </AppText>
          </View>

          {preview && (
            <View style={[styles.preview, { backgroundColor: PREVIEW_BACKGROUND[preview.tone](colors) }]}>
              <AppText variant="tiny" tone="muted" style={styles.previewLabel}>
                Next time
              </AppText>
              <AppText variant="small" tone={preview.tone} style={styles.previewValue}>
                {preview.title}
              </AppText>
              <AppText variant="tiny" tone="muted" style={styles.previewDetail}>
                {preview.detail}
              </AppText>
            </View>
          )}
        </View>
      </Card>

      {editing && (
        <ExerciseEditSheet
          exercise={exercise}
          lockedSetIndex={lockedSetIndex}
          onClose={() => setEditing(false)}
          onLogSet={onLogSet}
          onToggleWarmup={onToggleWarmup}
        />
      )}
    </>
  )
}

const CHIP_STATES = {
  open: (colors: Colors) => ({ background: colors.surface2, text: colors.muted }),
  ok: (colors: Colors) => ({ background: colors.okSoft, text: colors.ok }),
  short: (colors: Colors) => ({ background: colors.shortSoft, text: colors.short }),
} as const

const PREVIEW_BACKGROUND = {
  ok: (colors: Colors) => colors.okSoft,
  miss: (colors: Colors) => colors.missSoft,
  muted: (colors: Colors) => colors.surface2,
} as const

const createStyles = (colors: Colors) => StyleSheet.create({
  head: {
    minHeight: 64,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  pressed: {
    backgroundColor: colors.surface2,
  },
  title: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  headline: {
    flexDirection: 'row' as const,
    alignItems: 'baseline' as const,
    flexWrap: 'wrap' as const,
    gap: 6,
  },
  name: {
    fontWeight: '600' as const,
    fontSize: 17,
    lineHeight: 22,
    flexShrink: 1,
  },
  weight: {
    fontVariant: ['tabular-nums' as const],
  },
  trailing: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 6,
    flexShrink: 0,
  },
  count: {
    fontVariant: ['tabular-nums' as const],
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  progressRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    flexWrap: 'wrap' as const,
    gap: spacing.sm,
  },
  rowLabel: {
    fontWeight: '500' as const,
  },
  repCount: {
    fontVariant: ['tabular-nums' as const],
    fontWeight: '500' as const,
  },
  progressNote: {
    marginLeft: 'auto' as const,
  },
  chips: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 4,
    marginLeft: 'auto' as const,
  },
  chip: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    minHeight: 20,
    borderRadius: radius.xs,
    backgroundColor: colors.surface2,
  },
  chipOk: {
    backgroundColor: colors.accentSoft,
  },
  chipText: {
    fontWeight: '500' as const,
    fontVariant: ['tabular-nums' as const],
  },
  setChipReps: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '600' as const,
    opacity: 0.9,
  },
  preview: {
    flexDirection: 'row' as const,
    alignItems: 'baseline' as const,
    flexWrap: 'wrap' as const,
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    marginTop: 2,
  },
  previewLabel: {
    fontWeight: '500' as const,
  },
  previewValue: {
    fontWeight: '600' as const,
    fontVariant: ['tabular-nums' as const],
  },
  previewDetail: {
    fontWeight: '400' as const,
  },
})
