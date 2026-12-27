import { dayLabel } from '../../core/dates/dayLabel'
import { getTheme } from '../../core/themes/themes'
import { useBody } from '../body/BodyProvider'
import { WeightCard } from '../body/TodayCards'
import { useSettings } from '../SettingsProvider'
import { shadedPhoto } from '../theme/themeStyle'
import { ActivityTiles } from '../today/ActivityTiles'
import { CaloriesCard } from '../today/CaloriesCard'
import { WeekCard } from '../today/WeekCard'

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
      <ActivityTiles />
      <WeightCard />
      <WeekCard />
    </>
  )
}
