import { Pressable, View, StyleSheet } from 'react-native'
import { e1rmForStage } from '../../domain/onerm'
import { resolveLift, slotsForTier, stageSpec } from '../../domain/program'
import type { LiftDefinition, LiftId, T3ByDay, Tier, TrackKey } from '../../domain/types'
import { formatWeight, minWeightForTier } from '../../domain/units'
import { radius, spacing, useStyles, useTheme } from '../../theme'
import type { Colors } from '../../theme'
import { ArrowDownIcon, ArrowUpIcon, XIcon } from '../icons'
import { AppText } from '../ui/AppText'
import { WeightInput } from '../ui/Steppers'
import { TierDot } from '../ui/TierDot'

interface WeightRowProps {
  lift: LiftDefinition
  tier: Tier
  weight: number
  stage: number
  showStage: boolean
  showE1rm?: boolean
  note?: string
  removeLabel?: string
  onRemove?: () => void
  moveLabels?: { up: string; down: string }
  onMove?: (direction: -1 | 1) => void
  canMoveUp?: boolean
  canMoveDown?: boolean
  onChange: (weight: number) => void
}

export function MoveButtons({
  labels,
  canMoveUp,
  canMoveDown,
  onMove,
}: {
  labels: { up: string; down: string }
  canMoveUp: boolean
  canMoveDown: boolean
  onMove: (direction: -1 | 1) => void
}) {
  const styles = useStyles(createStyles)
  const { colors } = useTheme()
  return (
    <View style={styles.moves}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={labels.up}
        accessibilityState={{ disabled: !canMoveUp }}
        disabled={!canMoveUp}
        onPress={() => onMove(-1)}
        style={({ pressed }) => [
          styles.iconButton,
          pressed && !canMoveUp && styles.pressed,
          !canMoveUp && styles.disabled,
        ]}
      >
        <ArrowUpIcon size={14} color={colors.text} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={labels.down}
        accessibilityState={{ disabled: !canMoveDown }}
        disabled={!canMoveDown}
        onPress={() => onMove(1)}
        style={({ pressed }) => [
          styles.iconButton,
          pressed && canMoveDown && styles.pressed,
          !canMoveDown && styles.disabled,
        ]}
      >
        <ArrowDownIcon size={14} color={colors.text} />
      </Pressable>
    </View>
  )
}

export function WeightRow({
  lift,
  tier,
  weight,
  stage,
  showStage,
  showE1rm = false,
  note,
  removeLabel,
  onRemove,
  moveLabels,
  onMove,
  canMoveUp = false,
  canMoveDown = false,
  onChange,
}: WeightRowProps) {
  const styles = useStyles(createStyles)
  const { colors } = useTheme()
  const spec = stageSpec(tier, stage)
  const e1rm = showE1rm ? e1rmForStage(weight, tier, stage) : null

  return (
    <View style={styles.row}>
      <View style={styles.meta}>
        <TierDot tier={tier} size="sm" />
        <View style={styles.metaText}>
          <AppText variant="small" style={styles.name}>
            {lift.name}
          </AppText>
          <AppText variant="tiny" tone="muted">
            {spec.sets}×{spec.reps}+
            {showStage && tier !== 'T3' ? ` · stage ${stage + 1}` : ''}
            {note ? ` · ${note}` : ''}
          </AppText>
          {e1rm !== null && (
            <AppText variant="tiny" tone="accent" style={styles.e1rm}>
              e1RM {formatWeight(e1rm)} lb
            </AppText>
          )}
        </View>
      </View>

      <WeightInput
        value={weight}
        label={`${lift.name} ${tier}`}
        min={minWeightForTier(tier)}
        onChange={onChange}
        style={styles.input}
      />

      {onMove && moveLabels && (
        <MoveButtons
          labels={moveLabels}
          canMoveUp={canMoveUp}
          canMoveDown={canMoveDown}
          onMove={onMove}
        />
      )}

      {onRemove && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={removeLabel ?? `Remove ${lift.name}`}
          onPress={onRemove}
          style={({ pressed }) => [styles.iconButton, styles.remove, pressed && styles.pressed]}
        >
          <XIcon size={14} color={colors.miss} />
        </Pressable>
      )}
    </View>
  )
}

interface TrackWeightListProps {
  tier: Tier
  lifts: Record<LiftId, LiftDefinition>
  t3ByDay: T3ByDay
  weightFor: (key: TrackKey) => number
  onChange: (key: TrackKey, weight: number) => void
  stageFor?: (key: TrackKey) => number
  showE1rm?: boolean
}

export function TrackWeightList({
  tier,
  lifts,
  t3ByDay,
  weightFor,
  onChange,
  stageFor,
  showE1rm = false,
}: TrackWeightListProps) {
  const styles = useStyles(createStyles)
  return (
    <View style={styles.list}>
      {slotsForTier(tier, t3ByDay).map(({ liftId, key }) => (
        <WeightRow
          key={key}
          lift={resolveLift(lifts, liftId)}
          tier={tier}
          weight={weightFor(key)}
          stage={stageFor ? stageFor(key) : 0}
          showStage={Boolean(stageFor)}
          showE1rm={showE1rm}
          onChange={(weight) => onChange(key, weight)}
        />
      ))}
    </View>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  list: {
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 160,
  },
  metaText: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  name: {
    fontWeight: '500',
    lineHeight: 18,
  },
  e1rm: {
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  input: {
    marginLeft: 'auto',
  },
  moves: {
    flexDirection: 'row',
    gap: 4,
  },
  iconButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
  },
  remove: {
    width: 30,
    height: 30,
  },
  pressed: {
    opacity: 0.65,
  },
  disabled: {
    opacity: 0.35,
  },
})
