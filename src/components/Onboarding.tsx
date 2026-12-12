import { useState } from 'react'
import { normalizePlateInventory } from '../domain/plates'
import { allTrackKeys, programDays } from '../domain/program'
import type { LifterProfile, PlateInventory, RestByTier, RestRange, Tier, TrackKey } from '../domain/types'
import { cloneRestByTier } from '../store/defaults'
import { useApp } from '../store/context'
import { PlateInventoryEditor } from './PlateInventoryEditor'
import { RestTierPicker } from './RestTierPicker'
import { StrengthProfileEditor } from './StrengthStandards'
import { TrackWeightList } from './TrackWeightList'

export function Onboarding() {
  const { data, dispatch } = useApp()
  const [weights, setWeights] = useState<Record<TrackKey, number>>(() => {
    const initial = {} as Record<TrackKey, number>
    for (const key of allTrackKeys(data.t3ByDay, data.t3Library)) initial[key] = data.tracks[key].weight
    return initial
  })
  const [restByTier, setRestByTier] = useState<RestByTier>(() => cloneRestByTier(data.settings.restByTier))
  const [plates, setPlates] = useState<PlateInventory>(() => normalizePlateInventory(data.settings.plates))
  const [profile, setProfile] = useState<LifterProfile | null>(data.settings.profile)

  const setWeight = (key: TrackKey, weight: number) => {
    setWeights((current) => ({ ...current, [key]: weight }))
  }

  const setRest = (tier: Tier, range: RestRange) => {
    setRestByTier((current) => ({ ...current, [tier]: range }))
  }

  const firstDay = programDays(data.t3ByDay)[0]

  return (
    <div className="onboarding">
      <div className="onboarding-inner">
        <header className="onboarding-hero">
          <span className="brand-mark large" aria-hidden="true">
            GZ
          </span>
          <span className="eyebrow">GZCLP · 4-day linear progression</span>
          <h1>Set your starting weights</h1>
          <p className="muted">
            Enter the weight you can lift today for the target reps. The app handles progression from
            there — weight never changes mid-session.
          </p>
        </header>

        <section className="card">
          <h2 className="card-title">T1 · main lifts</h2>
          <p className="muted small">5×3 with the last set AMRAP. Start near your 3–5 rep max.</p>
          <TrackWeightList
            tier="T1"
            lifts={data.lifts}
            t3ByDay={data.t3ByDay}
            weightFor={(key) => weights[key]}
            onChange={setWeight}
          />
        </section>

        <section className="card">
          <h2 className="card-title">T2 · secondary lifts</h2>
          <p className="muted small">3×10 with the last set AMRAP. Around 60% of your T1 weight works well.</p>
          <TrackWeightList
            tier="T2"
            lifts={data.lifts}
            t3ByDay={data.t3ByDay}
            weightFor={(key) => weights[key]}
            onChange={setWeight}
          />
        </section>

        <section className="card">
          <h2 className="card-title">T3 · accessories</h2>
          <p className="muted small">
            3×15+. Hit 15 + 15 + 25 (every set at target, the AMRAP past 25) to add 5 lb; missing
            any set holds the weight. Add or remove accessories per day later in Settings.
          </p>
          <TrackWeightList
            tier="T3"
            lifts={data.lifts}
            t3ByDay={data.t3ByDay}
            weightFor={(key) => weights[key]}
            onChange={setWeight}
          />
        </section>

        <section className="card">
          <h2 className="card-title">Bar & plates</h2>
          <p className="muted small">
            Tell the app what you load. During a workout it will show the plates to put on each side
            for every working weight.
          </p>
          <PlateInventoryEditor value={plates} onChange={setPlates} />
        </section>

        <section className="card">
          <h2 className="card-title">Strength standards</h2>
          <p className="muted small">
            Optional. Rate your main lifts against bodyweight standards on the Settings screen.
            You can fill this in later.
          </p>
          <StrengthProfileEditor
            value={profile}
            onChange={setProfile}
            idPrefix="onboarding-profile"
          />
        </section>

        <section className="card">
          <h2 className="card-title">Rest timer</h2>
          <p className="muted small">
            Starts automatically when you log a set. Skipping early is fine, but it asks you to
            confirm; the bar warns when you pass the maximum.
          </p>
          <RestTierPicker value={restByTier} onChange={setRest} />
        </section>

        <button
          type="button"
          className="btn btn-primary btn-block start-btn"
          onClick={() => dispatch({ type: 'saveSetup', weights, restByTier, plates, profile })}
        >
          Start training
        </button>
        <p className="muted tiny center">
          First up: {firstDay.label} · {firstDay.focus}. Everything is editable in Settings.
        </p>
      </div>
    </div>
  )
}
