import { ScrollView, View, StyleSheet } from 'react-native'
import { exerciseSucceeded } from '../domain/progression'
import { resolveLift, schemeLabel, stageSpec, t3TargetLabel } from '../domain/program'
import { isSetLocked, isSetLogged, loggedReps, repsToCatchUp, stageRepsTarget } from '../domain/session'
import type { ExerciseRecord } from '../domain/types'
import { formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { spacing, useStyles, useTheme } from '../theme'
import type { Colors } from '../theme'
import { XIcon } from './icons'
import { SetRow } from './SetRow'
import { WarmupRow } from './WarmupRow'
import { AppText } from './ui/AppText'
import { Button } from './ui/Button'
import { Sheet } from './ui/Sheet'
import { TierDot } from './ui/TierDot'

interface ExerciseEditSheetProps {
  exercise: ExerciseRecord
  lockedSetIndex: number | null
  onClose: () => void
  onLogSet: (setIndex: number, reps: number | null) => void
  onToggleWarmup: (warmupIndex: number, completed: boolean) => void
}

/** The full logging controls, opened from a compact lift card. */
export function ExerciseEditSheet({
  exercise,
  lockedSetIndex,
  onClose,
  onLogSet,
  onToggleWarmup,
}: ExerciseEditSheetProps) {
  const { data } = useApp()
  const styles = useStyles(createStyles)
  const { colors } = useTheme()
  const lift = resolveLift(data.lifts, exercise.liftId)
  const spec = stageSpec(exercise.tier, exercise.stage)
  const firstOpen = exercise.sets.findIndex((set) => !isSetLogged(set))
  const totals = { logged: loggedReps(exercise.sets), target: stageRepsTarget(exercise.sets) }
  const passed = exerciseSucceeded(exercise)

  return (
    <Sheet visible onClose={onClose}>
      <View style={styles.head}>
        <TierDot tier={exercise.tier} size="lg" />
        <View style={styles.title}>
          <AppText variant="eyebrow">Edit log</AppText>
          <AppText variant="title" style={styles.name}>
            {lift.name}
          </AppText>
          <AppText variant="tiny" tone="muted">
            {schemeLabel(spec.sets, spec.reps)} · {formatWeight(exercise.weight)} lb
            {exercise.tier === 'T3'
              ? ` · accessory · ${t3TargetLabel()} adds 5 lb`
              : ` · stage ${exercise.stage + 1}/3`}
          </AppText>
        </View>
        <Button
          variant="ghost"
          compact
          accessibilityLabel="Close edit log"
          icon={<XIcon size={16} color={colors.muted} />}
          onPress={onClose}
          style={styles.close}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {exercise.warmups.map((warmup, index) => (
          <WarmupRow
            key={`${warmup.weight}-${warmup.reps}-${index}`}
            index={index}
            warmup={warmup}
            onToggle={onToggleWarmup}
          />
        ))}
        {exercise.sets.map((set, index) => (
          <SetRow
            key={index}
            index={index}
            set={set}
            tier={exercise.tier}
            e1rm={exercise.e1rm}
            locked={isSetLocked(exercise.sets, index) || index === lockedSetIndex}
            waitingOn={firstOpen === -1 ? null : firstOpen + 1}
            need={repsToCatchUp(exercise.sets, index, exercise.tier)}
            totals={totals}
            passed={passed}
            resting={index === lockedSetIndex}
            onLog={(reps) => onLogSet(index, reps)}
          />
        ))}
      </ScrollView>

      <Button label="Done" variant="primary" block onPress={onClose} style={styles.done} />
    </Sheet>
  )
}

const createStyles = (_colors: Colors) => StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  title: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  name: {
    fontSize: 20,
    lineHeight: 24,
  },
  close: {
    width: 36,
    minHeight: 36,
    paddingHorizontal: 0,
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  list: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  done: {
    marginTop: spacing.sm,
  },
})
