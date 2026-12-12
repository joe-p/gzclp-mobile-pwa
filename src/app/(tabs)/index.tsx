import { SessionScreen } from '../../components/SessionScreen'
import { StartSessionCard } from '../../components/StartSessionCard'
import { useApp } from '../../store/context'

export default function WorkoutRoute() {
  const { data } = useApp()

  if (!data.activeSession) return <StartSessionCard />

  return <SessionScreen />
}
