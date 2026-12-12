import { useState } from 'react'
import { Linking, Pressable, StyleSheet, TextInput, View } from 'react-native'
import { e1rmForStage } from '../domain/onerm'
import {
  dayForSlot,
  programDays,
  resolveLift,
  slotsForTier,
  stageSpec,
  trackKey,
} from '../domain/program'
import type { AppData, LiftId, ProgramDay, Tier } from '../domain/types'
import { formatWeight, minWeightForTier } from '../domain/units'
import { exportBackup, importBackupFromUrl, pickBackupFile } from '../platform/backups'
import { confirmAction, notify } from '../platform/confirm'
import { hapticSelection } from '../platform/haptics'
import { ensureNotificationPermission } from '../platform/notifications'
import { useApp } from '../store/context'
import { colors, radius, spacing } from '../theme'
import { CheckIcon, DownloadIcon, LinkIcon, TrashIcon, UploadIcon, XIcon } from './icons'
import { MoveButtons, WeightRow } from './settings/WeightRows'
import { PlateInventoryEditor } from './settings/PlateInventoryEditor'
import { RestTierPicker } from './settings/RestTierPicker'
import { StrengthLevelsCard } from './StrengthStandards'
import { AppText } from './ui/AppText'
import { Button } from './ui/Button'
import { Card } from './ui/Card'
import { OptionSheet } from './ui/OptionSheet'
import { Screen, Stack } from './ui/Screen'
import { Toggle } from './ui/Toggle'
import { WeightInput } from './ui/Steppers'
import { TierDot } from './ui/TierDot'

/** One lift's T1 and T2 working weights, side by side. */
function MainLiftGrid() {
  const { data, dispatch } = useApp()
  const days = programDays(data.t3ByDay)
  const lifts = slotsForTier('T1', data.t3ByDay)

  return (
    <View style={styles.liftPairList}>
      {lifts.map(({ liftId }) => {
        const lift = resolveLift(data.lifts, liftId)
        return (
          <View style={styles.liftPair} key={liftId}>
            <View style={styles.liftPairHead}>
              <AppText variant="small" style={styles.weightName}>
                {lift.name}
              </AppText>
              <AppText variant="tiny" tone="dim">
                T1 {dayForSlot(days, liftId, 'T1')?.label ?? '—'} · T2{' '}
                {dayForSlot(days, liftId, 'T2')?.label ?? '—'}
              </AppText>
            </View>
            <View style={styles.liftPairGrid}>
              {(['T1', 'T2'] as Tier[]).map((tier) => {
                const key = trackKey(liftId, tier)
                const track = data.tracks[key]
                const stage = track?.stage ?? 0
                const spec = stageSpec(tier, stage)
                const e1rm = track ? e1rmForStage(track.weight, tier, stage) : null
                return (
                  <View style={styles.liftPairCell} key={tier}>
                    <View style={styles.liftPairTag}>
                      <TierDot tier={tier} size="sm" />
                      <AppText variant="tiny" tone="dim" style={styles.flexText}>
                        {spec.sets}×{spec.reps}+ · stage {stage + 1}
                      </AppText>
                    </View>
                    <WeightInput
                      compact
                      value={track?.weight ?? 0}
                      label={`${lift.name} ${tier}`}
                      min={minWeightForTier(tier)}
                      onChange={(weight) => dispatch({ type: 'updateTrackWeight', key, weight })}
                    />
                    {e1rm !== null && (
                      <AppText variant="tiny" tone="accent" style={styles.liftPairE1rm}>
                        e1RM {formatWeight(e1rm)} lb
                      </AppText>
                    )}
                  </View>
                )
              })}
            </View>
          </View>
        )
      })}
    </View>
  )
}

/** Every accessory the user has configured, with its working weight. */
function T3LibraryList() {
  const { data, dispatch } = useApp()

  if (data.t3Library.length === 0) {
    return (
      <AppText variant="small" tone="muted">
        No T3 exercises yet — add one below.
      </AppText>
    )
  }

  return (
    <View style={styles.weightList}>
      {data.t3Library.map((liftId) => {
        const key = trackKey(liftId, 'T3')
        const track = data.tracks[key]
        return (
          <WeightRow
            key={liftId}
            lift={resolveLift(data.lifts, liftId)}
            tier="T3"
            weight={track?.weight ?? 0}
            stage={0}
            showStage={false}
            removeLabel={`Delete ${resolveLift(data.lifts, liftId).name} from your T3 list`}
            onRemove={() => dispatch({ type: 'deleteT3', liftId })}
            onChange={(weight) => dispatch({ type: 'updateTrackWeight', key, weight })}
          />
        )
      })}
    </View>
  )
}

