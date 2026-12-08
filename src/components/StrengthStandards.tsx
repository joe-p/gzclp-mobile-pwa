import { useState } from 'react'
import { e1rmForStage } from '../domain/onerm'
import { resolveLift, slotsForTier } from '../domain/program'
import {
  levelForLift,
  normalizeProfile,
  type LevelThreshold,
  type LiftLevel,
  type StrengthLevel,
} from '../domain/standards'
import type { AppData, LiftDefinition, LifterProfile, Sex } from '../domain/types'
import { formatWeight, roundUpToIncrement } from '../domain/units'
import { useApp } from '../store/context'

export function LevelBadge({ level }: { level: StrengthLevel }) {
  return <span className={`level-badge level-${level.toLowerCase()}`}>{level}</span>
}

interface ProfileForm {
  sex: Sex | null
  bodyweight: string
  age: string
}

function toForm(value: LifterProfile | null): ProfileForm {
  return {
    sex: value?.sex ?? null,
    bodyweight: value ? String(value.bodyweight) : '',
    age: value ? String(value.age) : '',
  }
}

/** Empty or half-typed fields become NaN, which the normalizer rejects. */
function parseField(text: string): number {
  const trimmed = text.trim()
  return trimmed === '' ? NaN : Number(trimmed)
}

function digitsOnly(text: string): string {
  return text.replace(/[^0-9.]/g, '')
}

interface StrengthProfileEditorProps {
  value: LifterProfile | null
  onChange: (profile: LifterProfile | null) => void
  idPrefix?: string
}

/**
 * Sex, bodyweight, and age. Everything is local while editing and only
 * committed on blur or when a sex chip is picked, so a half-typed number never
 * briefly saves a clamped value. An incomplete form clears the profile.
 */
export function StrengthProfileEditor({
  value,
  onChange,
  idPrefix = 'profile',
}: StrengthProfileEditorProps) {
  const [form, setForm] = useState<ProfileForm>(() => toForm(value))

  const commit = (next: ProfileForm) => {
    setForm(next)
    onChange(
      normalizeProfile({
        sex: next.sex,
        bodyweight: parseField(next.bodyweight),
        age: parseField(next.age),
      }),
    )
  }

  const update = (patch: Partial<ProfileForm>) => setForm((current) => ({ ...current, ...patch }))

  return (
    <div className="profile-editor">
      <div className="chip-row profile-sex" role="group" aria-label="Sex">
        {(['male', 'female'] as Sex[]).map((sex) => (
          <button
            key={sex}
            type="button"
            className={`chip${form.sex === sex ? ' is-selected' : ''}`}
            aria-pressed={form.sex === sex}
            onClick={() => commit({ ...form, sex })}
          >
            {sex === 'male' ? 'Male' : 'Female'}
          </button>
        ))}
      </div>

      <div className="profile-fields">
        <label className="profile-field">
          <span className="profile-caption">Bodyweight</span>
          <span className="profile-input">
            <input
              id={`${idPrefix}-bodyweight`}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="180"
              aria-label="Bodyweight in pounds"
              value={form.bodyweight}
              onChange={(event) => update({ bodyweight: digitsOnly(event.target.value) })}
              onBlur={() => commit(form)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur()
              }}
            />
            <span className="profile-unit">lb</span>
          </span>
        </label>

        <label className="profile-field">
          <span className="profile-caption">Age</span>
          <span className="profile-input">
            <input
              id={`${idPrefix}-age`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="30"
              aria-label="Age in years"
              value={form.age}
              onChange={(event) => update({ age: digitsOnly(event.target.value) })}
              onBlur={() => commit(form)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur()
              }}
            />
            <span className="profile-unit">yr</span>
          </span>
        </label>
      </div>
    </div>
  )
}

interface LevelRow {
  liftId: string
  lift: LiftDefinition
  e1rm: number
  level: LiftLevel
}

function currentLevelRows(data: AppData, profile: LifterProfile | null): LevelRow[] {
  if (!profile) return []

  const rows: LevelRow[] = []
  for (const { liftId, key } of slotsForTier('T1', data.t3ByDay)) {
    const track = data.tracks[key]
    if (!track) continue
    const e1rm = e1rmForStage(track.weight, 'T1', track.stage)
    const level = levelForLift(liftId, e1rm, profile)
    if (e1rm === null || !level) continue
    rows.push({ liftId, lift: resolveLift(data.lifts, liftId), e1rm, level })
  }
  return rows
}

function nextLabel(next: LevelThreshold | null): string {
  if (!next) return 'Top level'
  return `${next.level} at ${formatWeight(roundUpToIncrement(next.weight))} lb`
}

function LevelRows({ rows }: { rows: readonly LevelRow[] }) {
  return (
    <ul className="level-list">
      {rows.map(({ liftId, lift, e1rm, level }) => (
        <li className="level-row" key={liftId}>
          <div className="level-lift">
            <span className="level-lift-name">{lift.name}</span>
            <span className="level-lift-meta">
              {formatWeight(e1rm)} lb · {level.ratio.toFixed(2)}× bodyweight
            </span>
          </div>
          <div className="level-result">
            <LevelBadge level={level.level} />
            <span className="level-next">{nextLabel(level.next)}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Settings card: opt into a profile, then see every main lift's level. */
export function StrengthLevelsCard() {
  const { data, dispatch } = useApp()
  const profile = data.settings.profile
  const rows = currentLevelRows(data, profile)

  return (
    <section className="card">
      <h2 className="card-title">Strength standards</h2>
      <p className="muted small">
        Per-lift levels from{' '}
        <a
          className="inline-link"
          href="https://symmetricstrength.com/standards"
          target="_blank"
          rel="noopener noreferrer"
        >
          Symmetric Strength
        </a>
        &rsquo;s bodyweight-ratio tables. Each level is a multiple of bodyweight, with separate
        multipliers by sex and a small adjustment from 40 onward. These compare you with strength
        athletes, not the general gym population.
      </p>

      <StrengthProfileEditor
        value={profile}
        onChange={(next) => dispatch({ type: 'updateSettings', patch: { profile: next } })}
      />

      {profile ? (
        <LevelRows rows={rows} />
      ) : (
        <p className="muted tiny level-hint">
          Add sex, bodyweight, and age to rate your lifts. Optional — training works without it.
        </p>
      )}
    </section>
  )
}
