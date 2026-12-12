import { Redirect } from 'expo-router'
import { OnboardingScreen } from '../components/OnboardingScreen'
import { useApp } from '../store/context'

export default function OnboardingRoute() {
  const { data } = useApp()
  if (data.settings.setupComplete) return <Redirect href="/" />
  return <OnboardingScreen />
}
