import { getTheme, THEMES, type Theme } from '../../core/themes/themes'
import type { BackgroundMode } from '../../core/settings/settings'
import { BodyCards } from '../body/BodyCards'
import { Card } from '../components/Card'
import { OwnBackground } from './OwnBackground'
import { useSettings } from '../SettingsProvider'
import { shadedPhoto } from '../theme/themeStyle'
import { DataCard } from './DataCard'

const BACKGROUNDS: readonly { id: BackgroundMode; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'photo', label: 'Theme photo' },
  { id: 'own', label: 'Your own' },
]

function ThemeTile({ theme, selected, onPick }: { theme: Theme; selected: boolean; onPick(): void }) {
  return (
    <button
      className="tile"
      aria-pressed={selected}
      onClick={onPick}
      style={{ background: theme.colors.card, color: theme.colors.ink, borderColor: selected ? undefined : theme.colors.line }}
    >
      <span className="tile-photo" style={shadedPhoto(theme.id)}>
        {theme.hasMotion && <span className="badge">MOVING</span>}
      </span>
      <span className="tile-name">{theme.name}</span>
    </button>
  )
}

export function MeScreen() {
  const { settings, update } = useSettings()
  const current = getTheme(settings.themeId)

  return (
    <>
      <h1>Me</h1>
      <BodyCards />
      <Card title="App theme" note={current.name}>
        <div className="tiles">
          {THEMES.map((theme) => (
            <ThemeTile key={theme.id} theme={theme} selected={theme.id === current.id} onPick={() => update({ themeId: theme.id })} />
          ))}
        </div>
      </Card>
      <Card title="Background picture">
        <div className="segmented">
          {BACKGROUNDS.map((option) => (
            <button key={option.id} aria-pressed={settings.background === option.id} onClick={() => update({ background: option.id })}>
              {option.label}
            </button>
          ))}
        </div>
        {settings.background === 'photo' && (
          <div className="preview" role="img" aria-label={`${current.name} theme photo`} style={shadedPhoto(current.id)}>
            Photo: {current.photoCredit}
          </div>
        )}
        {settings.background === 'own' && <OwnBackground />}
      </Card>
      <DataCard />
    </>
  )
}
