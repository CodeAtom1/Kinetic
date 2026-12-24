import { dayLabel } from '../../core/dates/dayLabel'
import { getTheme } from '../../core/themes/themes'
import { Card } from '../components/Card'
import { setCounts } from '../../core/gym/workout'
import { useGym } from '../gym/GymProvider'
import { go } from '../routes'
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

export function TodayScreen() {
  const { settings } = useSettings()
  const theme = getTheme(settings.themeId)
  const showPhoto = settings.background === 'photo'
  // Backdrop themes already show the photo behind the screen, so the header is glass.
  const look = showPhoto && theme.hasBackdrop ? 'glass' : showPhoto ? 'photo' : 'plain'

  return (
    <>
      <header className={`hero hero-${look}`} style={look === 'photo' ? shadedPhoto(theme.id) : undefined}>
        <div className="hero-date">{dayLabel(new Date())}</div>
        <h1>Today</h1>
      </header>
      <Card title="Calories"><p className="muted">Food logging arrives in a later milestone.</p></Card>
      <WorkoutCard />
      <Card title="Weight"><p className="muted">Your weight trend will show here.</p></Card>
    </>
  )
}
