import { describe, expect, it } from 'vitest'
import {
  ageFactor,
  levelForLift,
  MAX_AGE,
  MAX_BODYWEIGHT,
  MIN_AGE,
  MIN_BODYWEIGHT,
  normalizeProfile,
  standardLiftFor,
} from './standards'
import type { LifterProfile } from './types'

const man190: LifterProfile = { sex: 'male', bodyweight: 190, age: 30 }
const woman140: LifterProfile = { sex: 'female', bodyweight: 140, age: 30 }

describe('standardLiftFor', () => {
  it('maps the built-in main lifts and ignores everything else', () => {
    expect(standardLiftFor('squat')).toBe('squat')
    expect(standardLiftFor('bench')).toBe('bench')
    expect(standardLiftFor('deadlift')).toBe('deadlift')
    expect(standardLiftFor('ohp')).toBe('ohp')
    expect(standardLiftFor('row')).toBe('row')
    expect(standardLiftFor('latpulldown')).toBeNull()
    expect(standardLiftFor('custom-123')).toBeNull()
  })
})

describe('ageFactor', () => {
  it('holds steady under 40 and drops by 5% per decade after', () => {
    expect(ageFactor(16)).toBe(1)
    expect(ageFactor(39)).toBe(1)
    expect(ageFactor(40)).toBe(0.95)
    expect(ageFactor(49)).toBe(0.95)
    expect(ageFactor(50)).toBe(0.9)
    expect(ageFactor(59)).toBe(0.9)
    expect(ageFactor(60)).toBe(0.85)
    expect(ageFactor(80)).toBe(0.85)
    expect(ageFactor(null)).toBe(1)
  })
})

describe('levelForLift', () => {
  it('matches the published bench press ladder for a 190 lb man', () => {
    // 0.3 / 0.75 / 1.0 / 1.25 / 1.5 / 2.0 × 190 lb.
    expect(levelForLift('bench', 56, man190)?.level).toBe('Untrained')
    expect(levelForLift('bench', 57, man190)?.level).toBe('Beginner')
    expect(levelForLift('bench', 142.4, man190)?.level).toBe('Beginner')
    expect(levelForLift('bench', 142.5, man190)?.level).toBe('Novice')
    expect(levelForLift('bench', 190, man190)?.level).toBe('Intermediate')
    expect(levelForLift('bench', 237.5, man190)?.level).toBe('Proficient')
    expect(levelForLift('bench', 380, man190)?.level).toBe('Elite')
  })

  it('matches the published squat ladder for a 190 lb man', () => {
    expect(levelForLift('squat', 332, man190)?.level).toBe('Intermediate')
    expect(levelForLift('squat', 332.4, man190)?.level).toBe('Intermediate')
    expect(levelForLift('squat', 332.5, man190)?.level).toBe('Proficient')
  })

  it('uses the separate multipliers for women', () => {
    // Female squat: 0.35 / 0.7 / 1.05 / 1.23 / 1.4 / 1.75 × 140 lb.
    expect(levelForLift('squat', 49, woman140)?.level).toBe('Beginner')
    expect(levelForLift('squat', 98, woman140)?.level).toBe('Novice')
    expect(levelForLift('squat', 147, woman140)?.level).toBe('Intermediate')
    // Female bench: 0.41 × 140 = 57.4 lb for Novice (58 lb in their rounded table).
    expect(levelForLift('bench', 57.4, woman140)?.level).toBe('Novice')
    // Female overhead press: 0.28 × 140 = 39.2 lb.
    expect(levelForLift('ohp', 39.2, woman140)?.level).toBe('Novice')
  })

  it('applies the age adjustment to the thresholds', () => {
    const man45: LifterProfile = { ...man190, age: 45 }
    // Beginner squat: 0.5 × 190 × 0.95 = 90.25 lb.
    expect(levelForLift('squat', 90, man45)?.level).toBe('Untrained')
    expect(levelForLift('squat', 90.25, man45)?.level).toBe('Beginner')
    // Intermediate: 1.5 × 190 × 0.95 = 270.75 lb.
    expect(levelForLift('squat', 270.75, man45)?.level).toBe('Intermediate')
  })

  it('reports the current threshold and the next level', () => {
    const level = levelForLift('bench', 190, man190)
    expect(level?.index).toBe(2)
    expect(level?.current).toBe(190)
    expect(level?.next).toEqual({ level: 'Proficient', weight: 237.5 })
    expect(level?.ratio).toBeCloseTo(1)

    expect(levelForLift('bench', 380, man190)?.next).toBeNull()
    expect(levelForLift('bench', 50, man190)?.next).toEqual({ level: 'Beginner', weight: 57 })
    expect(levelForLift('bench', 50, man190)?.current).toBeNull()
  })

  it('returns null when it cannot rate the lift', () => {
    expect(levelForLift('latpulldown', 200, man190)).toBeNull()
    expect(levelForLift('bench', 190, null)).toBeNull()
    expect(levelForLift('bench', null, man190)).toBeNull()
    expect(levelForLift('bench', 0, man190)).toBeNull()
  })
})

describe('normalizeProfile', () => {
  it('accepts a complete profile', () => {
    expect(normalizeProfile({ sex: 'female', bodyweight: 140.4, age: 30.6 })).toEqual({
      sex: 'female',
      bodyweight: 140,
      age: 31,
    })
  })

  it('clamps bodyweight and age to sensible ranges', () => {
    expect(normalizeProfile({ sex: 'male', bodyweight: 10, age: 5 })).toEqual({
      sex: 'male',
      bodyweight: MIN_BODYWEIGHT,
      age: MIN_AGE,
    })
    expect(normalizeProfile({ sex: 'male', bodyweight: 5000, age: 500 })).toEqual({
      sex: 'male',
      bodyweight: MAX_BODYWEIGHT,
      age: MAX_AGE,
    })
  })

  it('rejects anything incomplete or malformed', () => {
    expect(normalizeProfile(null)).toBeNull()
    expect(normalizeProfile('male')).toBeNull()
    expect(normalizeProfile({})).toBeNull()
    expect(normalizeProfile({ sex: 'other', bodyweight: 180, age: 30 })).toBeNull()
    expect(normalizeProfile({ sex: 'male', age: 30 })).toBeNull()
    expect(normalizeProfile({ sex: 'male', bodyweight: 180 })).toBeNull()
    expect(normalizeProfile({ sex: 'male', bodyweight: NaN, age: 30 })).toBeNull()
    expect(normalizeProfile({ sex: 'male', bodyweight: 180, age: Infinity })).toBeNull()
  })
})
