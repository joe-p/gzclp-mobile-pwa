import { useState } from 'react'
import { computePlateLoadSequence, isBarbellLift } from '../domain/plates'
import { resolveLift } from '../domain/program'
import { finishesWarmupRamp, nextOpenSet } from '../domain/session'
import type { Tier } from '../domain/types'
import { useApp } from '../store/context'
import { CheckIcon, XIcon } from './icons'
import { PlateBreakdown } from './PlateBreakdown'

interface BarPanelProps {
  /** True while rest is running, which holds back the next set. */
  resting: boolean
  onSetLogged: (tier: Tier) => void
}

/**
 * The "On the bar" card, pinned above the scrolling workout so the plate math
 * for the lift you're working stays visible. It follows the expanded lift, or
 * the next unfinished lift when every lift is collapsed, and logs that set
 * without making you scroll down to its row.
 */
export function BarPanel({ resting, onSetLogged }: BarPanelProps) {
  const { data, dispatch } = useApp()
  const session = data.activeSession
  if (!session) return null

  const openSet = nextOpenSet(session)
  const index = session.exerciseIndex >= 0 ? session.exerciseIndex : (openSet?.exerciseIndex ?? -1)
  const exercise = session.exercises[index]
  if (!exercise) return null

  const lift = resolveLift(data.lifts, exercise.liftId)
  // Sets are logged in order, so the first open set is the one coming up.
  const firstOpen = exercise.sets.findIndex((set) => set.success === null)
  // Solve the whole ramp in order so each warmup only adds plates to the bar
  // the previous one loaded. Work sets reset to a bare bar, since the bar is
  // stripped between the warmup ramp and the first work set.
  const workIndex = exercise.warmups.length
  const plateLoads = isBarbellLift(lift)
    ? computePlateLoadSequence(
        [...exercise.warmups.map((warmup) => warmup.weight), exercise.weight],
        data.settings.plates,
        { resetAt: workIndex },
      )
    : null
  // The panel follows whatever comes next: the first unchecked warmup until
  // work sets begin, then the first set still waiting on a result. Warmups are
  // optional, so logging a set moves the panel on even if some were skipped.
  const nextWarmupIndex =
    firstOpen === 0 ? exercise.warmups.findIndex((warmup) => !warmup.completed) : -1
  const nextIsWarmup = nextWarmupIndex !== -1
  // When every work set is logged, show the completed lift's last set rather
  // than dropping the reps and set count from the panel.
  const nextSetIndex = firstOpen === -1 ? exercise.sets.length - 1 : firstOpen
  const nextSet = exercise.sets[nextSetIndex]
  const nextWeight = nextIsWarmup ? exercise.warmups[nextWarmupIndex].weight : exercise.weight
  const repsLabel = nextIsWarmup
    ? `${exercise.warmups[nextWarmupIndex].reps} reps`
    : nextSet
      ? `${nextSet.target}${nextSet.amrap ? '+' : ''} reps`
      : undefined
  const setLabel = nextIsWarmup
    ? `Warmup ${nextWarmupIndex + 1}/${exercise.warmups.length}`
    : nextSet
      ? `Set ${nextSetIndex + 1}/${exercise.sets.length}`
      : undefined
  // Reuse the plates left on the bar by the step before the next one. Work
  // sets assume a stripped bar, so nothing carries over from the last warmup.
  const previousIndex = nextIsWarmup ? nextWarmupIndex - 1 : -1
  const previousPlates =
    plateLoads && previousIndex >= 0 ? plateLoads[previousIndex].perSide : []

  const logWorkSet = (success: boolean) => {
    dispatch({ type: 'recordSet', exerciseIndex: index, setIndex: nextSetIndex, success })
    onSetLogged(exercise.tier)
  }

  const completeWarmup = () => {
    dispatch({
      type: 'recordWarmup',
      exerciseIndex: index,
      warmupIndex: nextWarmupIndex,
      completed: true,
    })
    // Finishing the ramp starts the rest before the first work set.
    if (
      exercise.sets.some((set) => set.success === null) &&
      finishesWarmupRamp(exercise.warmups, nextWarmupIndex)
    ) {
      onSetLogged(exercise.tier)
    }
  }

  const logAmrap = (reps: number) => {
    dispatch({ type: 'recordAmrap', exerciseIndex: index, reps })
    onSetLogged(exercise.tier)
  }

  let actions = null
  if (nextIsWarmup) {
    actions = (
      <button
        type="button"
        className="mark ok"
        aria-label={`Mark warmup ${nextWarmupIndex + 1} complete`}
        onClick={completeWarmup}
      >
        <CheckIcon />
      </button>
    )
  } else if (nextSet && firstOpen !== -1) {
    actions = nextSet.amrap ? (
      <AmrapLog
        key={`${exercise.liftId}:${nextSetIndex}`}
        target={nextSet.target}
        disabled={resting}
        onLog={logAmrap}
      />
    ) : (
      <>
        <button
          type="button"
          className="mark ok"
          aria-label={`Mark set ${nextSetIndex + 1} as a hit`}
          title={resting ? 'Rest first' : undefined}
          disabled={resting}
          onClick={() => logWorkSet(true)}
        >
          <CheckIcon />
        </button>
        <button
          type="button"
          className="mark miss"
          aria-label={`Mark set ${nextSetIndex + 1} as a miss`}
          title={resting ? 'Rest first' : undefined}
          disabled={resting}
          onClick={() => logWorkSet(false)}
        >
          <XIcon />
        </button>
      </>
    )
  }

  return (
    <div className="bar-panel">
      <PlateBreakdown
        liftId={exercise.liftId}
        weight={nextWeight}
        loaded={previousPlates}
        liftName={lift.name}
        repsLabel={repsLabel}
        setLabel={setLabel}
        actions={actions}
      />
    </div>
  )
}

interface AmrapLogProps {
  target: number
  disabled: boolean
  onLog: (reps: number) => void
}

/** Compact AMRAP entry for the pinned card: AMRAP needs an actual rep count. */
function AmrapLog({ target, disabled, onLog }: AmrapLogProps) {
  const [draft, setDraft] = useState<number | null>(null)
  const reps = draft ?? target

  const bump = (delta: number) => setDraft(Math.max(0, Math.min(99, reps + delta)))

  return (
    <>
      <div className="stepper">
        <button
          type="button"
          onClick={() => bump(-1)}
          aria-label="Decrease reps"
          disabled={disabled}
        >
          −
        </button>
        <input
          type="text"
          inputMode="numeric"
          value={reps}
          aria-label="AMRAP reps"
          disabled={disabled}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => {
            const parsed = Number(event.target.value.replace(/[^0-9]/g, ''))
            setDraft(Number.isFinite(parsed) ? Math.min(99, parsed) : 0)
          }}
        />
        <button
          type="button"
          onClick={() => bump(1)}
          aria-label="Increase reps"
          disabled={disabled}
        >
          +
        </button>
      </div>
      <button
        type="button"
        className="btn btn-ghost log-btn"
        onClick={() => onLog(reps)}
        disabled={disabled}
      >
        Log
      </button>
    </>
  )
}
