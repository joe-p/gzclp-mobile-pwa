import { useState } from 'react'
import { createPortal } from 'react-dom'
import { describeOutcome, applyProgression, exerciseSucceeded } from '../domain/progression'
import { resolveLift, schemeLabel, stageSpec } from '../domain/program'
import type { ExerciseRecord } from '../domain/types'
import { formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { ExerciseEditSheet } from './ExerciseEditSheet'
import { CheckIcon, ChevronIcon, EditIcon, XIcon } from './icons'

interface ExerciseCardProps {
  exercise: ExerciseRecord
  expanded: boolean
  /** Index of the set rest is currently holding back in this lift, if any. */
  lockedSetIndex: number | null
  onToggle: () => void
  onMarkSet: (setIndex: number, success: boolean | null) => void
  onLogAmrap: (reps: number) => void
  onToggleWarmup: (warmupIndex: number, completed: boolean) => void
}

export function ExerciseCard({
  exercise,
  expanded,
  lockedSetIndex,
  onToggle,
  onMarkSet,
  onLogAmrap,
  onToggleWarmup,
}: ExerciseCardProps) {
  const { data } = useApp()
  const [editing, setEditing] = useState(false)
  const lift = resolveLift(data.lifts, exercise.liftId)
  const spec = stageSpec(exercise.tier, exercise.stage)
  const logged = exercise.sets.filter((set) => set.success !== null).length
  const warmupsDone = exercise.warmups.filter((warmup) => warmup.completed).length
  // Sets are logged in order: everything after the first open set stays locked.
  const firstOpen = exercise.sets.findIndex((set) => set.success === null)
  const complete = firstOpen === -1
  const missed = exercise.sets.some((set) => set.success === false)
  const outcome = complete
    ? applyProgression(
        exercise.liftId,
        exercise.tier,
        { weight: exercise.weight, stage: exercise.stage },
        exerciseSucceeded(exercise),
      )
    : null
  const preview = outcome ? describeOutcome(outcome) : null

  return (
    <section
      className={`exercise ${expanded ? 'is-open' : ''} ${complete ? 'is-complete' : ''} tier-border-${exercise.tier.toLowerCase()}`}
    >
      <button type="button" className="exercise-head" onClick={onToggle} aria-expanded={expanded}>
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
              {exercise.tier === 'T3' ? 'accessory' : `stage ${exercise.stage + 1}/3`}
            </span>
          </span>
        </span>
        <span
          className={`exercise-count ${complete ? (missed ? 'is-missed' : 'is-done') : ''}`}
          aria-label={
            complete
              ? missed
                ? `All ${exercise.sets.length} sets logged, at least one missed`
                : `All ${exercise.sets.length} sets hit`
              : `${logged} of ${exercise.sets.length} sets logged`
          }
        >
          {complete ? (missed ? '✗' : '✓') : `${logged}/${exercise.sets.length}`}
        </span>
        <ChevronIcon open={expanded} />
      </button>

      {expanded && (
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
                  const state = set.success === null ? 'open' : set.success ? 'ok' : 'miss'
                  const target = `${set.target}${set.amrap ? '+' : ''} reps`
                  const result =
                    set.success === null
                      ? 'not logged'
                      : `${set.success ? 'hit' : 'missed'}${
                          set.amrap && set.reps !== null ? ` at ${set.reps} reps` : ''
                        }`
                  return (
                    <span
                      key={index}
                      className={`progress-chip set-pill is-${state}`}
                      title={`Set ${index + 1}: ${target} · ${result}`}
                    >
                      {index + 1}
                      {set.amrap ? '+' : ''}
                      {set.amrap && set.reps !== null && (
                        <small className="set-pill-reps">{set.reps}</small>
                      )}
                      {set.success === true && <CheckIcon />}
                      {set.success === false && <XIcon />}
                    </span>
                  )
                })}
              </span>
            </div>
          </div>

          {preview ? (
            <div className={`next-preview tone-${preview.tone}`}>
              <span className="next-label">Next time</span>
              <span className="next-value">{preview.title}</span>
              <span className="next-detail">{preview.detail}</span>
            </div>
          ) : (
            <div className="next-preview tone-muted">
              <span className="next-label">{exercise.tier === 'T3' ? 'Accessory' : 'Next time'}</span>
              <span className="next-detail">
                {exercise.tier === 'T3'
                  ? 'Weight stays put — add reps on the AMRAP set.'
                  : 'Finish every set to see your next weight.'}
              </span>
            </div>
          )}

          <div className="exercise-view-foot">
            <span className="view-only">View only</span>
            <button
              type="button"
              className="exercise-edit-link"
              aria-haspopup="dialog"
              onClick={() => setEditing(true)}
            >
              <EditIcon />
              Edit log
            </button>
          </div>
        </div>
      )}

      {editing &&
        createPortal(
          <ExerciseEditSheet
            exercise={exercise}
            lockedSetIndex={lockedSetIndex}
            onClose={() => setEditing(false)}
            onMarkSet={onMarkSet}
            onLogAmrap={onLogAmrap}
            onToggleWarmup={onToggleWarmup}
          />,
          document.body,
        )}
    </section>
  )
}
