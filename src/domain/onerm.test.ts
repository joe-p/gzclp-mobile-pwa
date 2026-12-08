import { describe, expect, it } from 'vitest'
import { e1rmForStage, epley1rm, weightFor1rm } from './onerm'

describe('e1rmForStage', () => {
  it('uses the rep target of the current T1 stage', () => {
    expect(e1rmForStage(135, 'T1', 0)).toBe(149)
    expect(e1rmForStage(135, 'T1', 1)).toBe(144)
    expect(e1rmForStage(135, 'T1', 2)).toBe(135)
  })

  it('uses the rep target of the current T2 stage', () => {
    expect(e1rmForStage(100, 'T2', 0)).toBe(133)
    expect(e1rmForStage(100, 'T2', 1)).toBe(127)
    expect(e1rmForStage(100, 'T2', 2)).toBe(120)
  })

  it('clamps out-of-range stages to the nearest scheme', () => {
    expect(e1rmForStage(135, 'T1', 99)).toBe(135)
    expect(e1rmForStage(100, 'T2', -1)).toBe(133)
  })

  it('has no estimate for T3 or invalid weights', () => {
    expect(e1rmForStage(50, 'T3', 0)).toBeNull()
    expect(e1rmForStage(0, 'T1', 0)).toBeNull()
  })
})

describe('weightFor1rm', () => {
  it('inverts the Epley estimate at the current rep target', () => {
    // 245 × (1 + 3/30) = 269.5, which rounds to 270; 240 only reaches 264.
    expect(weightFor1rm(270, 3)).toBe(245)
    // 210 × (1 + 5/30) = 245; 205 only reaches 239.
    expect(weightFor1rm(240, 5)).toBe(210)
    // 75 × (1 + 10/30) = 100 exactly.
    expect(weightFor1rm(100, 10)).toBe(75)
  })

  it('rounds a single up to the next plate jump', () => {
    expect(weightFor1rm(270, 1)).toBe(270)
    expect(weightFor1rm(271, 1)).toBe(275)
  })

  it('returns the lightest weight that reaches the target', () => {
    for (const [target, reps] of [
      [270, 3],
      [240, 5],
      [100, 10],
      [133, 8],
      [57, 10],
      [500, 2],
    ] as const) {
      const weight = weightFor1rm(target, reps)
      expect(weight).not.toBeNull()
      expect(weight! % 5).toBe(0)
      expect(epley1rm(weight!, reps)!).toBeGreaterThanOrEqual(target)
      if (weight! > 5) expect(epley1rm(weight! - 5, reps)!).toBeLessThan(target)
    }
  })

  it('rejects unusable input', () => {
    expect(weightFor1rm(0, 5)).toBeNull()
    expect(weightFor1rm(NaN, 5)).toBeNull()
    expect(weightFor1rm(200, 0)).toBeNull()
  })
})
