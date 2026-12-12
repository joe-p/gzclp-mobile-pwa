import { stageSpec, T3_AMRAP_TARGET, trackKey, workSetTarget } from './program'
import { epley1rm } from './onerm'
import { warmupRecords } from './warmup'
import type {
  ActiveSession,
  ExerciseRecord,
  ProgramDay,
  SessionRecord,
  SetRecord,
  Tier,
  TrackKey,
  TrackState,
  WarmupRecord,
} from './types'

export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

export interface SessionOptions {
  now?: Date
  /** Bar weight is snapshotted into the session's warmup ramps. */
  bar?: number
}

export function createSession(
  day: ProgramDay,
  tracks: Record<TrackKey, TrackState>,
  options: SessionOptions = {},
): ActiveSession {
  const now = options.now ?? new Date()
  const bar = options.bar ?? 45

  const exercises: ExerciseRecord[] = day.slots.map((slot) => {
    const track = tracks[trackKey(slot.liftId, slot.tier)]
    const spec = stageSpec(slot.tier, track.stage)
    const sets: SetRecord[] = Array.from({ length: spec.sets }, (_, index) => {
      const amrap = index === spec.sets - 1
      return {
        target: workSetTarget(slot.tier, spec, amrap),
        reps: null,
        amrap,
      }
    })
    return {
      liftId: slot.liftId,
      tier: slot.tier,
      weight: track.weight,
      stage: track.stage,
      warmups: warmupRecords(slot.liftId, slot.tier, track.weight, bar),
      sets,
      e1rm: null,
      outcome: null,
    }
  })

  return {
    id: newId(),
    dayId: day.id,
    startedAt: now.toISOString(),
    finishedAt: null,
    exerciseIndex: 0,
    exercises,
  }
}

export function isExerciseComplete(exercise: ExerciseRecord): boolean {
  return exercise.sets.length > 0 && exercise.sets.every(isSetLogged)
}

/** Whole reps, from 0 (could not get one) up to a sane ceiling. */
export function clampReps(reps: number | null | undefined): number | null {
  if (reps === null || reps === undefined || !Number.isFinite(reps)) return null
  return Math.min(99, Math.max(0, Math.round(reps)))
}

export function isSetLogged(set: SetRecord): boolean {
  return set.reps !== null
}

/** Whether this set on its own reached the stage's rep target. */
export function setHitTarget(set: SetRecord): boolean {
  return set.reps !== null && set.reps >= set.target
}

/** Reps the stage asks for in total: every set at its target. */
export function stageRepsTarget(sets: readonly SetRecord[]): number {
  return sets.reduce((total, set) => total + set.target, 0)
}

/** Reps logged so far across the lift's sets. */
export function loggedReps(sets: readonly SetRecord[]): number {
  return sets.reduce((total, set) => total + (set.reps ?? 0), 0)
}

/**
 * GZCLP judges a stage on total reps, not on individual sets, so reps that a
 * set came up short are made up on the AMRAP. This is the count `setIndex`
 * needs for the stage total to clear, given what the other sets logged.
 *
 * T3 has no make-up: every set clears its own target (15, 15, and an AMRAP of
 * 25), so it asks only for what that set owes.
 */
export function repsToCatchUp(sets: readonly SetRecord[], setIndex: number, tier: Tier): number {
  const set = sets[setIndex]
  if (!set) return 0
  if (tier === 'T3') return set.target
  const otherReps = sets.reduce(
    (total, item, index) => (index === setIndex ? total : total + (item.reps ?? 0)),
    0,
  )
  return Math.max(0, stageRepsTarget(sets) - otherReps)
}

/** A lift clears its stage when every set is logged and the total reps are met. */
export function setsPassed(sets: readonly SetRecord[]): boolean {
  return sets.length > 0 && sets.every(isSetLogged) && loggedReps(sets) >= stageRepsTarget(sets)
}

/**
 * T3 earns its 5 lb jump with 15 + 15 + 25: every set logged at its target and
 * the closing AMRAP past 25. Unlike T1/T2, a short set cannot be made up on the
 * AMRAP, so one missed set is enough to hold the weight.
 */
