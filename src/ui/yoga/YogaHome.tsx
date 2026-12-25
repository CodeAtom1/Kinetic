import { getPose } from '../../core/yoga/poses'
import { totalSeconds, type Practice, type YogaSession } from '../../core/yoga/session'
import { newId } from '../../platform/web/device'
import { PageHeader } from '../components/PageHeader'
import { go } from '../routes'
import { useYoga } from './YogaProvider'

const day = (time: number) => new Date(time).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
const minutes = (p: Practice) => Math.max(1, Math.round(((p.finishedAt ?? p.startedAt) - p.startedAt) / 60_000))

export function YogaHome() {
  const { sessions, log, active, start, saveSession, deleteSession } = useYoga()

  const begin = (session: YogaSession) => {
    if (active && !window.confirm(`"${active.name}" is still in progress. Discard it and start "${session.name}"?`)) return
    start(session)
    go('yoga/practice')
  }

  return (
    <>
      <h1>Yoga</h1>
      {active && <button className="primary big" onClick={() => go('yoga/practice')}>Resume {active.name}</button>}
      {sessions.map((s) => (
        <section key={s.id} className="card routine">
          <div className="card-head center-items">
            <div className="grow">
              <span className="row-title">{s.name}</span>
              <span className="muted">{s.items.length} poses · about {Math.ceil(totalSeconds(s.items) / 60)} min</span>
            </div>
            <button className="primary" disabled={!s.items.length} onClick={() => begin(s)}>Start</button>
          </div>
          <p className="muted">{s.items.map((i) => getPose(i.poseId).name).join(', ')}</p>
          <div className="row">
            <button className="link" onClick={() => go(`yoga/edit/${s.id}`)}>Edit</button>
            <button className="link" onClick={() => saveSession({ ...s, id: newId(), name: `${s.name} copy`, createdAt: Date.now() })}>Clone</button>
            <span className="grow" />
            <button className="link danger" onClick={() => {
              if (window.confirm(`Delete "${s.name}"? Past sessions are kept.`)) deleteSession(s.id)
            }}>Delete</button>
          </div>
        </section>
      ))}
      <button className="dashed" onClick={() => go('yoga/edit')}>+ New session</button>

      {log.length > 0 && (
        <>
          <h2 className="section">Past sessions</h2>
          <div className="card list">
            {log.map((p) => (
              <button key={p.id} className="row" onClick={() => go(`yoga/history/${p.id}`)}>
                <span className="grow">
                  <span className="row-title">{p.name}</span>
                  <span className="muted">{day(p.startedAt)} · {p.items.filter((i) => i.done).length} poses · {minutes(p)} min</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}

export function PracticeDetail({ practiceId }: { practiceId: string }) {
  const { log, deletePractice } = useYoga()
  const practice = log.find((p) => p.id === practiceId)
  return (
    <>
      <PageHeader title={practice?.name ?? 'Session'} subtitle={practice && `${day(practice.startedAt)} · ${minutes(practice)} min`} onBack={() => go('yoga')} />
      {practice && (
        <>
          <div className="card list">
            {practice.items.map((item, i) => (
              <div key={i} className="row">
                <span className="grow">
                  <span className="row-title">{getPose(item.poseId).name}</span>
                  <span className="muted">{item.note || getPose(item.poseId).english}</span>
                </span>
                <span className={item.done ? 'accent' : 'muted'}>{item.done ? '✓ done' : 'skipped'}</span>
              </div>
            ))}
          </div>
          <button className="link danger" onClick={() => {
            if (!window.confirm('Delete this past session?')) return
            deletePractice(practice.id)
            go('yoga')
          }}>Delete from history</button>
        </>
      )}
    </>
  )
}
