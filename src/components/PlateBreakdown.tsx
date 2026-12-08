import type { ReactNode } from 'react'
import { computePlateLoad, isBarbellLift } from '../domain/plates'
import type { LiftId } from '../domain/types'
import { formatWeight } from '../domain/units'
import { useApp } from '../store/context'

interface PlateBreakdownProps {
  liftId: LiftId
  weight: number
  /** Plates already on one side (the previous step's stack), reused where possible. */
  loaded?: readonly number[]
  /** The lift being loaded, e.g. "Deadlift". */
  liftName?: string
  /** Rep target for the next set, e.g. "3 reps" or "3+ reps". */
  repsLabel?: string
  /** Which set is next, e.g. "Set 2/5" or "Warmup 2/4". */
  setLabel?: string
  /** Quick-log controls for the next set. */
  actions?: ReactNode
}

function plateClass(size: number): string {
  return `plate plate-size-${String(size).replace('.', '-')}`
}

/** Shows exactly which plates to slide on each side for the working weight. */
export function PlateBreakdown({
  liftId,
  weight,
  loaded,
  liftName,
  repsLabel,
  setLabel,
  actions,
}: PlateBreakdownProps) {
  const { data } = useApp()

  // What you're about to lift, e.g. "Deadlift · 3 reps · Set 2/5".
  const context = (liftName || repsLabel || setLabel) && (
    <p className="plate-load-context">
      {liftName && <span className="plate-load-lift">{liftName}</span>}
      {repsLabel && <span className="plate-load-reps">{repsLabel}</span>}
      {setLabel && <span className="plate-load-set">{setLabel}</span>}
    </p>
  )
  const nextRow = (context || actions) && (
    <div className="plate-load-next-row">
      {context}
      {actions && <div className="plate-load-actions">{actions}</div>}
    </div>
  )

  if (!isBarbellLift(data.lifts[liftId])) {
    return (
      <div className="plate-load plate-load-machine">
        <span className="plate-load-title">No bar</span>
        {nextRow}
        <p className="plate-load-detail">Set the weight directly — no plate math for this accessory.</p>
      </div>
    )
  }

  const load = computePlateLoad(weight, data.settings.plates, { loaded })
  // A target under the bar weight (dumbbell warmups for bench and OHP, or a
  // light accessory) never loads the bar, so the head shows the weight to pick
  // up rather than the empty bar's weight.
  const displayWeight = load.belowBar ? weight : load.loadedWeight

  return (
    <div className={`plate-load ${load.exact ? '' : 'is-short'}`}>
      <div className="plate-load-head">
        <span className="plate-load-title">Up next</span>
        <span className="plate-load-total">
          {formatWeight(displayWeight)} <small>lb</small>
        </span>
      </div>

      {nextRow}

      {load.belowBar ? (
        <p className="plate-load-detail">
          <strong>{formatWeight(weight)} lb</strong> is lighter than your{' '}
          {formatWeight(load.bar)} lb bar — use a lighter bar or dumbbells.
        </p>
      ) : load.perSide.length === 0 ? (
        <p className="plate-load-detail">Empty bar · {formatWeight(load.bar)} lb</p>
      ) : (
        <>
          <div className="plate-stack" aria-hidden="true">
            {load.perSide.map((size, index) => (
              <span key={`${size}-${index}`} className={plateClass(size)}>
                {formatWeight(size)}
              </span>
            ))}
          </div>
          <p className="plate-load-detail">
            <strong>Per side:</strong> {load.perSide.map(formatWeight).join(' + ')} lb · bar{' '}
            {formatWeight(load.bar)} lb
          </p>
        </>
      )}

      {!load.exact && !load.belowBar && (
        <p className="plate-load-warn">
          Short {formatWeight(load.shortPerSide * 2)} lb — closest load is{' '}
          {formatWeight(load.loadedWeight)} lb.
        </p>
      )}
    </div>
  )
}