export function t3EarnsIncrease(sets: readonly SetRecord[]): boolean {
  if (sets.length === 0) return false
  if (!sets.every(setHitTarget)) return false
  const last = sets[sets.length - 1]
  return last.reps !== null && last.reps >= T3_AMRAP_TARGET
}

export function isSessionComplete(session: SessionRecord): boolean {
  return session.exercises.length > 0 && session.exercises.every(isExerciseComplete)
}

export function sessionProgress(session: SessionRecord): { logged: number; total: number } {
  let logged = 0
  let total = 0
  for (const exercise of session.exercises) {
    total += exercise.sets.length
    logged += exercise.sets.filter(isSetLogged).length
  }
  return { logged, total }
}

export interface OpenSet {
  exerciseIndex: number
  setIndex: number
}

/**
 * The next set in session order that still needs a result, i.e. the one that comes
 * up once the current rest is over. `null` when every set is logged.
 */
export function nextOpenSet(session: SessionRecord): OpenSet | null {
  for (let exerciseIndex = 0; exerciseIndex < session.exercises.length; exerciseIndex += 1) {
    const setIndex = session.exercises[exerciseIndex].sets.findIndex((set) => !isSetLogged(set))
    if (setIndex !== -1) return { exerciseIndex, setIndex }
  }
  return null
}

/**
 * Sets are logged front to back: a set cannot take a result until every set before
 * it has one. Sets that already hold a result are never locked, so an earlier
 * miss can still be corrected (the UI asks for confirmation before doing so).
 */
export function isSetLocked(sets: readonly SetRecord[], setIndex: number): boolean {
  const set = sets[setIndex]
  if (!set || isSetLogged(set)) return false
  return sets.slice(0, setIndex).some((earlier) => !isSetLogged(earlier))
}

/**
 * Logs a rep count for any set, including the AMRAP. `null` clears the result so
 * the set can be logged again, and every set stays editable once it holds a count.
 */
export function recordSetResult(
  session: ActiveSession,
  exerciseIndex: number,
  setIndex: number,
  reps: number | null,
): ActiveSession {
  const exercise = session.exercises[exerciseIndex]
  const target = exercise?.sets[setIndex]
  if (!exercise || !target) return session
  if (isSetLocked(exercise.sets, setIndex)) return session

  const count = clampReps(reps)
  if (count === target.reps) return session

  const sets = exercise.sets.map((set, index) =>
    index === setIndex ? { ...set, reps: count } : set,
  )
  // The last set is the AMRAP, so its rep count is the only e1RM input.
  const last = sets[sets.length - 1]
  const e1rm =
    last?.amrap && exercise.tier !== 'T3'
      ? epley1rm(exercise.weight, last.reps)
      : exercise.e1rm
  return replaceExercise(session, exerciseIndex, { ...exercise, sets, e1rm })
}

export function recordWarmupResult(
  session: ActiveSession,
  exerciseIndex: number,
  warmupIndex: number,
  completed: boolean,
): ActiveSession {
  const exercise = session.exercises[exerciseIndex]
  const warmup = exercise?.warmups[warmupIndex]
  if (!exercise || !warmup || warmup.completed === completed) return session

  const warmups = exercise.warmups.map((item, index) =>
    index === warmupIndex ? { ...item, completed } : item,
  )
  return replaceExercise(session, exerciseIndex, { ...exercise, warmups })
}

/**
 * True when checking off `warmupIndex` leaves no warmup set unchecked, i.e. the
 * ramp is finished and it is time to rest before the first work set.
 */
export function finishesWarmupRamp(
  warmups: readonly WarmupRecord[],
  warmupIndex: number,
): boolean {
  return (
    warmups.length > 0 &&
    warmupIndex >= 0 &&
    warmupIndex < warmups.length &&
    warmups.every((warmup, index) => index === warmupIndex || warmup.completed)
  )
}

function replaceExercise(
  session: ActiveSession,
  exerciseIndex: number,
  exercise: ExerciseRecord,
): ActiveSession {
  return {
    ...session,
    exercises: session.exercises.map((item, index) => (index === exerciseIndex ? exercise : item)),
  }
}
