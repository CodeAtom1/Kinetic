import { useState } from 'react'
import { addDays, onDay, weekOf } from '../../core/dashboard/summary'
import { dayKey } from '../../core/dates/dayKey'
import { keyLabel } from '../body/format'
import { Icon } from '../components/Icon'
import { useGym } from '../gym/GymProvider'
import { useYoga } from '../yoga/YogaProvider'
import { DayDetail } from './DayDetail'

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const short = (key: string) => keyLabel(key).split(', ')[1]

export function WeekCard() {
  const { workouts } = useGym()
  const { log } = useYoga()
  const [back, setBack] = useState(0)
  const [open, setOpen] = useState<string>()
  const today = dayKey(new Date())
  const days = weekOf(addDays(today, -7 * back))

  return (
    <>
      <section className="card">
        <div className="card-head center-items">
          <span className="muted grow">{back === 0 ? 'This week' : `${short(days[0])} to ${short(days[6])}`}</span>
          <button className="bare" aria-label="Previous week" onClick={() => setBack(back + 1)}><Icon path="M15 6l-6 6 6 6" size={16} /></button>
          <button className="bare" aria-label="Next week" disabled={back === 0} onClick={() => setBack(back - 1)}><Icon path="M9 6l6 6-6 6" size={16} /></button>
        </div>
        <div className="week">
          {days.map((day, i) => {
            const gym = onDay(workouts, day).length > 0
            const yoga = onDay(log, day).length > 0
            const did = [gym && 'gym', yoga && 'yoga'].filter(Boolean).join(' and ')
            return (
              <button key={day} className={day === today ? 'bare today' : 'bare'} disabled={day > today}
                aria-label={`${keyLabel(day)}${did ? `, ${did}` : ''}`} onClick={() => setOpen(day)}>
                {LETTERS[i]}
                <i className={gym ? 'gym' : yoga ? 'yoga' : undefined} />
              </button>
            )
          })}
        </div>
        <span className="muted">Dark = gym · light = yoga. Tap a day to see it.</span>
      </section>
    {/* Outside the card: its frosted glass would trap a full-screen page inside it. */}
    {open && <DayDetail date={open} onClose={() => setOpen(undefined)} />}
    </>
  )
}
