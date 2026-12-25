import { useState } from 'react'
import { EXERCISES, searchExercises, type Muscle } from '../../core/exercises/catalog'
import { ExThumb } from '../components/ExThumb'
import { PageHeader } from '../components/PageHeader'
import { go } from '../routes'
import { ExerciseFilter } from './ExerciseFilter'
import { ExerciseSheet } from './ExerciseSheet'

/** Browse every exercise and open its how-to page. */
export function ExerciseBrowser() {
  const [muscle, setMuscle] = useState<Muscle | 'All'>('All')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<string>()
  const rows = searchExercises(EXERCISES, query, muscle).sort((a, b) => a.name.localeCompare(b.name))

  return (
    <>
      <PageHeader title="Exercises" subtitle="Tap one to learn how to do it" onBack={() => go('gym')} />
      <ExerciseFilter exercises={EXERCISES} query={query} onQuery={setQuery} muscle={muscle} onMuscle={setMuscle} />
      <h2 className="section">{muscle === 'All' ? 'All exercises' : muscle} · {rows.length}{query.trim() ? ' matching' : ''}</h2>
      {rows.length === 0 && <p className="card muted">No exercise matches that search.</p>}
      {rows.length > 0 && (
        <div className="card list">
          {rows.map((e) => (
            <button key={e.id} className="row" onClick={() => setOpen(e.id)}>
              <ExThumb id={e.id} size={52} />
              <span className="grow">
                <span className="row-title">{e.name}</span>
                <span className="muted">{muscle === 'All' ? `${e.muscle} · ` : ''}{e.kit} · {e.howTo.level}</span>
              </span>
              <span aria-hidden="true">›</span>
            </button>
          ))}
        </div>
      )}
      {open && <ExerciseSheet id={open} onClose={() => setOpen(undefined)} />}
    </>
  )
}
