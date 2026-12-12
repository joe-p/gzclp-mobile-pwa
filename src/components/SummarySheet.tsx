import { describeOutcome } from '../domain/progression'
import { programDays, resolveLift, schemeLabel, stageSpec, t3TargetLabel } from '../domain/program'
import { levelForLift } from '../domain/standards'
import type { SessionRecord } from '../domain/types'
import { formatWeight } from '../domain/units'
import { useApp } from '../store/context'
import { LevelBadge } from './StrengthStandards'

export function SummarySheet({ session }: { session: SessionRecord }) {
  const { data, dispatch } = useApp()
  const days = programDays(data.t3ByDay)
  const day = days.find((item) => item.id === session.dayId) ?? days[0]
  const increased = session.exercises.filter((exercise) => exercise.outcome?.action === 'increase').length

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label="Workout summary">
      <div className="sheet">
        <div className="sheet-handle" aria-hidden="true" />
        <span className="eyebrow">Workout complete</span>
        <h2>
          {day.label} · {day.focus}
        </h2>
        <p className="muted small">
          {increased} of {session.exercises.length} lifts move up next session. T3 adds 5 lb at{' '}
          {t3TargetLabel()} and holds otherwise.
        </p>

        <ul className="summary-list">
          {session.exercises.map((exercise) => {
            const lift = resolveLift(data.lifts, exercise.liftId)
            const spec = stageSpec(exercise.tier, exercise.stage)
            const description = exercise.outcome ? describeOutcome(exercise.outcome) : null
            const level = levelForLift(exercise.liftId, exercise.e1rm, data.settings.profile)
            return (
              <li key={`${exercise.liftId}:${exercise.tier}`} className="summary-row">
                <div className="summary-head">
                  <span className={`tier-dot tier-${exercise.tier.toLowerCase()}`}>{exercise.tier}</span>
                  <span className="summary-name">{lift.name}</span>
                  {level && <LevelBadge level={level.level} />}
                  <span className="muted small">
                    {schemeLabel(spec.sets, spec.reps)} · {formatWeight(exercise.weight)} lb
                  </span>
                </div>
                {description ? (
                  <div className={`summary-outcome tone-${description.tone}`}>
                    <span>{description.title}</span>
                    <span className="muted small">{description.detail}</span>
                  </div>
                ) : (
                  <div className="summary-outcome tone-muted">
                    <span>{exercise.sets.some((set) => set.reps !== null) ? 'incomplete' : 'skipped'}</span>
                    <span className="muted small">weight unchanged</span>
                  </div>
                )}
                {exercise.e1rm !== null && <span className="tiny muted">e1RM {exercise.e1rm} lb</span>}
                {exercise.warmups.length > 0 && (
                  <span className="tiny muted">
                    Warmups {exercise.warmups.filter((warmup) => warmup.completed).length}/
                    {exercise.warmups.length}
                  </span>
                )}
              </li>
            )
          })}
        </ul>

        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={() => dispatch({ type: 'dismissSummary' })}
        >
          Done
        </button>
      </div>
    </div>
  )
}
