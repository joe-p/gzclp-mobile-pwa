import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { setHitTarget } from '../domain/session'
import type { SetRecord, Tier } from '../domain/types'
import { confirmAction } from '../platform/confirm'
import { colors, radius, spacing } from '../theme'
import { AppText } from './ui/AppText'
import { Button } from './ui/Button'
import { RepStepper } from './ui/Steppers'

interface SetRowProps {
  index: number
  set: SetRecord
  tier: Tier
  e1rm: number | null
  locked: boolean
  waitingOn: number | null
  need: number
  totals: { logged: number; target: number }
  passed: boolean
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
  const [draft, setDraft] = useState<number | null>(null)
  const logged = set.reps !== null
  const defaultReps = set.amrap ? Math.max(set.target, need) : set.target
  const reps = draft ?? set.reps ?? defaultReps
  const number = index + 1
  const lockHint = resting
    ? 'Rest first'
    : waitingOn === null
      ? 'Not yet'
      : `Log set ${waitingOn} first`
  const catchUp = set.amrap ? Math.max(0, need - set.target) : 0
  const short = Math.max(0, totals.target - totals.logged)
  const hit = logged && setHitTarget(set)
  const amrapNote = passed
    ? tier === 'T3'
      ? 'adds 5 lb'
      : 'stage hit'
    : tier === 'T3'
      ? 'holds weight'
      : `${short} short`

  const log = async () => {
    if (logged && reps !== set.reps) {
      const confirmed = await confirmAction({
        title: `Overwrite set ${number}?`,
        message: `It is logged at ${set.reps} reps and will become ${reps}.`,
        confirmLabel: 'Overwrite',
      })
      if (!confirmed) return
    }
    onLog(reps)
    setDraft(null)
  }

  const clear = () => {
    onLog(null)
    setDraft(null)
  }

  return (
    <View
      style={[
        styles.row,
        logged && hit && styles.ok,
        logged && !hit && styles.short,
        locked && styles.locked,
      ]}
    >
      <View style={styles.line}>
        <View style={styles.labelWrap}>
          <AppText variant="small" style={styles.label}>
            Set {number}
          </AppText>
          {set.amrap && (
            <View style={styles.amrapBadge}>
              <AppText variant="caption" tone="accent" style={styles.amrapText}>
                AMRAP
              </AppText>
            </View>
          )}
        </View>
        <AppText variant="small" tone={set.amrap ? 'accent' : 'muted'} style={styles.target}>
          {set.amrap ? `${set.target}+ reps` : `${set.target} reps`}
        </AppText>
        {locked && (
          <AppText variant="tiny" tone="dim" style={styles.lock}>
            {lockHint}
          </AppText>
        )}
      </View>

      <View style={styles.actions}>
        <RepStepper
          value={reps}
          onChange={setDraft}
          min={0}
          max={99}
          disabled={locked}
          accessibilityLabel={`Reps for set ${number}`}
        />
        <Button
          label={logged ? 'Update' : 'Log'}
          variant="ghost"
          compact
          disabled={locked}
          onPress={() => void log()}
          style={styles.logButton}
        />
        {logged && !locked && (
          <Button
            label="Clear"
            variant="text"
            compact
            onPress={clear}
            accessibilityLabel={`Clear set ${number}`}
            style={styles.clearButton}
          />
        )}
      </View>

      {catchUp > 0 && !logged && !locked && (
        <AppText variant="tiny" style={styles.catchUp}>
          {catchUp} rep{catchUp === 1 ? '' : 's'} short so far — hit {need} to make {totals.target}
        </AppText>
      )}

      {logged && (
        <View
          style={[
            styles.note,
            hit ? styles.noteOk : set.amrap ? styles.noteMiss : styles.noteShort,
          ]}
        >
          {set.amrap ? (
            <AppText variant="tiny" tone={passed ? 'ok' : 'muted'} style={styles.noteText}>
              Total {totals.logged}/{totals.target} reps · {amrapNote}
            </AppText>
          ) : hit ? (
            <AppText variant="tiny" tone="ok" style={styles.noteText}>
              {set.reps} reps
              {set.reps !== null && set.reps > set.target
                ? ` · ${set.reps - set.target} extra`
                : ''}
            </AppText>
          ) : (
            <AppText variant="tiny" tone="short" style={styles.noteText}>
              {set.reps} reps · {set.target - (set.reps ?? 0)} short
              {tier === 'T3'
                ? ' — every set needs its target to add weight'
                : ' — make it up on the AMRAP'}
            </AppText>
          )}
          {set.amrap && e1rm !== null && (
            <AppText variant="tiny" style={styles.e1rm}>
              e1RM {e1rm} lb
            </AppText>
          )}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
    gap: spacing.sm,
  },
  ok: {
    borderColor: 'rgba(94, 224, 138, 0.24)',
  },
  short: {
    borderColor: 'rgba(255, 200, 97, 0.24)',
  },
  locked: {
    opacity: 0.72,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  labelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontWeight: '800',
  },
  amrapBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: colors.accentSoft,
  },
  amrapText: {
    fontSize: 8,
    lineHeight: 10,
    letterSpacing: 0.5,
  },
  target: {
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    marginLeft: 'auto',
  },
  lock: {
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  logButton: {
    flex: 1,
    minWidth: 74,
    minHeight: 46,
  },
  clearButton: {
    minHeight: 40,
    paddingHorizontal: 8,
  },
  catchUp: {
    color: colors.short,
    fontWeight: '700',
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  noteOk: {},
  noteShort: {},
  noteMiss: {},
  noteText: {
    flexShrink: 1,
    fontWeight: '700',
  },
  e1rm: {
    color: colors.accent,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
})
