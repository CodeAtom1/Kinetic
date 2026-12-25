import { MUSCLES, type Exercise, type Muscle } from '../../core/exercises/catalog'

export function ExerciseFilter({ exercises, query, onQuery, muscle, onMuscle }: {
  exercises: readonly Exercise[]
  query: string
  onQuery(query: string): void
  muscle: Muscle | 'All'
  onMuscle(muscle: Muscle | 'All'): void
}) {
  return (
    <>
      <input className="search" type="search" aria-label="Search exercises" placeholder="Search by name, muscle or equipment" value={query} onChange={(e) => onQuery(e.target.value)} />
      <div className="chips scroll-x">
        {(['All', ...MUSCLES] as const).map((m) => (
          <button key={m} className="chip" aria-pressed={m === muscle} onClick={() => onMuscle(m)}>
            {m} {m === 'All' ? exercises.length : exercises.filter((e) => e.muscle === m).length}
          </button>
        ))}
      </div>
    </>
  )
}
