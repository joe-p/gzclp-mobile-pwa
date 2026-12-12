import { View, StyleSheet } from 'react-native'
import { programDays } from '../domain/program'
import {
  finishesWarmupRamp,
  isSessionComplete,
  isSetLogged,
  nextOpenSet,
  sessionProgress,
} from '../domain/session'
import { confirmAction } from '../platform/confirm'
import { hapticSuccess, hapticTap } from '../platform/haptics'
import { useApp } from '../store/context'
import { useRest } from '../store/RestProvider'
import { spacing, useStyles } from '../theme'
import type { Colors } from '../theme'
import { BarPanel } from './BarPanel'
import { ExerciseCard } from './ExerciseCard'
import { AppText } from './ui/AppText'
import { Button } from './ui/Button'
import { LargeTitle } from './ui/LargeTitle'
import { Screen, Stack } from './ui/Screen'

export function SessionScreen() {
  const { data, dispatch } = useApp()
  const { resting, startRest } = useRest()
  const styles = useStyles(createStyles)
  const session = data.activeSession
  if (!session) return null

  // Rest only gates the one set that comes up next, so logging can resume the
  // moment the minimum rest time has passed.
  const next = resting ? nextOpenSet(session) : null
  const days = programDays(data.t3ByDay)
  const day = days.find((item) => item.id === session.dayId) ?? days[0]

  const { logged, total } = sessionProgress(session)
  const complete = isSessionComplete(session)
  const remaining = total - logged

  const finish = async () => {
    if (!complete) {
      const plural = remaining === 1 ? 'set' : 'sets'
      const confirmed = await confirmAction({
        title: 'Finish anyway?',
        message: `${remaining} ${plural} not logged. Unfinished lifts keep their current weight.`,
        confirmLabel: 'Finish',
      })
      if (!confirmed) return
    }
    hapticSuccess()
    dispatch({ type: 'finishSession' })
  }

  const discard = async () => {
    const confirmed = await confirmAction({
      title: 'Discard this workout?',
      message: 'Everything logged in this session will be lost.',
      confirmLabel: 'Discard',
      destructive: true,
    })
    if (confirmed) dispatch({ type: 'discardSession' })
  }

  return (
    <View style={styles.wrap}>
      <LargeTitle
        eyebrow="In progress"
        title={`${day.label} · ${day.focus}`}
        subtitle={`${logged} of ${total} sets logged`}
      />
      <BarPanel />

      <Screen contentContainerStyle={styles.content}>
        <Stack>
          <AppText variant="tiny" tone="muted" style={styles.note}>
            Last set of every lift is AMRAP, and it makes up reps missed earlier. Leave 1–2 in the
            tank.
          </AppText>

          {session.exercises.map((exercise, index) => (
            <ExerciseCard
              key={`${exercise.liftId}:${exercise.tier}`}
              exercise={exercise}
              lockedSetIndex={next?.exerciseIndex === index ? next.setIndex : null}
              onLogSet={(setIndex, reps) => {
                dispatch({ type: 'recordSet', exerciseIndex: index, setIndex, reps })
                if (reps !== null) {
                  hapticTap()
                  startRest(exercise.tier)
                }
              }}
              onToggleWarmup={(warmupIndex, completed) => {
                dispatch({
                  type: 'recordWarmup',
                  exerciseIndex: index,
                  warmupIndex,
                  completed,
                })
                if (
                  completed &&
                  exercise.sets.some((set) => !isSetLogged(set)) &&
                  finishesWarmupRamp(exercise.warmups, warmupIndex)
                ) {
                  hapticSuccess()
                  startRest(exercise.tier)
                }
              }}
            />
          ))}

          <View style={styles.actions}>
            <Button
              label={complete ? 'Finish workout' : 'Finish early'}
              variant={complete ? 'primary' : 'ghost'}
              block
              disabled={logged === 0}
              onPress={() => void finish()}
            />
            <Button
              label="Discard workout"
              variant="textDanger"
              block
              onPress={() => void discard()}
            />
          </View>
        </Stack>
      </Screen>
    </View>
  )
}

const createStyles = (colors: Colors) => StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingTop: spacing.xs,
  },
  note: {
    paddingHorizontal: spacing.xs,
    lineHeight: 17,
  },
  actions: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
})
