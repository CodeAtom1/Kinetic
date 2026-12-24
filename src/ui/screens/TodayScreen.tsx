import { dayLabel } from '../../core/dates/dayLabel'
import { getTheme } from '../../core/themes/themes'
import { Card } from '../components/Card'
import { useSettings } from '../SettingsProvider'
import { shadedPhoto } from '../theme/themeStyle'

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
      <Card title="Workout"><p className="muted">Gym and yoga summaries will show here.</p></Card>
      <Card title="Weight"><p className="muted">Your weight trend will show here.</p></Card>
    </>
  )
}
