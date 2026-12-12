import { StyleSheet, View } from 'react-native'
import { BarPanel } from '../../components/BarPanel'
import { SessionScreen } from '../../components/SessionScreen'
import { StartSessionCard } from '../../components/StartSessionCard'
import { useApp } from '../../store/context'
import { colors } from '../../theme'

export default function WorkoutRoute() {
  const { data } = useApp()

  if (!data.activeSession) return <StartSessionCard />

  return (
    <View style={styles.wrap}>
      <BarPanel />
      <SessionScreen />
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.bg,
  },
})
