import { PICTURES } from '../../core/yoga/pictures'
import { getPose } from '../../core/yoga/poses'
import { MAX_HOLD, MAX_ROUNDS, MIN_HOLD, clock, type SessionItem } from '../../core/yoga/session'
import { pictureUrl } from './PoseThumb'

/** Hold time, rounds, a note and the how-to steps for one pose. */
export function PoseControls({ item, onChange }: { item: SessionItem; onChange(change: Partial<SessionItem>): void }) {
  const pose = getPose(item.poseId)
  const picture = PICTURES[pose.id]
  const step = item.holdSec >= 120 ? 30 : 5
  const hold = (next: number) => onChange({ holdSec: Math.min(MAX_HOLD, Math.max(MIN_HOLD, next)) })
  return (
    <div className="pose-controls">
      {picture && (
        <figure className="pose-picture">
          <img src={pictureUrl(picture.file)} alt={`${pose.english}, ${pose.name}`} />
          <figcaption>
            <a href={picture.sourceUrl} target="_blank" rel="noreferrer">{picture.creator}</a>
            {' · '}
            {picture.licenseUrl ? <a href={picture.licenseUrl} target="_blank" rel="noreferrer">{picture.license}</a> : picture.license}
          </figcaption>
        </figure>
      )}
      <div className="row">
        <span className="muted pose-label">Hold</span>
        <div className="stepper">
          <button aria-label="Shorter hold" disabled={item.holdSec <= MIN_HOLD} onClick={() => hold(item.holdSec - step)}>−</button>
          <b>{item.holdSec < 60 ? `${item.holdSec}s` : clock(item.holdSec)}</b>
          <button aria-label="Longer hold" disabled={item.holdSec >= MAX_HOLD} onClick={() => hold(item.holdSec + step)}>+</button>
        </div>
      </div>
      <div className="row">
        <span className="muted pose-label">Rounds</span>
        <div className="stepper">
          <button aria-label="Fewer rounds" disabled={item.rounds <= 1} onClick={() => onChange({ rounds: item.rounds - 1 })}>−</button>
          <b>{item.rounds}</b>
          <button aria-label="More rounds" disabled={item.rounds >= MAX_ROUNDS} onClick={() => onChange({ rounds: item.rounds + 1 })}>+</button>
        </div>
      </div>
      <input className="text" aria-label="Note for this pose" placeholder="Add a note, like tight lower back" maxLength={500} value={item.note} onChange={(e) => onChange({ note: e.target.value })} />
      <details>
        <summary>How to do it</summary>
        <ol>{pose.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        <p className="muted">Written by AI, not checked by a yoga teacher. Stop if anything hurts.</p>
      </details>
    </div>
  )
}
