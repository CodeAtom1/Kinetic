import { useEffect, useState } from 'react'
import { getTheme } from '../core/themes/themes'
import { Backdrop } from './components/Backdrop'
import { TabBar } from './components/TabBar'
import { FoodScreen } from './screens/FoodScreen'
import { GymScreen } from './screens/GymScreen'
import { MeScreen } from './screens/MeScreen'
import { TodayScreen } from './screens/TodayScreen'
import { YogaScreen } from './screens/YogaScreen'
import { useSettings } from './SettingsProvider'
import { tabFromHash, type TabId } from './tabs'
import { cssVariables } from './theme/themeStyle'

const SCREENS: Record<TabId, () => React.JSX.Element> = {
  today: TodayScreen,
  gym: GymScreen,
  yoga: YogaScreen,
  food: FoodScreen,
  me: MeScreen,
}

function useTab(): TabId {
  const [tab, setTab] = useState(() => tabFromHash(window.location.hash))
  useEffect(() => {
    const onChange = () => {
      setTab(tabFromHash(window.location.hash))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return tab
}

export function App() {
  const { settings, storageError } = useSettings()
  const theme = getTheme(settings.themeId)
  const tab = useTab()
  const Screen = SCREENS[tab]

  // Colours the browser and status bar areas outside the app.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.colors.bg)
    document.documentElement.style.background = theme.colors.bg
    document.documentElement.style.colorScheme = theme.isDark ? 'dark' : 'light'
  }, [theme])

  return (
    <div className="app" data-mode={theme.isDark ? 'dark' : 'light'} style={cssVariables(theme)}>
      {theme.hasBackdrop && settings.background === 'photo' && <Backdrop themeId={theme.id} />}
      <main className="screen">
        {storageError && (
          <p className="card" role="alert">
            Could not use this phone's storage. Changes may not be saved. Private Browsing can cause this.
          </p>
        )}
        <Screen />
      </main>
      <TabBar current={tab} />
    </div>
  )
}