function AddT3Form() {
  const { dispatch } = useApp()
  const [name, setName] = useState('')
  const [barbell, setBarbell] = useState(false)

  const trimmed = name.trim()
  const canAdd = trimmed.length > 0

  const submit = () => {
    if (!canAdd) return
    dispatch({ type: 'createT3', name: trimmed, barbell })
    hapticSelection()
    setName('')
    setBarbell(false)
  }

  return (
    <View style={styles.addForm}>
      <View style={styles.addRow}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel="Barbell loaded accessory"
          accessibilityState={{ checked: barbell }}
          onPress={() => setBarbell((value) => !value)}
          style={styles.checkRow}
        >
          <View style={[styles.checkbox, barbell && styles.checkboxOn]}>
            {barbell && <CheckIcon size={12} color={colors.accentInk} />}
          </View>
          <AppText variant="tiny" tone="muted" style={styles.checkLabel}>
            Barbell
          </AppText>
        </Pressable>
        <TextInput
          accessibilityLabel="New T3 exercise"
          value={name}
          onChangeText={setName}
          placeholder={barbell ? 'e.g. Curl' : 'Add T3 exercise'}
          placeholderTextColor={colors.dim}
          maxLength={40}
          returnKeyType="done"
          onSubmitEditing={submit}
          style={styles.addInput}
        />
        <Button
          label="Add"
          variant="ghost"
          compact
          disabled={!canAdd}
          onPress={submit}
          style={styles.addButton}
        />
      </View>
      {barbell && (
        <AppText variant="tiny" tone="dim" style={styles.addNote}>
          “Barbell” is added automatically.
        </AppText>
      )}
    </View>
  )
}

