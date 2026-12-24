import type { RoutineExercise } from '../../core/gym/types'
import { startWorkout } from '../../core/gym/workout'
import { newId, unlockSound } from '../../platform/web/device'
import { go } from '../routes'
import { useGym } from './GymProvider'

export function useStartWorkout() {
  const { active, workouts, setActive } = useGym()
  return (routine?: { id?: string; name: string; restSec?: number; items: RoutineExercise[] }) => {
    if (active && !window.confirm(`"${active.name}" is still in progress. Discard it and start a new one?`)) return
    unlockSound()
    setActive(startWorkout(newId(), Date.now(), workouts, routine))
    go('gym/workout')
  }
}
