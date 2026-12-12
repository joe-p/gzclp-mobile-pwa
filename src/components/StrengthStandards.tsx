import { useState } from 'react'
import { Linking, TextInput, View, StyleSheet } from 'react-native'
import { e1rmForStage } from '../domain/onerm'
import { resolveLift, slotsForTier } from '../domain/program'
import {
  levelForLift,
  normalizeProfile,
  type LevelThreshold,
  type LiftLevel,
  type StrengthLevel,
} from '../domain/standards'
import type { AppData, LifterProfile, Sex } from '../domain/types'
import { formatWeight, roundUpToIncrement } from '../domain/units'
import { useApp } from '../store/context'
import { radius, spacing, useStyles, useTheme } from '../theme'
import type { Colors } from '../theme'
import { AppText } from './ui/AppText'
import { Section } from './ui/Section'
import { Chip } from './ui/Chip'

export function LevelBadge({ level }: { level: StrengthLevel }) {
  const styles = useStyles(createStyles)
  const { colors } = useTheme()
  const tone =
    level === 'Novice' || level === 'Intermediate'
      ? colors.t2
      : level === 'Proficient' || level === 'Advanced'
        ? colors.accent
        : level === 'Elite'
          ? colors.t3
          : colors.muted

  return (
    <View style={styles.badge}>
      <AppText
        style={[styles.badgeText, { color: tone }]}
        numberOfLines={1}
      >
        {level}
      </AppText>
    </View>
  )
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

function parseField(text: string): number {
  const trimmed = text.trim()
  return trimmed === '' ? NaN : Number(trimmed)
}

function digitsOnly(text: string): string {
  return text.replace(/[^0-9.]/g, '')
}

export interface StrengthProfileEditorProps {
  value: LifterProfile | null
  onChange: (profile: LifterProfile | null) => void
}

/**
 * Sex, bodyweight, and age. Everything is local while editing and only
 * committed on blur or when a sex chip is picked, so a half-typed number never
 * briefly saves a clamped value. An incomplete form clears the profile.
 */
export function StrengthProfileEditor({ value, onChange }: StrengthProfileEditorProps) {
  const styles = useStyles(createStyles)
  const { colors } = useTheme()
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
    <View style={styles.profileEditor}>
      <View style={styles.sexRow}>
        {(['male', 'female'] as Sex[]).map((sex) => (
          <Chip
            key={sex}
            label={sex === 'male' ? 'Male' : 'Female'}
            selected={form.sex === sex}
            onPress={() => commit({ ...form, sex })}
            style={styles.sexChip}
          />
        ))}
      </View>

      <View style={styles.profileFields}>
        <View style={styles.profileField}>
          <AppText variant="caption" style={styles.profileCaption}>
            Bodyweight
          </AppText>
          <View style={styles.profileInput}>
            <TextInput
              accessibilityLabel="Bodyweight in pounds"
              keyboardType="decimal-pad"
              placeholder="180"
              placeholderTextColor={colors.dim}
              value={form.bodyweight}
              onChangeText={(text) => update({ bodyweight: digitsOnly(text) })}
              onBlur={() => commit(form)}
              style={styles.profileTextInput}
            />
            <AppText variant="tiny" style={styles.profileUnit}>
              lb
            </AppText>
          </View>
        </View>

        <View style={styles.profileField}>
          <AppText variant="caption" style={styles.profileCaption}>
            Age
          </AppText>
          <View style={styles.profileInput}>
            <TextInput
              accessibilityLabel="Age in years"
              keyboardType="number-pad"
              placeholder="30"
              placeholderTextColor={colors.dim}
              value={form.age}
              onChangeText={(text) => update({ age: digitsOnly(text) })}
              onBlur={() => commit(form)}
              style={styles.profileTextInput}
            />
            <AppText variant="tiny" style={styles.profileUnit}>
              yr
            </AppText>
          </View>
        </View>
      </View>
    </View>
  )
}

interface LevelRow {
  liftId: string
  name: string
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
    rows.push({ liftId, name: resolveLift(data.lifts, liftId).name, e1rm, level })
  }
  return rows
}

function nextLabel(next: LevelThreshold | null): string {
  if (!next) return 'Top level'
  return `${next.level} at ${formatWeight(roundUpToIncrement(next.weight))} lb`
}

function LevelRows({ rows }: { rows: readonly LevelRow[] }) {
  const styles = useStyles(createStyles)
  return (
    <View style={styles.levelList}>
      {rows.map(({ liftId, name, e1rm, level }) => (
        <View style={styles.levelRow} key={liftId}>
          <View style={styles.levelLift}>
            <AppText variant="small" style={styles.levelName}>
              {name}
            </AppText>
            <AppText variant="tiny" tone="muted" style={styles.levelMeta}>
              {formatWeight(e1rm)} lb · {level.ratio.toFixed(2)}× bodyweight
            </AppText>
          </View>
          <View style={styles.levelResult}>
            <LevelBadge level={level.level} />
            <AppText variant="tiny" tone="dim" style={styles.levelNext}>
              {nextLabel(level.next)}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  )
}

/** Settings card: opt into a profile, then see every main lift's level. */
export function StrengthLevelsCard() {
  const styles = useStyles(createStyles)
  const { data, dispatch } = useApp()
  const profile = data.settings.profile
  const rows = currentLevelRows(data, profile)

  return (
    <Section title="Strength standards">
      <View style={styles.block}>
      <AppText variant="small" tone="muted" style={styles.cardBody}>
        Per-lift levels from{' '}
        <AppText
          variant="small"
          tone="accent"
          style={styles.link}
          onPress={() => {
            void Linking.openURL('https://symmetricstrength.com/standards').catch(() => {})
          }}
        >
          Symmetric Strength
        </AppText>
        &rsquo;s bodyweight-ratio tables. Each level is a multiple of bodyweight, with separate
        multipliers by sex and a small adjustment from 40 onward. These compare you with strength
        athletes, not the general gym population.
      </AppText>

      <StrengthProfileEditor
        key={profile ? `${profile.sex}:${profile.bodyweight}:${profile.age}` : 'empty'}
        value={profile}
        onChange={(next) => dispatch({ type: 'updateSettings', patch: { profile: next } })}
      />

      {profile ? (
        <LevelRows rows={rows} />
      ) : (
        <AppText variant="tiny" tone="muted" style={styles.hint}>
          Add sex, bodyweight, and age to rate your lifts. Optional — training works without it.
        </AppText>
      )}
      </View>
    </Section>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.surface2,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
  profileEditor: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  sexRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sexChip: {
    flex: 1,
  },
  profileFields: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  profileField: {
    flex: 1,
    gap: 4,
  },
  profileCaption: {
    fontWeight: '500',
  },
  profileInput: {
    height: 44,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
  },
  profileTextInput: {
    flex: 1,
    minWidth: 0,
    padding: 0,
    color: colors.text,
    fontSize: 16,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  profileUnit: {
    fontWeight: '500',
    color: colors.muted,
  },
  levelList: {
    gap: spacing.sm,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
  },
  levelLift: {
    flex: 1,
    minWidth: 0,
  },
  levelName: {
    fontWeight: '500',
  },
  levelMeta: {
    fontVariant: ['tabular-nums'],
  },
  levelResult: {
    alignItems: 'flex-end',
    gap: 4,
    flexShrink: 0,
  },
  levelNext: {
    fontSize: 11,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  block: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  cardBody: {
    marginBottom: spacing.md,
  },
  link: {
    fontWeight: '500',
  },
  hint: {
    marginTop: 2,
  },
})
