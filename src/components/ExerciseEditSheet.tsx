import { useEffect } from 'react'
import { exerciseSucceeded } from '../domain/progression'
import { resolveLift, schemeLabel, stageSpec, t3TargetLabel } from '../domain/program'
import { isSetLocked, isSetLogged, loggedReps, repsToCatchUp, stageRepsTarget } from '../domain/session'
import type { ExerciseRecord } from '../domain/types'
import { formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { XIcon } from './icons'
import { SetRow } from './SetRow'
import { WarmupRow } from './WarmupRow'

interface ExerciseEditSheetProps {
  exercise: ExerciseRecord
  /** Index of the set rest is currently holding back in this lift, if any. */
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
  const lift = resolveLift(data.lifts, exercise.liftId)
  const spec = stageSpec(exercise.tier, exercise.stage)
  const firstOpen = exercise.sets.findIndex((set) => !isSetLogged(set))
  const totals = { logged: loggedReps(exercise.sets), target: stageRepsTarget(exercise.sets) }
  const passed = exerciseSucceeded(exercise)
  const titleId = `edit-${exercise.liftId}-${exercise.tier}`

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div className="sheet exercise-edit" onClick={(event) => event.stopPropagation()}>
        <div className="sheet-handle" aria-hidden="true" />

        <div className="exercise-edit-head">
          <span className={`tier-dot tier-${exercise.tier.toLowerCase()}`}>{exercise.tier}</span>
          <div className="exercise-edit-title">
            <span className="eyebrow">Edit log</span>
            <h2 id={titleId}>{lift.name}</h2>
            <p className="muted small">
              {schemeLabel(spec.sets, spec.reps)} · {formatWeight(exercise.weight)} lb
              {exercise.tier === 'T3'
                ? ` · accessory · ${t3TargetLabel()} adds 5 lb`
                : ` · stage ${exercise.stage + 1}/3`}
            </p>
          </div>
          <button
            type="button"
            className="exercise-edit-close"
            aria-label="Close edit log"
            autoFocus
            onClick={onClose}
          >
            <XIcon />
          </button>
        </div>

        <ul className="set-list">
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
        </ul>

        <button type="button" className="btn btn-primary btn-block" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  )
}
