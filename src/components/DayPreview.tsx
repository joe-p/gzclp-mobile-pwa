import { e1rmForStage, weightFor1rm } from '../domain/onerm'
import { resolveLift, schemeLabel, stageSpec, trackKey } from '../domain/program'
import { levelForLift } from '../domain/standards'
import type { ProgramDay } from '../domain/types'
import { formatWeight, roundUpToIncrement } from '../domain/units'
import { warmupSets } from '../domain/warmup'
import { useApp } from '../store/context'
import { PlateChips } from './PlateChips'
import { LevelBadge } from './StrengthStandards'

interface DayPreviewProps {
  day: ProgramDay
}

/**
 * The lift list shared by the "up next" card and the overview: tier, name,
 * scheme, working weight, the plates per side for that weight, and the warmup
 * ramp underneath. The ramp is resolved from the current weight and bar the
 * same way a session snapshots it, so it matches what you'll actually do.
 */
export function DayPreview({ day }: DayPreviewProps) {
  const { data } = useApp()

  return (
    <ul className="preview-list">
      {day.slots.map((slot) => {
        const key = trackKey(slot.liftId, slot.tier)
        const track = data.tracks[key]
        const spec = stageSpec(slot.tier, track.stage)
        const lift = resolveLift(data.lifts, slot.liftId)
        const e1rm = slot.tier === 'T3' ? null : e1rmForStage(track.weight, slot.tier, track.stage)
        const level = levelForLift(slot.liftId, e1rm, data.settings.profile)
        const nextTarget = level?.next ? roundUpToIncrement(level.next.weight) : null
        const nextWorking = nextTarget === null ? null : weightFor1rm(nextTarget, spec.reps)
        const warmups = warmupSets(
          slot.liftId,
          slot.tier,
          track.weight,
          data.settings.plates.bar,
        ).flatMap((set) =>
          Array.from({ length: set.sets }, () => ({ weight: set.weight, reps: set.reps })),
        )

        return (
          <li key={key} className="preview-lift">
            <div className="preview-row">
              <span className={`tier-dot tier-${slot.tier.toLowerCase()}`}>{slot.tier}</span>
              <div className="preview-title">
                <span className="preview-headline">
                  <span className="preview-scheme">{schemeLabel(spec.sets, spec.reps)}</span>
                  <span className="preview-name">{lift.name}</span>
                  {track.weight > 0 && (
                    <span className="preview-weight">
                      {formatWeight(track.weight)}
                      <small>lb</small>
                    </span>
                  )}
                </span>
              </div>
              <PlateChips liftId={slot.liftId} weight={track.weight} name={lift.name} />
            </div>
            {warmups.length > 0 && (
              <div className="preview-warmups">
                <span className="preview-warmups-label">Warmups</span>
                <span className="preview-warmup-list">
                  {warmups.map((warmup, index) => (
                    <span
                      key={index}
                      className="preview-warmup"
                      title={`${formatWeight(warmup.weight)} lb × ${warmup.reps} reps`}
                    >
                      {formatWeight(warmup.weight)}×{warmup.reps}
                    </span>
                  ))}
                </span>
              </div>
            )}
            {level && (
              <div className="preview-level">
                <LevelBadge level={level.level} />
                <span className="preview-level-text">
                  {e1rm !== null && (
                    <>
                      <span className="preview-level-now">e1RM {formatWeight(e1rm)} lb</span>
                      <span className="preview-level-dot"> · </span>
                    </>
                  )}
                  {level.next && nextTarget !== null ? (
                    <>
                      {`${level.next.level} at ${formatWeight(nextTarget)} lb 1RM`}
                      {nextWorking !== null && (
                        <span className="preview-level-current">
                          {' / '}
                          {formatWeight(nextWorking)} lb {schemeLabel(spec.sets, spec.reps)}
                        </span>
                      )}
                    </>
                  ) : (
                    `${level.level} · top level`
                  )}
                </span>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
