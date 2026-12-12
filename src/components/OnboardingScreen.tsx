import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { normalizePlateInventory } from '../domain/plates'
import { allTrackKeys, programDays } from '../domain/program'
import type { AppData, LifterProfile, PlateInventory, RestByTier, RestRange, Tier, TrackKey } from '../domain/types'
import { pickBackupFile } from '../platform/backups'
import { notify } from '../platform/confirm'
import { useApp } from '../store/context'
import { cloneRestByTier } from '../store/defaults'
import { colors, maxContentWidth, spacing } from '../theme'
import { StrengthProfileEditor } from './StrengthStandards'
import { PlateInventoryEditor } from './settings/PlateInventoryEditor'
import { RestTierPicker } from './settings/RestTierPicker'
import { TrackWeightList } from './settings/WeightRows'
import { UploadIcon } from './icons'
import { AppText } from './ui/AppText'
import { Button } from './ui/Button'
import { Card } from './ui/Card'

export function OnboardingScreen() {
  const { data, dispatch } = useApp()
  const insets = useSafeAreaInsets()
  const [weights, setWeights] = useState<Record<TrackKey, number>>(() => {
    const initial = {} as Record<TrackKey, number>
    for (const key of allTrackKeys(data.t3ByDay, data.t3Library)) initial[key] = data.tracks[key].weight
    return initial
  })
  const [restByTier, setRestByTier] = useState<RestByTier>(() =>
    cloneRestByTier(data.settings.restByTier),
  )
  const [plates, setPlates] = useState<PlateInventory>(() =>
    normalizePlateInventory(data.settings.plates),
  )
  const [profile, setProfile] = useState<LifterProfile | null>(data.settings.profile)
  const [importing, setImporting] = useState(false)

  const setWeight = (key: TrackKey, weight: number) => {
    setWeights((current) => ({ ...current, [key]: weight }))
  }

  const setRest = (tier: Tier, range: RestRange) => {
    setRestByTier((current) => ({ ...current, [tier]: range }))
  }

  const importBackup = async () => {
    if (importing) return
    setImporting(true)
    try {
      const imported = await pickBackupFile()
      if (imported) applyImport(imported)
    } catch (error) {
      notify(
        'Import failed',
        error instanceof Error ? error.message : 'That file is not a GZCLP backup.',
      )
    } finally {
      setImporting(false)
    }
  }

  const applyImport = (imported: AppData) => {
    dispatch({
      type: 'importData',
      data: { ...imported, settings: { ...imported.settings, setupComplete: true } },
    })
  }

  const firstDay = programDays(data.t3ByDay)[0]

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 28,
        },
      ]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.hero}>
        <View style={styles.mark}>
          <AppText style={styles.markText}>GZ</AppText>
        </View>
        <AppText variant="eyebrow">GZCLP · 4-day linear progression</AppText>
        <AppText variant="title" style={styles.heroTitle}>
          Set your starting weights
        </AppText>
        <AppText variant="small" tone="muted">
          Enter the weight you can lift today for the target reps. The app handles progression from
          there — weight never changes mid-session.
        </AppText>
        <Button
          label={importing ? 'Importing…' : 'Import an existing backup'}
          variant="ghost"
          icon={<UploadIcon size={18} color={colors.text} />}
          disabled={importing}
          onPress={() => void importBackup()}
          style={styles.importButton}
        />
      </View>

      <Card>
        <AppText variant="cardTitle" style={styles.cardTitle}>
          T1 · main lifts
        </AppText>
        <AppText variant="small" tone="muted" style={styles.cardBody}>
          5×3 with the last set AMRAP. Start near your 3–5 rep max.
        </AppText>
        <TrackWeightList
          tier="T1"
          lifts={data.lifts}
          t3ByDay={data.t3ByDay}
          weightFor={(key) => weights[key]}
          onChange={setWeight}
        />
      </Card>

      <Card>
        <AppText variant="cardTitle" style={styles.cardTitle}>
          T2 · secondary lifts
        </AppText>
        <AppText variant="small" tone="muted" style={styles.cardBody}>
          3×10 with the last set AMRAP. Around 60% of your T1 weight works well.
        </AppText>
        <TrackWeightList
          tier="T2"
          lifts={data.lifts}
          t3ByDay={data.t3ByDay}
          weightFor={(key) => weights[key]}
          onChange={setWeight}
        />
      </Card>

      <Card>
        <AppText variant="cardTitle" style={styles.cardTitle}>
          T3 · accessories
        </AppText>
        <AppText variant="small" tone="muted" style={styles.cardBody}>
          3×15+. Hit 15 + 15 + 25 (every set at target, the AMRAP past 25) to add 5 lb; missing
          any set holds the weight. Add or remove accessories per day later in Settings.
        </AppText>
        <TrackWeightList
          tier="T3"
          lifts={data.lifts}
          t3ByDay={data.t3ByDay}
          weightFor={(key) => weights[key]}
          onChange={setWeight}
        />
      </Card>

      <Card>
        <AppText variant="cardTitle" style={styles.cardTitle}>
          Bar & plates
        </AppText>
        <AppText variant="small" tone="muted" style={styles.cardBody}>
          Tell the app what you load. During a workout it will show the plates to put on each side
          for every working weight.
        </AppText>
        <PlateInventoryEditor value={plates} onChange={setPlates} />
      </Card>

      <Card>
        <AppText variant="cardTitle" style={styles.cardTitle}>
          Strength standards
        </AppText>
        <AppText variant="small" tone="muted" style={styles.cardBody}>
          Optional. Rate your main lifts against bodyweight standards on the Settings screen. You
          can fill this in later.
        </AppText>
        <StrengthProfileEditor
          key={profile ? `${profile.sex}:${profile.bodyweight}:${profile.age}` : 'empty'}
          value={profile}
          onChange={setProfile}
        />
      </Card>

      <Card>
        <AppText variant="cardTitle" style={styles.cardTitle}>
          Rest timer
        </AppText>
        <AppText variant="small" tone="muted" style={styles.cardBody}>
          Starts automatically when you log a set. Skipping early is fine, but it asks you to
          confirm; the bar warns when you pass the maximum.
        </AppText>
        <RestTierPicker value={restByTier} onChange={setRest} />
      </Card>

      <Button
        label="Start training"
        variant="primary"
        block
        onPress={() =>
          dispatch({ type: 'saveSetup', weights, restByTier, plates, profile })
        }
        style={styles.start}
      />
      <AppText variant="tiny" tone="dim" center>
        First up: {firstDay.label} · {firstDay.focus}. Everything is editable in Settings.
      </AppText>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  hero: {
    gap: 10,
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  mark: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
    shadowColor: colors.accent,
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  markText: {
    color: colors.accentInk,
    fontWeight: '900',
    fontSize: 20,
    letterSpacing: -0.6,
  },
  heroTitle: {
    fontSize: 28,
    lineHeight: 33,
    letterSpacing: -0.6,
  },
  importButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
  },
  cardTitle: {
    marginBottom: 6,
  },
  cardBody: {
    marginBottom: spacing.md,
  },
  start: {
    marginTop: spacing.xs,
  },
})