/** Picks which of the library accessories a single day runs. */
function DayT3Picker({ day }: { day: ProgramDay }) {
  const { data, dispatch } = useApp()
  const [pickerOpen, setPickerOpen] = useState(false)
  const assigned = day.slots
    .filter((slot) => slot.tier === 'T3')
    .map((slot) => resolveLift(data.lifts, slot.liftId))
  const assignedIds = assigned.map((lift) => lift.id)
  const available = data.t3Library
    .filter((liftId) => !assignedIds.includes(liftId))
    .map((liftId) => resolveLift(data.lifts, liftId))
    .sort((a, b) => a.name.localeCompare(b.name))

  return (
    <View style={styles.dayT3}>
      {assigned.length > 0 ? (
        <View style={styles.dayT3List}>
          {assigned.map((lift, index) => (
            <View style={styles.dayT3Row} key={lift.id}>
              <TierDot tier="T3" size="sm" />
              <AppText variant="small" numberOfLines={1} style={styles.dayT3Name}>
                {lift.name}
              </AppText>
              <MoveButtons
                labels={{
                  up: `Move ${lift.name} earlier in ${day.label}`,
                  down: `Move ${lift.name} later in ${day.label}`,
                }}
                canMoveUp={index > 0}
                canMoveDown={index < assigned.length - 1}
                onMove={(direction) =>
                  dispatch({ type: 'moveT3', dayId: day.id, liftId: lift.id, direction })
                }
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${lift.name} from ${day.label}`}
                onPress={() => dispatch({ type: 'unassignT3', dayId: day.id, liftId: lift.id })}
                style={({ pressed }) => [styles.rowRemove, pressed && styles.pressed]}
              >
                <XIcon size={14} color={colors.miss} />
              </Pressable>
            </View>
          ))}
        </View>
      ) : (
        <AppText variant="small" tone="muted">
          No accessories on this day.
        </AppText>
      )}

      {available.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Add a T3 exercise to ${day.label}`}
          onPress={() => setPickerOpen(true)}
          style={({ pressed }) => [styles.addT3Button, pressed && styles.pressed]}
        >
          <AppText variant="small" style={styles.addT3Text}>
            Add T3…
          </AppText>
        </Pressable>
      ) : (
        <AppText variant="tiny" tone="dim" style={styles.dayT3Note}>
          {data.t3Library.length === 0
            ? 'Add T3 exercises in the Lifts card first.'
            : 'Every T3 in your list is already on this day.'}
        </AppText>
      )}

      <OptionSheet
        visible={pickerOpen}
        title={`Add T3 to ${day.label}`}
        options={available.map((lift) => ({ value: lift.id, label: lift.name }))}
        onSelect={(liftId) => dispatch({ type: 'assignT3', dayId: day.id, liftId: liftId as LiftId })}
        onClose={() => setPickerOpen(false)}
        emptyLabel="No accessories left in your library."
      />
    </View>
  )
}

export function SettingsScreen() {
  const { data, dispatch } = useApp()
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)
  const [urlOpen, setUrlOpen] = useState(false)
  const [url, setUrl] = useState('')
  const [urlBusy, setUrlBusy] = useState(false)
  const days = programDays(data.t3ByDay)

  const applyImport = (imported: AppData) => {
    dispatch({
      type: 'importData',
      data: { ...imported, settings: { ...imported.settings, setupComplete: true } },
    })
  }

  const importFile = async () => {
    try {
      const imported = await pickBackupFile()
      if (!imported) return
      applyImport(imported)
      setMessage({ tone: 'ok', text: 'Backup imported.' })
    } catch (error) {
      setMessage({
        tone: 'error',
        text: error instanceof Error ? error.message : 'Import failed.',
      })
    }
  }

  const importFromUrl = async () => {
    if (urlBusy || url.trim().length === 0) return
    setUrlBusy(true)
    setMessage(null)
    try {
      applyImport(await importBackupFromUrl(url))
      setMessage({ tone: 'ok', text: 'Backup imported from URL.' })
      setUrl('')
      setUrlOpen(false)
    } catch (error) {
      setMessage({
        tone: 'error',
        text: error instanceof Error ? error.message : 'Import failed.',
      })
    } finally {
      setUrlBusy(false)
    }
  }

  const exportData = async () => {
    try {
      await exportBackup(data)
    } catch (error) {
      setMessage({
        tone: 'error',
        text: error instanceof Error ? error.message : 'Export failed.',
      })
    }
  }

  const reset = async () => {
    const confirmed = await confirmAction({
      title: 'Delete all data?',
      message: 'Delete every workout and reset all weights to defaults? This cannot be undone.',
      confirmLabel: 'Reset',
      destructive: true,
    })
    if (confirmed) {
      dispatch({ type: 'resetData' })
      setMessage({ tone: 'ok', text: 'All data reset.' })
    }
  }

  const setRestAlerts = async (enabled: boolean) => {
    if (enabled) {
      const granted = await ensureNotificationPermission()
      if (!granted) {
        notify(
          'Notifications are off',
          'Enable notifications for GZCLP in your system settings to get rest alerts.',
        )
        return
      }
    }
    dispatch({ type: 'updateSettings', patch: { restAlerts: enabled } })
  }

  return (
    <Screen>
      <Stack>
        <AppText variant="screenTitle" style={styles.title}>
          Settings
        </AppText>

        <Card>
          <AppText variant="cardTitle" style={styles.cardTitle}>
            Lifts
          </AppText>
          <AppText variant="small" tone="muted" style={styles.cardBody}>
            One working weight per lift. Every day uses the same weight for it. e1RM is an Epley
            estimate from the current weight and the rep target of the current stage.
          </AppText>

          <MainLiftGrid />

          <AppText variant="small" style={styles.subtitle}>
            T3 · accessories
          </AppText>
          <AppText variant="small" tone="muted" style={styles.cardBody}>
            3×15+. Hit 15 + 15 + 25 (every set at target, the AMRAP past 25) to add 5 lb; missing
            any set holds the weight. Pick which days run them below.
          </AppText>
          <T3LibraryList />
          <AddT3Form />
        </Card>

        <StrengthLevelsCard />

        <Card>
          <AppText variant="cardTitle" style={styles.cardTitle}>
            Days
          </AppText>
          <AppText variant="small" tone="muted" style={styles.cardBody}>
            T1 and T2 are fixed by GZCLP. Add or remove T3 accessories from your list for each day.
          </AppText>
          <View style={styles.dayList}>
            {days.map((day) => (
              <View style={styles.dayBlock} key={day.id}>
                <View style={styles.dayBlockHead}>
                  <AppText variant="small" style={styles.dayBlockLabel}>
                    {day.label}
                  </AppText>
                  <AppText variant="tiny" tone="dim">
                    {day.focus}
                  </AppText>
                </View>
                <View style={styles.daySlots}>
                  {day.slots
                    .filter((slot) => slot.tier !== 'T3')
                    .map((slot) => (
                      <View style={styles.daySlot} key={slot.tier}>
                        <TierDot tier={slot.tier} size="pill" />
                        <AppText variant="small" style={styles.daySlotText}>
                          {resolveLift(data.lifts, slot.liftId).name}
                        </AppText>
                      </View>
                    ))}
                </View>
                <DayT3Picker day={day} />
              </View>
            ))}
          </View>
        </Card>

        <Card>
          <AppText variant="cardTitle" style={styles.cardTitle}>
            Rest timer
          </AppText>
          <AppText variant="small" tone="muted" style={styles.cardBody}>
            Starts automatically when you log a set. You can skip any time; ending rest before the
            minimum asks you to confirm. The bar warns once you pass the maximum.
          </AppText>
          <RestTierPicker
            value={data.settings.restByTier}
            onChange={(tier, range) =>
              dispatch({
                type: 'updateSettings',
                patch: { restByTier: { ...data.settings.restByTier, [tier]: range } },
              })
            }
          />

          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <AppText variant="small" style={styles.settingTitle}>
                Haptics
              </AppText>
              <AppText variant="tiny" tone="muted">
                Vibrate when rest is ready and at max rest
              </AppText>
            </View>
            <Toggle
              value={data.settings.haptics}
              onChange={(value) =>
                dispatch({ type: 'updateSettings', patch: { haptics: value } })
              }
              accessibilityLabel="Haptics"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <AppText variant="small" style={styles.settingTitle}>
                Rest alerts
              </AppText>
              <AppText variant="tiny" tone="muted">
                Notify me if the phone is locked while rest finishes
              </AppText>
            </View>
            <Toggle
              value={data.settings.restAlerts}
              onChange={(value) => void setRestAlerts(value)}
              accessibilityLabel="Rest alerts"
            />
          </View>
        </Card>

        <Card>
          <AppText variant="cardTitle" style={styles.cardTitle}>
            Bar & plates
          </AppText>
          <AppText variant="small" tone="muted" style={styles.cardBody}>
            Used to show the plates to put on each side of the bar during a workout.
          </AppText>
          <PlateInventoryEditor
            value={data.settings.plates}
            onChange={(plates) => dispatch({ type: 'updateSettings', patch: { plates } })}
          />
        </Card>

        <Card>
          <AppText variant="cardTitle" style={styles.cardTitle}>
            Warmups
          </AppText>
          <AppText variant="small" tone="muted" style={styles.cardBody}>
            T1 and T2 show a checkable warmup ramp above the work sets, based on{' '}
            <AppText
              variant="small"
              tone="accent"
              style={styles.link}
              onPress={() => {
            void Linking.openURL('https://www.baystrength.com/calculating-warmup-sets/').catch(() => {})
          }}
            >
              Bay Strength's warmup guide
            </AppText>
            . The ramp is picked automatically: 45% / 65% / 85% of the working weight when that gives
            a full ramp, otherwise even jumps from the first warmup. Weights are rounded to the
            nearest 5 lb and use the bar weight from Bar & plates. Changes apply to new workouts. T3
            accessories have no warmup.
          </AppText>
        </Card>

        <Card>
          <AppText variant="cardTitle" style={styles.cardTitle}>
            Data
          </AppText>
          <AppText variant="small" tone="muted" style={styles.cardBody}>
            Everything lives on this device. Export a JSON backup before clearing app data or
            switching phones. You can also import a backup from a file or a URL.
          </AppText>
          <View style={styles.buttonRow}>
            <Button
              label="Export"
              variant="ghost"
              icon={<DownloadIcon size={18} color={colors.text} />}
              onPress={() => void exportData()}
              style={styles.dataButton}
            />
            <Button
              label="Import file"
              variant="ghost"
              icon={<UploadIcon size={18} color={colors.text} />}
              onPress={() => void importFile()}
              style={styles.dataButton}
            />
            <Button
              label="From URL"
              variant="ghost"
              icon={<LinkIcon size={18} color={colors.text} />}
              onPress={() => setUrlOpen((open) => !open)}
              style={styles.dataButton}
            />
            <Button
              label="Reset"
              variant="ghostDanger"
              icon={<TrashIcon size={18} color={colors.miss} />}
              onPress={() => void reset()}
              style={styles.dataButton}
            />
          </View>

          {urlOpen && (
            <View style={styles.urlImport}>
              <TextInput
                accessibilityLabel="Backup URL"
                value={url}
                onChangeText={setUrl}
                placeholder="https://example.com/gzclp-backup.json"
                placeholderTextColor={colors.dim}
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
                spellCheck={false}
                editable={!urlBusy}
                style={styles.urlInput}
                onSubmitEditing={() => void importFromUrl()}
              />
              <Button
                label={urlBusy ? 'Importing…' : 'Import'}
                variant="ghost"
                compact
                disabled={urlBusy || url.trim().length === 0}
                onPress={() => void importFromUrl()}
              />
            </View>
          )}

          {message && (
            <AppText
              variant="small"
              tone={message.tone === 'error' ? 'miss' : 'ok'}
              style={styles.message}
            >
              {message.text}
            </AppText>
          )}
        </Card>

        <Card subtle>
          <AppText variant="cardTitle" style={styles.cardTitle}>
            About
          </AppText>
          <AppText variant="small" tone="muted">
            GZCLP by Cody Lefever. Complete every rep and the app adds 5 lb to upper-body lifts or
            10 lb to lower-body lifts. Miss a set and you move to the next rep scheme at the same
            weight; fail the last scheme and it resets to 90%.
          </AppText>
        </Card>
      </Stack>
    </Screen>
  )
}

const styles = StyleSheet.create({
  title: {
    marginTop: spacing.sm,
    marginHorizontal: 2,
  },
  cardTitle: {
    marginBottom: 6,
  },
  cardBody: {
    marginBottom: spacing.md,
  },
  subtitle: {
    marginTop: spacing.lg,
    marginBottom: 6,
    fontWeight: '800',
  },
  liftPairList: {
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  liftPair: {
    gap: 6,
  },
  liftPairHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: 2,
  },
  weightName: {
    fontWeight: '700',
    fontSize: 13.5,
  },
  liftPairGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  liftPairCell: {
    flex: 1,
    minWidth: 0,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    gap: 6,
  },
  liftPairTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  flexText: {
    flexShrink: 1,
  },
  liftPairE1rm: {
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  weightList: {
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  addForm: {
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    gap: spacing.sm,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  checkLabel: {
    fontWeight: '700',
  },
  addInput: {
    flex: 1,
    minWidth: 120,
    height: 40,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    color: colors.text,
    fontSize: 14,
  },
  addButton: {
    minWidth: 64,
  },
  addNote: {
    marginTop: -2,
  },
  dayList: {
    gap: spacing.md,
  },
  dayBlock: {
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    gap: spacing.sm,
  },
  dayBlockHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  dayBlockLabel: {
    fontWeight: '800',
    fontSize: 14,
  },
  daySlots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  daySlot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 4,
    paddingRight: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surface3,
  },
  daySlotText: {
    fontWeight: '700',
    fontSize: 12.5,
  },
  dayT3: {
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    gap: spacing.sm,
  },
  dayT3List: {
    gap: 6,
  },
  dayT3Row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dayT3Name: {
    flex: 1,
    minWidth: 0,
    fontWeight: '700',
    fontSize: 13,
  },
  dayT3Note: {
    lineHeight: 15,
  },
  rowRemove: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.xs,
    backgroundColor: colors.surface3,
  },
  addT3Button: {
    height: 40,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.lineStrong,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addT3Text: {
    fontWeight: '700',
    color: colors.muted,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  settingText: {
    flex: 1,
    gap: 2,
  },
  settingTitle: {
    fontWeight: '800',
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  dataButton: {
    flexGrow: 1,
    minWidth: '44%',
  },
  urlImport: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  urlInput: {
    flex: 1,
    minWidth: 0,
    height: 40,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    backgroundColor: colors.bg,
    color: colors.text,
    fontSize: 13,
  },
  message: {
    marginTop: spacing.md,
    fontWeight: '700',
  },
  link: {
    textDecorationLine: 'underline',
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.65,
  },
})
