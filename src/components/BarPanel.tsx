import { useState } from 'react'
import { computePlateLoadSequence, isBarbellLift } from '../domain/plates'
import { resolveLift } from '../domain/program'
import { finishesWarmupRamp, isSetLogged, nextOpenSet, repsToCatchUp } from '../domain/session'
import type { Tier } from '../domain/types'
import { useApp } from '../store/context'
import type { RestTimerState } from '../store/restTimer'
import { CheckIcon } from './icons'
import { PlateBreakdown } from './PlateBreakdown'
import { RestTimerBar } from './RestTimerBar'

interface BarPanelProps {
  /** The running rest timer, shown in place of the next set's log controls. */
  rest: RestTimerState | null
  onDismissRest: () => void
  onSetLogged: (tier: Tier) => void
}

/**
 * The "Up next" card, pinned above the scrolling workout so the plate math
 * for the lift you're working stays visible. It follows the next set in session
 * order and logs it without making you scroll down to its row.
 */
export function BarPanel({ rest, onDismissRest, onSetLogged }: BarPanelProps) {
  const { data, dispatch } = useApp()
  const session = data.activeSession
  if (!session) return null

  const openSet = nextOpenSet(session)
  if (!openSet) return null
  const index = openSet.exerciseIndex
  const exercise = session.exercises[index]
  if (!exercise) return null

  const lift = resolveLift(data.lifts, exercise.liftId)
  // Sets are logged in order, so the first open set is the one coming up.
  const firstOpen = exercise.sets.findIndex((set) => !isSetLogged(set))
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
  // A short set is made up on the AMRAP, so the card asks for the catch-up count.
  // T3 asks for that set's own target instead: 15, 15, then a 25 rep AMRAP.
  const need = repsToCatchUp(exercise.sets, nextSetIndex, exercise.tier)
  const nextTarget = nextSet?.amrap ? Math.max(nextSet.target, need) : nextSet?.target
  const nextWeight = nextIsWarmup ? exercise.warmups[nextWarmupIndex].weight : exercise.weight
  const repsLabel = nextIsWarmup
    ? `${exercise.warmups[nextWarmupIndex].reps} reps`
    : nextTarget !== undefined
      ? `${nextTarget}${nextSet?.amrap ? '+' : ''} reps`
      : undefined
  const catchingUp = nextSet?.amrap === true && need > nextSet.target
  const setLabel = nextIsWarmup
    ? `Warmup ${nextWarmupIndex + 1}/${exercise.warmups.length}`
    : nextSet
      ? `Set ${nextSetIndex + 1}/${exercise.sets.length}${catchingUp ? ' · catch-up' : ''}`
      : undefined
  // Reuse the plates left on the bar by the step before the next one. Work
  // sets assume a stripped bar, so nothing carries over from the last warmup.
  const previousIndex = nextIsWarmup ? nextWarmupIndex - 1 : -1
  const previousPlates =
    plateLoads && previousIndex >= 0 ? plateLoads[previousIndex].perSide : []

  const logSet = (reps: number) => {
    dispatch({ type: 'recordSet', exerciseIndex: index, setIndex: nextSetIndex, reps })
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
      exercise.sets.some((set) => !isSetLogged(set)) &&
      finishesWarmupRamp(exercise.warmups, nextWarmupIndex)
    ) {
      onSetLogged(exercise.tier)
    }
  }

  let actions = null
  if (rest) {
    // Rest owns the card's controls until it is done or skipped, so the timer
    // takes the place of the disabled reps stepper and log button.
    actions = (
      <RestTimerBar
        key={rest.startedAt}
        startedAt={rest.startedAt}
        min={rest.min}
        max={rest.max}
        haptics={data.settings.haptics}
        onDismiss={onDismissRest}
      />
    )
  } else if (nextIsWarmup) {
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
    actions = (
      <RepLog
        key={`${exercise.liftId}:${nextSetIndex}`}
        defaultReps={nextTarget ?? nextSet.target}
        onLog={logSet}
      />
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

interface RepLogProps {
  /** Reps to start at: the set target, or the catch-up count on the AMRAP. */
  defaultReps: number
  onLog: (reps: number) => void
}

/** Compact rep entry for the pinned card: every set records how many reps it got. */
function RepLog({ defaultReps, onLog }: RepLogProps) {
  const [draft, setDraft] = useState<number | null>(null)
  const reps = draft ?? defaultReps

  const bump = (delta: number) => setDraft(Math.max(0, Math.min(99, reps + delta)))

  return (
    <>
      <div className="stepper">
        <button type="button" onClick={() => bump(-1)} aria-label="Decrease reps">
          −
        </button>
        <input
          type="text"
          inputMode="numeric"
          value={reps}
          aria-label="AMRAP reps"
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => {
            const parsed = Number(event.target.value.replace(/[^0-9]/g, ''))
            setDraft(Number.isFinite(parsed) ? Math.min(99, parsed) : 0)
          }}
        />
        <button type="button" onClick={() => bump(1)} aria-label="Increase reps">
          +
        </button>
      </div>
      <button type="button" className="btn btn-ghost log-btn" onClick={() => onLog(reps)}>
        Log
      </button>
    </>
  )
}
