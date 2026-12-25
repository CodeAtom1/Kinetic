import { useEffect, useState } from 'react'
import { CATEGORIES, getPose, type Category } from '../../core/yoga/poses'
import { clock, holdLabel, newItem, stepsOf, type PracticeItem } from '../../core/yoga/session'
import { PageHeader } from '../components/PageHeader'
import { go } from '../routes'
import { PoseControls } from './PoseControls'
import { PosePicker } from './PosePicker'
import { PoseThumb } from './PoseThumb'
import { useGuidedTimer } from './useGuidedTimer'
import { useYoga } from './YogaProvider'

export function PracticeScreen() {
  const { active, update, finish, discard } = useYoga()
  const [open, setOpen] = useState<number>()
  const [adding, setAdding] = useState<{ start?: Category }>()
  const [now, setNow] = useState(Date.now)

  const change = (index: number, part: Partial<PracticeItem>) =>
    update((p) => ({ ...p, items: p.items.map((item, i) => (i === index ? { ...item, ...part } : item)) }))
  const { timer, left, start, pause, resume, skip, stop } = useGuidedTimer(active, (i) => change(i, { done: true }))

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  if (!active) {
    return (
      <>
        <PageHeader title="Yoga" onBack={() => go('yoga')} />
        <p className="card muted">No session in progress.</p>
      </>
    )
  }

  const done = active.items.filter((i) => i.done).length
  const shown = open ?? timer?.item ?? active.items.findIndex((i) => !i.done)
  const current = timer && active.items[timer.item]
  const step = current && stepsOf(current)[timer.step]

  const end = () => {
    if (done === 0) {
      if (!window.confirm('No pose is ticked. Discard this session?')) return
      discard()
    } else finish()
    go('yoga')
  }

  return (
    <>
      <PageHeader title={active.name} subtitle={`${clock((now - active.startedAt) / 1000)} · ${done} of ${active.items.length} poses`} onBack={() => go('yoga')}>
        <button className="primary" onClick={end}>Finish</button>
      </PageHeader>
      <div className="progress"><i style={{ width: `${active.items.length ? (done / active.items.length) * 100 : 0}%` }} /></div>

      {current && step ? (
        <section className="card guided" aria-live="polite">
          <span className="muted">{timer.phase === 'ready' ? 'Get ready' : 'Hold'}{step.side ? ` · ${step.side} side` : ''}{current.rounds > 1 ? ` · round ${step.round} of ${current.rounds}` : ''}</span>
          <b className="guided-name">{getPose(current.poseId).name}</b>
          <PoseThumb pose={getPose(current.poseId)} size={132} />
          <span className={timer.phase === 'ready' ? 'guided-time muted' : 'guided-time'}>{clock(left)}</span>
          <div className="guided-buttons">
            {timer.pausedMs === undefined
              ? <button className="primary big" onClick={pause}>Pause</button>
              : <button className="primary big" onClick={resume}>Resume</button>}
            <button className="secondary" onClick={skip}>Skip</button>
            <button className="secondary" onClick={stop}>Stop</button>
          </div>
        </section>
      ) : (
        active.items.some((i) => !i.done) && <button className="primary big" onClick={() => { setOpen(undefined); start() }}>Start guided timer</button>
      )}

      {active.items.length > 0 && (
        <div className="card list">
          {active.items.map((item, i) => {
            const pose = getPose(item.poseId)
            return (
              <div key={i} className="pose-row">
                <div className="row">
                  <button className="bare row grow left" aria-expanded={shown === i} onClick={() => setOpen(shown === i ? -1 : i)}>
                    <PoseThumb pose={pose} />
                    <span className="grow">
                      <span className="row-title">{pose.name}</span>
                      <span className="muted">{pose.english}</span>
                    </span>
                    <b className="pose-hold">{holdLabel(item)}</b>
                  </button>
                  <button className="tick" aria-pressed={item.done} aria-label={`${pose.name} done`} onClick={() => change(i, { done: !item.done })}>{item.done ? '✓' : ''}</button>
                </div>
                {shown === i && <PoseControls item={item} onChange={(part) => change(i, part)} />}
              </div>
            )
          })}
        </div>
      )}

      <section className="card">
        <b>Add a pose</b>
        <div className="chips wrap">
          {CATEGORIES.map((c) => <button key={c} className="chip" onClick={() => setAdding({ start: c })}>{c}</button>)}
        </div>
      </section>
      <button className="link danger" onClick={() => {
        if (!window.confirm('Discard this session without saving it?')) return
        discard()
        go('yoga')
      }}>Discard session</button>

      {adding && (
        <PosePicker start={adding.start} onClose={() => setAdding(undefined)} onPick={(poseId) => {
          update((p) => ({ ...p, items: [...p.items, { ...newItem(poseId), done: false }] }))
          setAdding(undefined)
        }} />
      )}
    </>
  )
}
