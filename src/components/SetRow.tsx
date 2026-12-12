import { useState } from 'react'
import { setHitTarget } from '../domain/session'
import type { SetRecord, Tier } from '../domain/types'

interface SetRowProps {
  index: number
  set: SetRecord
  tier: Tier
  e1rm: number | null
  /** True while an earlier set still needs a result, so this set cannot be logged yet. */
  locked: boolean
  /** 1-based number of the first set without a result, for the lock hint. */
  waitingOn: number | null
  /** Reps this set needs for the stage total to clear, given the other sets. */
  need: number
  /** Reps logged across the lift so far, and the stage's total rep target. */
  totals: { logged: number; target: number }
  /** True when the whole lift cleared the rule that earns its next weight. */
  passed: boolean
  /** True while this set is the next one up but rest is still running. */
  resting?: boolean
  onLog: (reps: number | null) => void
}

/**
 * One work set. Every set records reps, because GZCLP judges a stage by the
 * total reps across all sets: a set that comes up short is made up by a larger
 * AMRAP rather than failing the lift on its own. T3 sets have no make-up, so a
 * short set there holds the weight.
 */
export function SetRow({
  index,
  set,
  tier,
  e1rm,
  locked,
  waitingOn,
  need,
  totals,
  passed,
  resting = false,
  onLog,
}: SetRowProps) {
  // Local draft while stepper editing; falls back to the logged value.
  const [draft, setDraft] = useState<number | null>(null)
  const logged = set.reps !== null
  // The AMRAP defaults to whatever catches up the sets that came up short.
  const defaultReps = set.amrap ? Math.max(set.target, need) : set.target
  const reps = draft ?? set.reps ?? defaultReps
  const number = index + 1
  const lockHint = resting
    ? 'Rest first'
    : waitingOn === null
      ? 'Not yet'
      : `Log set ${waitingOn} first`
  // Reps the earlier sets lost, which only the closing AMRAP can make up.
  const catchUp = set.amrap ? Math.max(0, need - set.target) : 0
  const short = Math.max(0, totals.target - totals.logged)
  // T3 is judged per set, not on the total, so the lift decides whether it passed.
  const amrapNote = passed
    ? tier === 'T3'
      ? 'adds 5 lb'
      : 'stage hit'
    : tier === 'T3'
      ? 'holds weight'
      : `${short} short`

  const bump = (delta: number) => setDraft(Math.max(0, Math.min(99, reps + delta)))

  const log = () => {
    // Re-logging the same rep count is not a change, so no confirmation.
    if (
      logged &&
      reps !== set.reps &&
      !window.confirm(
        `Overwrite set ${number}? It is logged at ${set.reps} reps and will become ${reps}.`,
      )
    ) {
      return
    }
    onLog(reps)
    setDraft(null)
  }

  const clear = () => {
    onLog(null)
    setDraft(null)
  }

  const stateClass = !logged ? '' : setHitTarget(set) ? 'is-ok' : 'is-short'

  return (
    <li
      className={`set-row ${set.amrap ? 'set-amrap' : ''} ${locked ? 'is-locked' : ''} ${stateClass}`}
    >
      <div className="set-line">
        <span className="set-label">
          Set {number} {set.amrap && <em>AMRAP</em>}
        </span>
        <span className="set-target">
          {set.amrap ? `${set.target}+ reps` : `${set.target} reps`}
        </span>
        {locked && <span className="set-lock">{lockHint}</span>}
      </div>

      <div className="set-actions">
        <div className="stepper">
          <button
            type="button"
            onClick={() => bump(-1)}
            aria-label="Decrease reps"
            disabled={locked}
          >
            −
          </button>
          <input
            type="text"
            inputMode="numeric"
            value={reps}
            aria-label={`Reps for set ${number}`}
            disabled={locked}
            onFocus={(event) => event.currentTarget.select()}
            onChange={(event) => {
              const parsed = Number(event.target.value.replace(/[^0-9]/g, ''))
              setDraft(Number.isFinite(parsed) ? Math.min(99, parsed) : 0)
            }}
          />
          <button type="button" onClick={() => bump(1)} aria-label="Increase reps" disabled={locked}>
            +
          </button>
        </div>
        <button type="button" className="btn btn-ghost log-btn" onClick={log} disabled={locked}>
          {logged ? 'Update' : 'Log'}
        </button>
        {logged && !locked && (
          <button type="button" className="text-btn set-clear" onClick={clear}>
            Clear
          </button>
        )}
      </div>

      {catchUp > 0 && !logged && !locked && (
        <span className="set-catchup">
          {catchUp} rep{catchUp === 1 ? '' : 's'} short so far — hit {need} to make {totals.target}
        </span>
      )}

      {logged && (
        <div
          className={`set-note ${
            setHitTarget(set) ? 'ok' : set.amrap ? 'miss' : 'short'
          }`}
        >
          {set.amrap ? (
            <span>
              Total {totals.logged}/{totals.target} reps · {amrapNote}
            </span>
          ) : setHitTarget(set) ? (
            <span>
              {set.reps} reps
              {set.reps !== null && set.reps > set.target
                ? ` · ${set.reps - set.target} extra`
                : ''}
            </span>
          ) : (
            <span>
              {set.reps} reps · {set.target - (set.reps ?? 0)} short
              {tier === 'T3'
                ? ' — every set needs its target to add weight'
                : ' — make it up on the AMRAP'}
            </span>
          )}
          {set.amrap && e1rm !== null && <span className="e1rm">e1RM {e1rm} lb</span>}
        </div>
      )}
    </li>
  )
}
