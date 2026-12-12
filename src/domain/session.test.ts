import { describe, expect, it } from 'vitest'
import { defaultTracks, PROGRAM_DAYS } from './program'
import {
  createSession,
  finishesWarmupRamp,
  isSessionComplete,
  isSetLocked,
  loggedReps,
  nextOpenSet,
  recordSetResult,
  recordWarmupResult,
  repsToCatchUp,
  sessionProgress,
  setsPassed,
  stageRepsTarget,
  t3EarnsIncrease,
} from './session'

describe('createSession', () => {
  it('builds the standard 5x3 / 3x10 / 3x15 day with AMRAP last sets', () => {
    const session = createSession(PROGRAM_DAYS[0], defaultTracks(), {
      now: new Date('2026-01-02T10:00:00Z'),
    })

    expect(session.dayId).toBe('A1')
    expect(session.exercises.map((e) => `${e.liftId}:${e.tier}`)).toEqual([
      'squat:T1',
      'bench:T2',
      'latpulldown:T3',
    ])
    expect(session.exercises[0].sets).toHaveLength(5)
    expect(session.exercises[0].sets[4].amrap).toBe(true)
    expect(session.exercises[0].sets[4].target).toBe(3)
    expect(session.exercises[0].sets.every((set) => set.reps === null)).toBe(true)
    expect(session.exercises[1].sets).toHaveLength(3)
    // T3 earns weight on 15 + 15 + 25, so its AMRAP asks for 25.
    expect(session.exercises[2].sets.map((set) => set.target)).toEqual([15, 15, 25])
    expect(session.exerciseIndex).toBe(0)
    expect(isSessionComplete(session)).toBe(false)
  })

  it('snapshots a warmup ramp for T1/T2 and none for T3', () => {
    const session = createSession(PROGRAM_DAYS[0], defaultTracks(), { bar: 45 })

    expect(session.exercises[0].warmups).toEqual([
      { weight: 45, reps: 5, completed: false },
      { weight: 60, reps: 5, completed: false },
      { weight: 90, reps: 3, completed: false },
      { weight: 115, reps: 2, completed: false },
    ])
    expect(session.exercises[2].warmups).toEqual([])
  })
})

