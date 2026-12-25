import { useState } from 'react'
import { CATEGORIES, POSES, type Category } from '../../core/yoga/poses'
import { PageHeader } from '../components/PageHeader'
import { Sheet } from '../components/Sheet'
import { PoseThumb } from './PoseThumb'

export function PosePicker({ start, onPick, onClose }: { start?: Category; onPick(poseId: string): void; onClose(): void }) {
  const [category, setCategory] = useState<Category | undefined>(start)
  return (
    <Sheet>
      <PageHeader title="Add a pose" onBack={onClose} />
      <div className="chips">
        <button className="chip" aria-pressed={!category} onClick={() => setCategory(undefined)}>All</button>
        {CATEGORIES.map((c) => <button key={c} className="chip" aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>)}
      </div>
      <div className="card list">
        {POSES.filter((p) => !category || p.category === category).map((p) => (
          <button key={p.id} className="row" onClick={() => onPick(p.id)}>
            <PoseThumb pose={p} />
            <span className="grow">
              <span className="row-title">{p.name}</span>
              <span className="muted">{p.english} · {p.category.toLowerCase()}</span>
            </span>
          </button>
        ))}
      </div>
    </Sheet>
  )
}
