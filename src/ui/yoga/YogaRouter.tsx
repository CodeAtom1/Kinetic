import { PracticeScreen } from './PracticeScreen'
import { SessionEditor } from './SessionEditor'
import { PracticeDetail, YogaHome } from './YogaHome'

export function YogaRouter({ route }: { route: string[] }) {
  const [page, id] = route
  if (page === 'practice') return <PracticeScreen />
  if (page === 'edit') return <SessionEditor key={id ?? 'new'} sessionId={id} />
  if (page === 'history' && id) return <PracticeDetail key={id} practiceId={id} />
  return <YogaHome />
}