describe('set recording', () => {
  const base = () => createSession(PROGRAM_DAYS[0], defaultTracks())

  const targetOf = (session: ReturnType<typeof base>, exerciseIndex: number, setIndex: number) =>
    session.exercises[exerciseIndex].sets[setIndex].target

  /** Logs reps on every set of a lift up to (and including) `lastIndex`. */
  const logRange = (
    session: ReturnType<typeof base>,
    exerciseIndex: number,
    reps: (setIndex: number) => number,
    lastIndex = session.exercises[exerciseIndex].sets.length - 1,
    firstIndex = 0,
  ) => {
    for (let setIndex = firstIndex; setIndex <= lastIndex; setIndex += 1) {
      session = recordSetResult(session, exerciseIndex, setIndex, reps(setIndex))
    }
    return session
  }

  it('records reps for a normal set and clears them again', () => {
    const logged = recordSetResult(base(), 0, 0, 3)
    expect(logged.exercises[0].sets[0].reps).toBe(3)

    const cleared = recordSetResult(logged, 0, 0, null)
    expect(cleared.exercises[0].sets[0].reps).toBeNull()
  })

  it('stores how many reps a set actually got, shortfall included', () => {
    const short = recordSetResult(base(), 0, 0, 2)
    expect(short.exercises[0].sets[0].reps).toBe(2)
    expect(short.exercises[0].sets[0].target).toBe(3)

    // Three more sets of 3 after a set of 2 means the AMRAP needs 4 to reach 15.
    const ready = logRange(short, 0, () => 3, 3, 1)
    expect(repsToCatchUp(ready.exercises[0].sets, 4, 'T1')).toBe(4)
  })

  it('clamps reps to whole numbers from 0 up', () => {
    const session = recordSetResult(base(), 0, 0, -4)
    expect(session.exercises[0].sets[0].reps).toBe(0)

    const rounded = recordSetResult(base(), 0, 0, 2.6)
    expect(rounded.exercises[0].sets[0].reps).toBe(3)
  })

  it('judges the stage on total reps, so an AMRAP can catch up a short set', () => {
    let session = recordSetResult(base(), 0, 0, 2)
    session = logRange(session, 0, () => 3, 3, 1)

    const sets = session.exercises[0].sets
    expect(stageRepsTarget(sets)).toBe(15)
    expect(loggedReps(sets)).toBe(11)
    expect(repsToCatchUp(sets, 4, 'T1')).toBe(4)
    expect(setsPassed(sets)).toBe(false)

    const caughtUp = recordSetResult(session, 0, 4, 4)
    expect(loggedReps(caughtUp.exercises[0].sets)).toBe(15)
    expect(setsPassed(caughtUp.exercises[0].sets)).toBe(true)
  })

  it('passes a stage even when a set is short and no catch-up was needed', () => {
    // 10 + 9 + 11 = 30 on a 3x10 stage.
    let session = recordSetResult(base(), 1, 0, 10)
    session = recordSetResult(session, 1, 1, 9)
    session = recordSetResult(session, 1, 2, 11)
    expect(setsPassed(session.exercises[1].sets)).toBe(true)
  })

  it('asks T3 for each set\'s own target instead of a catch-up count', () => {
    let session = recordSetResult(base(), 2, 0, 12)
    session = recordSetResult(session, 2, 1, 15)
    // The AMRAP still owes 25: it cannot cover the reps the first set lost.
    expect(repsToCatchUp(session.exercises[2].sets, 2, 'T3')).toBe(25)

    const done = recordSetResult(session, 2, 2, 30)
    expect(t3EarnsIncrease(done.exercises[2].sets)).toBe(false)

    let clean = recordSetResult(base(), 2, 0, 15)
    clean = recordSetResult(clean, 2, 1, 15)
    clean = recordSetResult(clean, 2, 2, 25)
    expect(t3EarnsIncrease(clean.exercises[2].sets)).toBe(true)
  })

  it('derives e1RM from the AMRAP rep count', () => {
    const ready = logRange(base(), 0, (setIndex) => (setIndex === 4 ? 0 : 3), 3)

    const hit = recordSetResult(ready, 0, 4, 5)
    expect(hit.exercises[0].sets[4].reps).toBe(5)
    expect(hit.exercises[0].e1rm).toBe(158)

    const missed = recordSetResult(ready, 0, 4, 2)
    expect(missed.exercises[0].sets[4].reps).toBe(2)
    expect(missed.exercises[0].e1rm).toBe(144)

    const cleared = recordSetResult(hit, 0, 4, null)
    expect(cleared.exercises[0].e1rm).toBeNull()
  })

  it('does not compute e1RM for T3 accessories', () => {
    const ready = logRange(base(), 2, (setIndex) => (setIndex === 2 ? 0 : 15), 1)
    const session = recordSetResult(ready, 2, 2, 18)
    expect(session.exercises[2].sets[2].reps).toBe(18)
    expect(session.exercises[2].e1rm).toBeNull()
  })

  it('locks every set after the first one without a result', () => {
    const session = base()
    expect(isSetLocked(session.exercises[0].sets, 0)).toBe(false)
    expect(isSetLocked(session.exercises[0].sets, 1)).toBe(true)
    expect(isSetLocked(session.exercises[0].sets, 4)).toBe(true)

    const afterFirst = recordSetResult(session, 0, 0, 3)
    expect(isSetLocked(afterFirst.exercises[0].sets, 1)).toBe(false)
    expect(isSetLocked(afterFirst.exercises[0].sets, 2)).toBe(true)
  })

  it('points at the next set to log, crossing into the following lift', () => {
    const session = base()
    expect(nextOpenSet(session)).toEqual({ exerciseIndex: 0, setIndex: 0 })

    const afterFirst = recordSetResult(session, 0, 0, 2)
    expect(nextOpenSet(afterFirst)).toEqual({ exerciseIndex: 0, setIndex: 1 })

    const done = logRange(afterFirst, 0, () => 3)
    expect(nextOpenSet(done)).toEqual({ exerciseIndex: 1, setIndex: 0 })
  })

  it('has no next set once everything is logged', () => {
    let session = base()
    for (let exerciseIndex = 0; exerciseIndex < session.exercises.length; exerciseIndex += 1) {
      session = logRange(session, exerciseIndex, (setIndex) =>
        targetOf(session, exerciseIndex, setIndex),
      )
    }
    expect(nextOpenSet(session)).toBeNull()
  })

  it('refuses a result while the set before it is still open', () => {
    const session = base()
    expect(recordSetResult(session, 0, 1, 3)).toBe(session)
    expect(recordSetResult(session, 0, 3, 3)).toBe(session)
    expect(recordSetResult(session, 0, 4, 8)).toBe(session)
  })

  it('keeps logged sets editable so a past result can be corrected', () => {
    const session = recordSetResult(base(), 0, 0, 3)
    expect(isSetLocked(session.exercises[0].sets, 0)).toBe(false)

    const corrected = recordSetResult(session, 0, 0, 2)
    expect(corrected.exercises[0].sets[0].reps).toBe(2)
  })

  it('checks and unchecks a warmup without touching work sets', () => {
    const original = base()
    const marked = recordWarmupResult(original, 0, 0, true)
    expect(marked.exercises[0].warmups[0].completed).toBe(true)
    expect(marked.exercises[0].sets).toEqual(original.exercises[0].sets)

    const cleared = recordWarmupResult(marked, 0, 0, false)
    expect(cleared.exercises[0].warmups[0].completed).toBe(false)

    expect(recordWarmupResult(original, 0, 99, true)).toBe(original)
    expect(recordWarmupResult(original, 0, 0, false)).toBe(original)
  })
})

describe('finishesWarmupRamp', () => {
  const warmups = [
    { weight: 45, reps: 5, completed: true },
    { weight: 70, reps: 5, completed: true },
    { weight: 115, reps: 2, completed: false },
  ]

  it('is true only for the warmup that leaves the ramp complete', () => {
    expect(finishesWarmupRamp(warmups, 2)).toBe(true)
    expect(finishesWarmupRamp(warmups, 1)).toBe(false)
  })

  it('handles out-of-order check-offs and empty ramps', () => {
    const outOfOrder = [
      { weight: 45, reps: 5, completed: true },
      { weight: 70, reps: 5, completed: false },
      { weight: 115, reps: 2, completed: true },
    ]
    expect(finishesWarmupRamp(outOfOrder, 1)).toBe(true)
    expect(finishesWarmupRamp([], 0)).toBe(false)
    expect(finishesWarmupRamp(warmups, 99)).toBe(false)
  })
})

describe('completion', () => {
  it('counts logged sets and completes only when every set is logged', () => {
    let session = createSession(PROGRAM_DAYS[0], defaultTracks())
    for (const exerciseIndex of [0, 1, 2]) {
      for (let setIndex = 0; setIndex < session.exercises[exerciseIndex].sets.length; setIndex++) {
        session = recordSetResult(
          session,
          exerciseIndex,
          setIndex,
          session.exercises[exerciseIndex].sets[setIndex].target,
        )
      }
    }
    expect(sessionProgress(session)).toEqual({ logged: 11, total: 11 })
    expect(isSessionComplete(session)).toBe(true)
  })
})
