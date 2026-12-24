import { useEffect } from 'react'
import { getTheme } from '../core/themes/themes'
import { Backdrop } from './components/Backdrop'
import { TabBar } from './components/TabBar'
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
  const theme = getTheme(settings.themeId)
  const route = useRoute()
  const tab = tabOf(route[0])
  // Pages inside Gym have their own back button, as in the mockups.
  const subPage = tab === 'gym' && route.length > 1
  const Screen = tab === 'gym' ? null : SCREENS[tab]

  // Colours the browser and status bar areas outside the app.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.colors.bg)
    document.documentElement.style.background = theme.colors.bg
    document.documentElement.style.colorScheme = theme.isDark ? 'dark' : 'light'
  }, [theme])

  return (
    <div className="app" data-mode={theme.isDark ? 'dark' : 'light'} style={cssVariables(theme)}>
      {theme.hasBackdrop && settings.background === 'photo' && <Backdrop themeId={theme.id} />}
      <main className={subPage ? 'screen screen-sub' : 'screen'}>
        {(storageError || gym.storageError) && (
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
