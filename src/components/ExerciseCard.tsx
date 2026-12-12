import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { applyProgression, describeOutcome, exerciseSucceeded } from '../domain/progression'
import { resolveLift, schemeLabel, stageSpec, t3TargetLabel } from '../domain/program'
import { isSetLogged, loggedReps, setHitTarget, stageRepsTarget } from '../domain/session'
import type { ExerciseRecord } from '../domain/types'
import { formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { colors, radius, tierColor } from '../theme'
import { ExerciseEditSheet } from './ExerciseEditSheet'
import { CheckIcon, EditIcon } from './icons'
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
  const lift = resolveLift(data.lifts, exercise.liftId)
  const spec = stageSpec(exercise.tier, exercise.stage)
  const logged = exercise.sets.filter(isSetLogged).length
  const warmupsDone = exercise.warmups.filter((warmup) => warmup.completed).length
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
      <Card
        padded={false}
        style={[
          styles.card,
          {
            borderColor: colors.line,
            borderLeftColor: tierColor(exercise.tier),
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit ${lift.name} log`}
          onPress={() => setEditing(true)}
          style={({ pressed }) => [styles.head, pressed && styles.pressed]}
        >
          <TierDot tier={exercise.tier} size="lg" />
          <View style={styles.title}>
            <View style={styles.headline}>
              <AppText variant="tiny" tone="muted" style={styles.scheme}>
                {schemeLabel(spec.sets, spec.reps)}
              </AppText>
              <AppText numberOfLines={1} style={styles.name}>
                {lift.name}
              </AppText>
              {exercise.weight > 0 && (
                <View style={styles.weightWrap}>
                  <AppText variant="tiny" tone="dim" style={styles.at}>
                    @
                  </AppText>
                  <AppText style={styles.weight}>
                    {formatWeight(exercise.weight)}
                    <AppText variant="tiny" tone="muted" style={styles.unit}>
                      {' '}
                      lb
                    </AppText>
                  </AppText>
                </View>
              )}
            </View>
            <AppText variant="tiny" tone="dim" style={styles.sub}>
              {isT3 ? 'accessory' : `stage ${exercise.stage + 1}/3`}
            </AppText>
          </View>
          <AppText
            variant="tiny"
            tone={complete ? (passed ? 'ok' : 'miss') : 'muted'}
            style={styles.count}
            accessibilityLabel={
              complete
                ? passed
                  ? `All ${reps.target} reps hit`
                  : `All sets logged, ${reps.target - reps.logged} reps short of ${reps.target}`
                : `${logged} of ${exercise.sets.length} sets logged`
            }
          >
            {complete ? (passed ? '✓' : '✗') : `${logged}/${exercise.sets.length}`}
          </AppText>
          <View style={styles.editIcon}>
            <EditIcon size={16} color={colors.muted} />
          </View>
        </Pressable>

        <View style={styles.body}>
          {exercise.warmups.length > 0 && (
            <View style={styles.progressRow}>
              <AppText variant="label" style={styles.progressLabel}>
                Warmups
              </AppText>
              <AppText variant="tiny" tone="dim" style={styles.progressCount}>
                {warmupsDone}/{exercise.warmups.length}
              </AppText>
              <View style={styles.chips}>
                {exercise.warmups.map((warmup, index) => (
                  <View
                    key={`${warmup.weight}-${warmup.reps}-${index}`}
                    style={[styles.chip, warmup.completed && styles.chipOk]}
                  >
                    <AppText
                      style={[
                        styles.chipText,
                        warmup.completed && styles.chipTextOk,
                      ]}
                      accessibilityLabel={`Warmup ${index + 1}: ${formatWeight(
                        warmup.weight,
                      )} lb × ${warmup.reps} reps${warmup.completed ? ' · done' : ''}`}
                    >
                      {formatWeight(warmup.weight)}×{warmup.reps}
                    </AppText>
                    {warmup.completed && <CheckIcon size={11} color={colors.ok} />}
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.progressRow}>
            <AppText variant="label" style={styles.progressLabel}>
              Sets
            </AppText>
            <AppText variant="tiny" tone="dim" style={styles.progressCount}>
              {logged}/{exercise.sets.length}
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
                return (
                  <View
                    key={index}
                    style={[styles.chip, styles.setChip, CHIP_STATES[state]]}
                    accessibilityLabel={`Set ${index + 1}: ${target} · ${result}`}
                  >
                    <AppText style={[styles.chipText, CHIP_TEXT_STATES[state]]}>
                      {index + 1}
                      {set.amrap ? '+' : ''}
                    </AppText>
                    {set.reps !== null && (
                      <AppText style={[styles.setChipReps, CHIP_TEXT_STATES[state]]}>
                        ·{set.reps}
                      </AppText>
                    )}
                  </View>
                )
              })}
            </View>
          </View>

          <View style={styles.progressRow}>
            <AppText variant="label" style={styles.progressLabel}>
              Reps
            </AppText>
            <AppText variant="tiny" tone="dim" style={styles.progressCount}>
              {reps.logged}/{reps.target}
            </AppText>
            <AppText variant="caption" tone="dim" style={styles.progressNote}>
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
            <View style={[styles.preview, PREVIEW_TONES[preview.tone]]}>
              <AppText variant="caption" tone="muted" style={styles.previewLabel}>
                Next time
              </AppText>
              <AppText variant="small" style={[styles.previewValue, PREVIEW_TEXT[preview.tone]]}>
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
  open: {},
  ok: { backgroundColor: colors.okSoft, borderColor: 'rgba(94,224,138,0.24)' },
  short: { backgroundColor: colors.shortSoft, borderColor: 'rgba(255,200,97,0.24)' },
} as const

const CHIP_TEXT_STATES = {
  open: { color: colors.muted },
  ok: { color: colors.ok },
  short: { color: colors.short },
} as const

const PREVIEW_TONES = {
  ok: {
    borderColor: 'rgba(94, 224, 138, 0.3)',
    backgroundColor: colors.okSoft,
  },
  miss: {
    borderColor: 'rgba(255, 128, 128, 0.3)',
    backgroundColor: colors.missSoft,
  },
  muted: {
    borderColor: colors.line,
    backgroundColor: colors.surface3,
  },
} as const

const PREVIEW_TEXT = {
  ok: { color: colors.ok },
  miss: { color: colors.miss },
  muted: { color: colors.muted },
} as const

const styles = StyleSheet.create({
  card: {
    borderLeftWidth: 3,
  },
  head: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  pressed: {
    opacity: 0.8,
  },
  title: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  headline: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 6,
  },
  scheme: {
    fontWeight: '700',
    fontSize: 11,
    lineHeight: 15,
  },
  name: {
    fontWeight: '800',
    fontSize: 15,
    lineHeight: 19,
    flexShrink: 1,
  },
  weightWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  at: {
    fontWeight: '800',
    marginRight: 3,
  },
  weight: {
    fontWeight: '800',
    fontSize: 13.5,
    lineHeight: 17,
    fontVariant: ['tabular-nums'],
  },
  unit: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  sub: {
    fontWeight: '600',
    fontSize: 10.5,
  },
  count: {
    minWidth: 30,
    textAlign: 'right',
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  editIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface3,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  body: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    gap: 7,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
    minHeight: 20,
  },
  progressLabel: {
    fontSize: 9,
    letterSpacing: 0.8,
  },
  progressCount: {
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    fontSize: 10,
  },
  progressNote: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginLeft: 'auto',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 1,
    minHeight: 18,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.xs,
    backgroundColor: colors.surface3,
  },
  chipOk: {
    borderColor: 'rgba(94, 224, 138, 0.24)',
    backgroundColor: colors.okSoft,
  },
  chipText: {
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    color: colors.muted,
  },
  chipTextOk: {
    color: colors.ok,
  },
  setChip: {
    minWidth: 24,
    paddingHorizontal: 5,
  },
  setChipReps: {
    fontSize: 8.5,
    lineHeight: 10,
    fontWeight: '800',
    opacity: 0.9,
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 2,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: radius.sm,
    marginTop: 2,
  },
  previewLabel: {
    fontSize: 8.5,
    letterSpacing: 0.8,
  },
  previewValue: {
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  previewDetail: {
    fontWeight: '600',
  },
})
