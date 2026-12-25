import { useEffect } from 'react'
import { getTheme } from '../core/themes/themes'
import { useBody } from './body/BodyProvider'
import { WeightScreen } from './body/WeightScreen'
import { Backdrop } from './components/Backdrop'
import { TabBar } from './components/TabBar'
import { useFood } from './food/FoodProvider'
import { useGym } from './gym/GymProvider'
import { GymRouter } from './gym/GymRouter'
import { useRoute } from './routes'
import { FoodScreen } from './screens/FoodScreen'
import { MeScreen } from './screens/MeScreen'
import { TodayScreen } from './screens/TodayScreen'
import { YogaScreen } from './screens/YogaScreen'
import { useSettings } from './SettingsProvider'
import { tabOf } from './tabs'
import { cssVariables } from './theme/themeStyle'

const SCREENS = { today: TodayScreen, yoga: YogaScreen, food: FoodScreen, me: MeScreen }

export function App() {
  const { settings, storageError } = useSettings()
  const gym = useGym()
  const body = useBody()
  const food = useFood()
  const theme = getTheme(settings.themeId)
  const route = useRoute()
  const tab = tabOf(route[0])
  // Pages inside Gym and Me have their own back button, as in the mockups.
  const subPage = (tab === 'gym' || tab === 'me') && route.length > 1
  const Screen = tab === 'gym' ? null : tab === 'me' && route[1] === 'weight' ? WeightScreen : SCREENS[tab]
  const ownPhoto = settings.background === 'own' ? body.backgroundUrl : undefined

  // Colours the browser and status bar areas outside the app.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.colors.bg)
    document.documentElement.style.background = theme.colors.bg
    document.documentElement.style.colorScheme = theme.isDark ? 'dark' : 'light'
  }, [theme])

  return (
    <div className="app" data-mode={theme.isDark ? 'dark' : 'light'} style={cssVariables(theme)}>
      {theme.hasBackdrop && settings.background === 'photo' && <Backdrop themeId={theme.id} />}
      {ownPhoto && <Backdrop photo={ownPhoto} />}
      <main className={subPage ? 'screen screen-sub' : 'screen'}>
        {(storageError || gym.storageError || body.storageError || food.storageError) && (
          <p className="card" role="alert">
            Could not use this phone's storage. Changes may not be saved. Private Browsing can cause this.
          </p>
        )}
        {Screen ? <Screen /> : <GymRouter route={route.slice(1)} />}
      </main>
      {!subPage && <TabBar current={tab} />}
    </div>
  )
}
