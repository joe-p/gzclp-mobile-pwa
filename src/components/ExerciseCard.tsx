import { useState } from 'react'
import { createPortal } from 'react-dom'
import { describeOutcome, applyProgression, exerciseSucceeded } from '../domain/progression'
import { resolveLift, schemeLabel, stageSpec, t3TargetLabel } from '../domain/program'
import { isSetLogged, loggedReps, setHitTarget, stageRepsTarget } from '../domain/session'
import type { ExerciseRecord } from '../domain/types'
import { formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { ExerciseEditSheet } from './ExerciseEditSheet'
import { CheckIcon, EditIcon } from './icons'

interface ExerciseCardProps {
  exercise: ExerciseRecord
  /** Index of the set rest is currently holding back in this lift, if any. */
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
  // Sets are logged in order: everything after the first open set stays locked.
  const firstOpen = exercise.sets.findIndex((set) => !isSetLogged(set))
  const complete = firstOpen === -1
  // The stage is judged on total reps, so the lift only passes once the sum clears.
  // T3 is judged on 15 + 15 + 25 instead, which is what `exerciseSucceeded` checks.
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
    <section className={`exercise tier-border-${exercise.tier.toLowerCase()}`}>
      <div className="exercise-head">
        <span className={`tier-dot tier-${exercise.tier.toLowerCase()}`}>{exercise.tier}</span>
        <span className="exercise-title">
          <span className="exercise-headline">
            <span className="exercise-scheme">{schemeLabel(spec.sets, spec.reps)}</span>
            <span className="exercise-name">{lift.name}</span>
            {exercise.weight > 0 && (
              <span className="exercise-weight">
                {formatWeight(exercise.weight)}
                <small>lb</small>
              </span>
            )}
          </span>
          <span className="exercise-sub">
            <span className="exercise-stage">
              {isT3 ? `accessory · ${t3TargetLabel()} adds 5 lb` : `stage ${exercise.stage + 1}/3`}
            </span>
          </span>
        </span>
        <span
          className={`exercise-count ${complete ? (passed ? 'is-done' : 'is-missed') : ''}`}
          aria-label={
            complete
              ? passed
                ? `All ${reps.target} reps hit`
                : `All sets logged, ${reps.target - reps.logged} reps short of ${reps.target}`
              : `${logged} of ${exercise.sets.length} sets logged`
          }
        >
          {complete ? (passed ? '✓' : '✗') : `${logged}/${exercise.sets.length}`}
        </span>
        <button
          type="button"
          className="exercise-edit-icon"
          aria-label={`Edit ${lift.name} log`}
          aria-haspopup="dialog"
          title="Edit log"
          onClick={() => setEditing(true)}
        >
          <EditIcon />
        </button>
      </div>

      <div className="exercise-body exercise-body-view">
        <div className="exercise-progress">
          {exercise.warmups.length > 0 && (
            <div className="progress-row">
              <span className="progress-label">Warmups</span>
              <span className="progress-count">
                {warmupsDone}/{exercise.warmups.length}
              </span>
              <span className="progress-chips">
                {exercise.warmups.map((warmup, index) => (
                  <span
                    key={`${warmup.weight}-${warmup.reps}-${index}`}
                    className={`progress-chip ${warmup.completed ? 'is-ok' : ''}`}
                    title={`Warmup ${index + 1}: ${formatWeight(warmup.weight)} lb × ${warmup.reps} reps${warmup.completed ? ' · done' : ''}`}
                  >
                    {formatWeight(warmup.weight)}×{warmup.reps}
                    {warmup.completed && <CheckIcon />}
                  </span>
                ))}
              </span>
            </div>
          )}

          <div className="progress-row">
            <span className="progress-label">Sets</span>
            <span className="progress-count">
              {logged}/{exercise.sets.length}
            </span>
            <span className="progress-chips">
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
                  <span
                    key={index}
                    className={`progress-chip set-pill is-${state}`}
                    title={`Set ${index + 1}: ${target} · ${result}`}
                  >
                    {index + 1}
                    {set.amrap ? '+' : ''}
                    {set.reps !== null && <small className="set-pill-reps">{set.reps}</small>}
                  </span>
                )
              })}
            </span>
          </div>

          <div className="progress-row">
            <span className="progress-label">Reps</span>
            <span className="progress-count">
              {reps.logged}/{reps.target}
            </span>
            <span className="progress-note">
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
            </span>
          </div>
        </div>

        {preview && (
          <div className={`next-preview tone-${preview.tone}`}>
            <span className="next-label">Next time</span>
            <span className="next-value">{preview.title}</span>
            <span className="next-detail">{preview.detail}</span>
          </div>
        )}
      </div>

      {editing &&
        createPortal(
          <ExerciseEditSheet
            exercise={exercise}
            lockedSetIndex={lockedSetIndex}
            onClose={() => setEditing(false)}
            onLogSet={onLogSet}
            onToggleWarmup={onToggleWarmup}
          />,
          document.body,
        )}
    </section>
  )
}
