import type { LiftId, LifterProfile, Sex } from './types'

/**
 * Per-lift strength levels, using the bodyweight-ratio tables published by
 * Symmetric Strength (https://symmetricstrength.com/standards). Each level is a
 * fixed multiple of bodyweight, with separate multipliers per sex and a flat
 * age adjustment above 40. Their tables round the resulting weights; we compare
 * against the unrounded multiple, which is what the model actually uses.
 */

export const STRENGTH_LEVELS = [
  'Beginner',
  'Novice',
  'Intermediate',
  'Proficient',
  'Advanced',
  'Elite',
] as const

export type StrengthLevel = 'Untrained' | (typeof STRENGTH_LEVELS)[number]

/** Lifts that have a published standard. Lat pulldown and T3 accessories do not. */
export type StandardLift = 'squat' | 'bench' | 'deadlift' | 'ohp' | 'row'

const STANDARD_LIFT_BY_ID: Record<string, StandardLift> = {
  squat: 'squat',
  bench: 'bench',
  deadlift: 'deadlift',
  ohp: 'ohp',
  row: 'row',
}

/** One-rep-max thresholds as a multiple of bodyweight, Beginner through Elite. */
const MULTIPLIERS: Record<StandardLift, Record<Sex, readonly number[]>> = {
  squat: {
    male: [0.5, 1, 1.5, 1.75, 2, 2.5],
    female: [0.35, 0.7, 1.05, 1.23, 1.4, 1.75],
  },
  bench: {
    male: [0.3, 0.75, 1, 1.25, 1.5, 2],
    female: [0.17, 0.41, 0.55, 0.69, 0.83, 1.1],
  },
  deadlift: {
    male: [0.5, 1.25, 1.75, 2, 2.5, 3],
    female: [0.35, 0.88, 1.23, 1.4, 1.75, 2.1],
  },
  ohp: {
    male: [0.2, 0.5, 0.7, 0.85, 1, 1.25],
    female: [0.11, 0.28, 0.39, 0.47, 0.55, 0.69],
  },
  row: {
    male: [0.3, 0.7, 1, 1.15, 1.35, 1.6],
    female: [0.18, 0.42, 0.6, 0.69, 0.81, 0.96],
  },
}

export const MIN_AGE = 13
export const MAX_AGE = 120
export const MIN_BODYWEIGHT = 50
export const MAX_BODYWEIGHT = 1000

export function standardLiftFor(liftId: LiftId): StandardLift | null {
  return Object.hasOwn(STANDARD_LIFT_BY_ID, liftId) ? STANDARD_LIFT_BY_ID[liftId] : null
}

/**
 * Flat adjustment from the standards' age view: no change under 40, then 5% per
 * decade down to 85% at 60+.
 */
export function ageFactor(age: number | null | undefined): number {
  if (age == null || !Number.isFinite(age) || age < 40) return 1
  if (age < 50) return 0.95
  if (age < 60) return 0.9
  return 0.85
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/**
 * Validates anything that may come from a form, storage, or a backup. Sex,
 * bodyweight, and age are all required; out-of-range numbers are clamped.
 */
export function normalizeProfile(value: unknown): LifterProfile | null {
  if (typeof value !== 'object' || value === null) return null
  const record = value as Record<string, unknown>
  const sex = record.sex
  const bodyweight = record.bodyweight
  const age = record.age
  if (sex !== 'male' && sex !== 'female') return null
  if (typeof bodyweight !== 'number' || !Number.isFinite(bodyweight)) return null
  if (typeof age !== 'number' || !Number.isFinite(age)) return null
  return {
    sex,
    bodyweight: Math.round(clamp(bodyweight, MIN_BODYWEIGHT, MAX_BODYWEIGHT)),
    age: Math.round(clamp(age, MIN_AGE, MAX_AGE)),
  }
}

export interface LevelThreshold {
  readonly level: Exclude<StrengthLevel, 'Untrained'>
  /** One-rep max needed, in pounds (unrounded). */
  readonly weight: number
}

export interface LiftLevel {
  /** 'Untrained' means below the lowest published threshold. */
  readonly level: StrengthLevel
  /** Index into STRENGTH_LEVELS, or -1 when below Beginner. */
  readonly index: number
  /** Estimated one-rep max divided by bodyweight. */
  readonly ratio: number
  /** The threshold for the current level in pounds, or null when Untrained. */
  readonly current: number | null
  /** The next level and the one-rep max needed for it, or null at Elite. */
  readonly next: LevelThreshold | null
}

/** Rounds away floating-point noise like 0.3 × 190 = 57.00000000000001. */
function tidy(value: number): number {
  return Math.round(value * 1000) / 1000
}

/**
 * Rates a one-rep max against the lifted standard. Returns null when the lift
 * has no standard, the profile is incomplete, or the input is not usable.
 */
export function levelForLift(
  liftId: LiftId,
  e1rm: number | null | undefined,
  profile: LifterProfile | null | undefined,
): LiftLevel | null {
  const standard = standardLiftFor(liftId)
  if (!standard || !profile) return null
  if (e1rm == null || !Number.isFinite(e1rm) || e1rm <= 0) return null
  if (!Number.isFinite(profile.bodyweight) || profile.bodyweight <= 0) return null

  const factor = ageFactor(profile.age)
  const thresholds = MULTIPLIERS[standard][profile.sex].map((multiple) =>
    tidy(multiple * profile.bodyweight * factor),
  )

  let index = -1
  for (let i = 0; i < thresholds.length; i++) {
    if (e1rm >= thresholds[i]) index = i
  }

  const nextIndex = index + 1
  return {
    level: index < 0 ? 'Untrained' : STRENGTH_LEVELS[index],
    index,
    ratio: e1rm / profile.bodyweight,
    current: index < 0 ? null : thresholds[index],
    next:
      nextIndex < thresholds.length
        ? { level: STRENGTH_LEVELS[nextIndex], weight: thresholds[nextIndex] }
        : null,
  }
}
