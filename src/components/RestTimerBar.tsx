import { useEffect, useRef, useState } from 'react'
import { AppState, View, StyleSheet } from 'react-native'
import { restStatus } from '../domain/rest'
import type { RestPhase } from '../domain/rest'
import { formatDuration } from '../domain/units'
import { confirmAction } from '../platform/confirm'
import { hapticSuccess, hapticWarning } from '../platform/haptics'
import { radius, spacing, useStyles, useTheme } from '../theme'
import type { Colors } from '../theme'
import { AppText } from './ui/AppText'
import { Button } from './ui/Button'

interface RestTimerBarProps {
  startedAt: number
  min: number
  max: number
  haptics: boolean
  onDismiss: () => void
}

const PHASE_LABELS: Record<RestPhase, string> = {
  blocked: 'Resting',
  ready: 'Rest ready',
  max: 'Max rest',
}

export function RestTimerBar({ startedAt, min, max, haptics, onDismiss }: RestTimerBarProps) {
  const [now, setNow] = useState(() => Date.now())
  const lastPhaseRef = useRef<RestPhase | null>(null)
  const styles = useStyles(createStyles)
  const { colors } = useTheme()

  useEffect(() => {
    const tick = () => setNow(Date.now())
    const id = setInterval(tick, 250)
    // Backgrounded timers are throttled, so resync the moment the app returns.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') tick()
    })
    return () => {
      clearInterval(id)
      subscription.remove()
    }
  }, [])

  const elapsed = Math.max(0, (now - startedAt) / 1000)
  const status = restStatus(min, max, elapsed)
  const blocked = status.phase === 'blocked'
  const maxed = status.phase === 'max'
  const timeLabel = blocked ? formatDuration(status.toMin) : `+${formatDuration(status.overtime)}`

  useEffect(() => {
    const previous = lastPhaseRef.current
    lastPhaseRef.current = status.phase
    if (!haptics || previous === null || previous === status.phase) return
    if (status.phase === 'blocked') return
    if (status.phase === 'max') hapticWarning()
    else hapticSuccess()
  }, [status.phase, haptics])

  const skip = async () => {
    if (blocked) {
      const confirmed = await confirmAction({
        title: 'End rest early?',
        message: `The minimum is ${formatDuration(min)}. You have ${formatDuration(
          status.toMin,
        )} left.`,
        confirmLabel: 'End rest',
      })
      if (!confirmed) return
    }
    onDismiss()
  }

  return (
    <View style={styles.wrap}>
      <View
        accessibilityRole="timer"
        accessibilityLabel={`${PHASE_LABELS[status.phase]}, ${timeLabel}`}
        style={[
          styles.timer,
          status.phase === 'ready' && styles.ready,
          maxed && styles.maxed,
        ]}
      >
        <View
          style={[
            styles.progress,
            {
              width: `${status.progress * 100}%`,
              backgroundColor: maxed ? colors.miss : colors.accent,
            },
          ]}
        />
        <View style={styles.body}>
          <AppText
            variant="caption"
            style={[
              styles.label,
              status.phase === 'ready' && styles.accentText,
              maxed && styles.missText,
            ]}
          >
            {PHASE_LABELS[status.phase]}
          </AppText>
          <View style={styles.line}>
            <AppText
              variant="number"
              style={[
                styles.time,
                status.phase === 'ready' && styles.accentText,
                maxed && styles.missText,
              ]}
            >
              {timeLabel}
            </AppText>
            {!maxed && (
              <AppText variant="caption" tone="muted" style={styles.max}>
                max {formatDuration(status.toMax)}
              </AppText>
            )}
          </View>
        </View>
      </View>
      <Button
        label={blocked ? 'Skip' : 'Done'}
        variant="ghost"
        compact
        onPress={() => void skip()}
        accessibilityLabel={blocked ? 'Skip rest' : 'Finish rest'}
        style={styles.button}
      />
    </View>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  wrap: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.sm,
  },
  timer: {
    position: 'relative' as const,
    overflow: 'hidden' as const,
    minWidth: 128,
    minHeight: 44,
    paddingHorizontal: 12,
    justifyContent: 'center' as const,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
  },
  ready: {
    backgroundColor: colors.accentSoft,
  },
  maxed: {
    backgroundColor: colors.missSoft,
  },
  progress: {
    position: 'absolute' as const,
    left: 0,
    bottom: 0,
    height: 2,
  },
  progressReady: {
    backgroundColor: colors.accent,
  },
  progressMax: {
    backgroundColor: colors.miss,
  },
  body: {
    gap: 1,
  },
  label: {
    fontWeight: '500' as const,
  },
  line: {
    flexDirection: 'row' as const,
    alignItems: 'baseline' as const,
    gap: 6,
  },
  time: {
    fontSize: 16,
    lineHeight: 20,
  },
  max: {
    fontWeight: '500' as const,
  },
  accentText: {
    color: colors.accent,
  },
  missText: {
    color: colors.miss,
  },
  button: {
    minWidth: 66,
    minHeight: 44,
  },
})
