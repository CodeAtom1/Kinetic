import { useState } from 'react'
import { getPose } from '../../core/yoga/poses'
import { holdLabel, newItem, totalSeconds, type SessionItem, type YogaSession } from '../../core/yoga/session'
import { newId } from '../../platform/web/device'
import { PageHeader } from '../components/PageHeader'
import { go } from '../routes'
import { PoseControls } from './PoseControls'
import { PosePicker } from './PosePicker'
import { PoseThumb } from './PoseThumb'
import { useYoga } from './YogaProvider'

export function SessionEditor({ sessionId }: { sessionId?: string }) {
  const { sessions, saveSession } = useYoga()
  const [saved] = useState(() => sessions.find((s) => s.id === sessionId))
  const [name, setName] = useState(saved?.name ?? '')
  // Keys keep a row's open state with its pose when rows move.
  const [items, setItems] = useState(() => (saved?.items ?? []).map((item) => ({ ...item, key: newId() })))
  const [open, setOpen] = useState<string>()
  const [adding, setAdding] = useState(false)

  const change = (key: string, part: Partial<SessionItem>) => setItems(items.map((i) => (i.key === key ? { ...i, ...part } : i)))
  const move = (index: number, by: number) => {
    const next = [...items]
    const [item] = next.splice(index, 1)
    next.splice(index + by, 0, item)
    setItems(next)
  }
  const save = () => {
    const session: YogaSession = {
      id: saved?.id ?? newId(),
      name: name.trim(),
      createdAt: saved?.createdAt ?? Date.now(),
      items: items.map(({ key: _, ...item }) => item),
    }
    saveSession(session)
    go('yoga')
  }

  return (
    <>
      <PageHeader title={saved ? 'Edit session' : 'New session'} subtitle={`${items.length} poses · about ${Math.ceil(totalSeconds(items) / 60)} min`} onBack={() => go('yoga')}>
        <button className="primary" disabled={!name.trim() || !items.length} onClick={save}>Save</button>
      </PageHeader>
      <label className="card field">
        Name
        <input className="text" value={name} maxLength={60} placeholder="e.g. Evening stretch" onChange={(e) => setName(e.target.value)} />
      </label>
      {items.length > 0 && (
        <div className="card list">
          {items.map((item, i) => {
            const pose = getPose(item.poseId)
            return (
              <div key={item.key} className="pose-row">
                <div className="row">
                  <button className="bare row grow left" aria-expanded={open === item.key} onClick={() => setOpen(open === item.key ? undefined : item.key)}>
                    <PoseThumb pose={pose} />
                    <span className="grow">
                      <span className="row-title">{pose.name}</span>
                      <span className="muted">{holdLabel(item)}</span>
                    </span>
                  </button>
                  <button className="bare" aria-label={`Move ${pose.name} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                  <button className="bare" aria-label={`Move ${pose.name} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</button>
                  <button className="bare muted" aria-label={`Remove ${pose.name}`} onClick={() => setItems(items.filter((x) => x.key !== item.key))}>✕</button>
                </div>
                {open === item.key && <PoseControls item={item} onChange={(part) => change(item.key, part)} />}
              </div>
            )
          })}
        </div>
      )}
      <button className="dashed" onClick={() => setAdding(true)}>+ Add a pose</button>
      {adding && (
        <PosePicker onClose={() => setAdding(false)} onPick={(poseId) => {
          setItems([...items, { ...newItem(poseId), key: newId() }])
          setAdding(false)
        }} />
      )}
    </>
  )
}
