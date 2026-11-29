import { computePlateLoadSequence, isBarbellLift } from '../domain/plates'
import { resolveLift } from '../domain/program'
import { nextOpenSet } from '../domain/session'
import { useApp } from '../store/context'
import { PlateBreakdown } from './PlateBreakdown'

/**
 * The "On the bar" card, pinned above the scrolling workout so the plate math
 * for the lift you're working stays visible. It follows the expanded lift, or
 * the next unfinished lift when every lift is collapsed.
 */
export function BarPanel() {
  const { data } = useApp()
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

  return (
    <div className="bar-panel">
      <PlateBreakdown
        liftId={exercise.liftId}
        weight={nextWeight}
        loaded={previousPlates}
        liftName={lift.name}
        repsLabel={repsLabel}
        setLabel={setLabel}
      />
    </div>
  )
}
