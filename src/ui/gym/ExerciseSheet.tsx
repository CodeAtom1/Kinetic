import { useState } from 'react'
import { getExercise, SUGGESTED_SETS } from '../../core/exercises/catalog'
import { formatSet, formatSets, relativeDay } from '../../core/gym/format'
import { bestSet, exerciseHistory } from '../../core/gym/workout'
import { PageHeader } from '../components/PageHeader'
import { Sheet } from '../components/Sheet'
import { drawingUrl, exercisePhotoUrl } from '../theme/themeStyle'
import { BenchAnimation } from './BenchAnimation'
import { useGym } from './GymProvider'
import { OwnMedia } from './OwnMedia'

export function ExerciseSheet({ id, onClose }: { id: string; onClose(): void }) {
  const { workouts } = useGym()
  const [tab, setTab] = useState<'Photos' | 'Animation'>('Photos')
  const exercise = getExercise(id)
  const { howTo, picture } = exercise
  const sessions = exerciseHistory(workouts, id)
  const best = bestSet(sessions)
  const animated = id === 'bench-press'

  return (
    <Sheet>
      <PageHeader title={exercise.name} onBack={onClose} />
      <div className="chips">
        {howTo.muscles.map((m, i) => <span key={m} className={i === 0 ? 'tag tag-on' : 'tag'}>{m}</span>)}
        <span className="tag">{exercise.kit} · {howTo.level}</span>
      </div>

      <section className="card">
        {animated && (
          <div className="segmented">
            {(['Photos', 'Animation'] as const).map((t) => (
              <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>
        )}
        {animated && tab === 'Animation' ? <BenchAnimation /> : (
          <>
            {picture.kind === 'photo' ? (
              <>
                <img className="how-photo" src={exercisePhotoUrl(id)} alt={exercise.name} style={{ objectPosition: picture.position }} />
                <p className="muted">Photo: {picture.credit} on Pexels</p>
              </>
            ) : (
              <>
                <div className="drawings">
                  {([1, 2] as const).map((pose) => (
                    <img key={pose} src={drawingUrl(id, pose)} alt={`${exercise.name}, position ${pose}`} />
                  ))}
                </div>
                {picture.note && <p className="muted">{picture.note}</p>}
                <p className="muted">
                  Drawings: <a href="https://github.com/everkinetic/data" target="_blank" rel="noreferrer">Everkinetic</a>,{' '}
                  <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>, resized
                </p>
              </>
            )}
            <OwnMedia exerciseId={id} />
          </>
        )}
      </section>

      <section className="card stats">
        <div><b>{SUGGESTED_SETS}</b><span>sets</span></div>
        <div><b>{exercise.suggested}</b><span>{exercise.unit === 'seconds' ? 'seconds' : 'reps'}, suggested</span></div>
        <div><b>{howTo.restSec} s</b><span>rest</span></div>
      </section>

      <section className="card">
        <h2>How to do it</h2>
        <ol className="steps">{howTo.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      </section>
      <section className="card">
        <h2>Common mistakes</h2>
        <ul>{howTo.mistakes.map((m) => <li key={m}>{m}</li>)}</ul>
        <p className="muted">{howTo.tip}</p>
        {howTo.drafted && <p className="muted">Written by AI and not checked by a trainer.</p>}
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Your history</h2>
          {best && <span className="accent">Best {formatSet(exercise, best)}</span>}
        </div>
        {sessions.length === 0 && <p className="muted">Nothing logged yet.</p>}
        {sessions.slice(0, 5).map((s) => (
          <div key={s.workoutId} className="history-line">
            <span>{relativeDay(s.at, Date.now())}</span>
            <b>{formatSets(exercise, s.sets)}</b>
          </div>
        ))}
      </section>
      <button className="primary big" onClick={onClose}>Back</button>
    </Sheet>
  )
}
