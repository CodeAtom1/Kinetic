import { ExerciseBrowser } from './ExerciseBrowser'
import { GymHome } from './GymHome'
import { HistoryDetail, HistoryList } from './History'
import { RoutineEditor } from './RoutineEditor'
import { WorkoutScreen } from './WorkoutScreen'

export function GymRouter({ route }: { route: string[] }) {
  const [page, id] = route
  if (page === 'exercises') return <ExerciseBrowser />
  if (page === 'workout') return <WorkoutScreen />
  if (page === 'routine') return <RoutineEditor key={id ?? 'new'} routineId={id} />
  if (page === 'history') return id ? <HistoryDetail key={id} workoutId={id} /> : <HistoryList />
  return <GymHome />
}
