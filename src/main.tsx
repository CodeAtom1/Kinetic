import '@fontsource-variable/inter'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { createIndexedDbStore, requestPersistentStorage } from './platform/web/indexedDbStore'
import { App } from './ui/App'
import { BodyProvider } from './ui/body/BodyProvider'
import { FoodProvider } from './ui/food/FoodProvider'
import { YogaProvider } from './ui/yoga/YogaProvider'
import { GymProvider } from './ui/gym/GymProvider'
import { SettingsProvider } from './ui/SettingsProvider'
import './ui/theme/app.css'
import './ui/theme/gym.css'
import './ui/theme/backdrop.css'

registerSW({ immediate: true })
requestPersistentStorage()

const store = createIndexedDbStore()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider store={store}>
      <GymProvider store={store}>
        <BodyProvider store={store}>
          <FoodProvider store={store}>
            <YogaProvider store={store}>
              <App />
            </YogaProvider>
          </FoodProvider>
        </BodyProvider>
      </GymProvider>
    </SettingsProvider>
  </StrictMode>,
)
