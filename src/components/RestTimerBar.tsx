import { useEffect, useRef, useState } from 'react'
import { AppState, StyleSheet, View } from 'react-native'
import { restStatus } from '../domain/rest'
import type { RestPhase } from '../domain/rest'
import { formatDuration } from '../domain/units'
import { confirmAction } from '../platform/confirm'
import { hapticSuccess, hapticWarning } from '../platform/haptics'
import { colors, radius, spacing } from '../theme'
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
              backgroundColor:
                status.phase === 'ready'
                  ? colors.accent
                  : maxed
                    ? colors.miss
                    : 'rgba(201, 247, 92, 0.55)',
            },
          ]}
        />
        <View style={styles.body}>
          <AppText
            variant="caption"
            style={[
              styles.label,
              status.phase === 'ready' && { color: colors.accent },
              maxed && { color: colors.miss },
            ]}
          >
            {PHASE_LABELS[status.phase]}
          </AppText>
          <View style={styles.line}>
            <AppText
              style={[
                styles.time,
                status.phase === 'ready' && { color: colors.accent },
                maxed && { color: colors.miss },
              ]}
            >
              {timeLabel}
            </AppText>
            {!maxed && (
              <AppText
                variant="caption"
                style={[
                  styles.max,
                  status.phase === 'ready' && { color: colors.accent },
                ]}
              >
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

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  timer: {
    position: 'relative',
    overflow: 'hidden',
    minWidth: 118,
    minHeight: 38,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    backgroundColor: colors.surface3,
  },
  ready: {
    backgroundColor: 'rgba(201, 247, 92, 0.1)',
    borderColor: 'rgba(201, 247, 92, 0.35)',
  },
  maxed: {
    backgroundColor: 'rgba(255, 128, 128, 0.12)',
    borderColor: 'rgba(255, 128, 128, 0.35)',
  },
  progress: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: 2,
  },
  body: {
    gap: 1,
  },
  label: {
    fontSize: 8,
    lineHeight: 10,
    letterSpacing: 1,
    color: colors.muted,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
  },
  time: {
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  max: {
    fontSize: 9,
    lineHeight: 11,
    fontWeight: '700',
    color: colors.muted,
  },
  button: {
    minWidth: 64,
    minHeight: 38,
  },
})
