import { dayLabel } from '../../core/dates/dayLabel'
import { getTheme } from '../../core/themes/themes'
import { Card } from '../components/Card'
import { setCounts } from '../../core/gym/workout'
import { useGym } from '../gym/GymProvider'
import { useBody } from '../body/BodyProvider'
import { CaloriesCard, WeightCard } from '../body/TodayCards'
import { go } from '../routes'
import { useYoga } from '../yoga/YogaProvider'
import { useSettings } from '../SettingsProvider'
import { shadedPhoto } from '../theme/themeStyle'

function WorkoutCard() {
  const { active, workouts } = useGym()
  const today = new Date().toDateString()
  const done = workouts.filter((w) => new Date(w.startedAt).toDateString() === today)
  return (
    <Card title="Workout">
      {done.map((w) => (
        <p key={w.id}><b>{w.name}</b> <span className="muted">done · {w.exercises.length} exercises · {setCounts(w).done} sets</span></p>
      ))}
      {!done.length && !active && <p className="muted">Nothing logged today.</p>}
      <button className="secondary" onClick={() => go(active ? 'gym/workout' : 'gym')}>
        {active ? `Resume ${active.name}` : 'Go to Gym'}
      </button>
    </Card>
  )
}

function YogaCard() {
  const { active, log } = useYoga()
  const today = new Date().toDateString()
  const done = log.filter((p) => new Date(p.startedAt).toDateString() === today)
  return (
    <Card title="Yoga">
      {done.map((p) => (
        <p key={p.id}><b>{p.name}</b> <span className="muted">done · {p.items.filter((i) => i.done).length} poses</span></p>
      ))}
      {!done.length && !active && <p className="muted">Nothing logged today.</p>}
      <button className="secondary" onClick={() => go(active ? 'yoga/practice' : 'yoga')}>
        {active ? `Resume ${active.name}` : 'Go to Yoga'}
      </button>
    </Card>
  )
}

export function TodayScreen() {
  const { settings } = useSettings()
  const { backgroundUrl } = useBody()
  const theme = getTheme(settings.themeId)
  const showPhoto = settings.background === 'photo'
  const ownPhoto = settings.background === 'own' && backgroundUrl !== undefined
  // Backdrop themes already show the photo behind the screen, so the header is glass.
  const look = ownPhoto || (showPhoto && theme.hasBackdrop) ? 'glass' : showPhoto ? 'photo' : 'plain'

  return (
    <>
      <header className={`hero hero-${look}`} style={look === 'photo' ? shadedPhoto(theme.id) : undefined}>
        <div className="hero-date">{dayLabel(new Date())}</div>
        <h1>Today</h1>
      </header>
      <CaloriesCard />
      <WorkoutCard />
      <YogaCard />
      <WeightCard />
    </>
  )
}
