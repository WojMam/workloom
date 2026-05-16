import { useWorkspace } from '@/context/workspace-context'
import { AppShell } from '@/features/dashboard/AppShell'
import { WelcomeView } from '@/features/dashboard/WelcomeView'

export default function App() {
  const { root } = useWorkspace()
  return root ? <AppShell /> : <WelcomeView />
}
