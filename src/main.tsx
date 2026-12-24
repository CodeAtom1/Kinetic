import '@fontsource-variable/inter'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { createIndexedDbStore, requestPersistentStorage } from './platform/web/indexedDbStore'
import { App } from './ui/App'
import { SettingsProvider } from './ui/SettingsProvider'
import './ui/theme/app.css'
import './ui/theme/backdrop.css'

registerSW({ immediate: true })
requestPersistentStorage()

const store = createIndexedDbStore()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider store={store}>
      <App />
    </SettingsProvider>
  </StrictMode>,
)
