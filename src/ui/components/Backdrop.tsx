import type { ThemeId } from '../../core/themes/themes'
import { PHOTO_POSITION, photoUrl } from '../theme/themeStyle'

/** Full-screen photo. A theme photo also gets the moving layers styled in backdrop.css. */
export function Backdrop({ themeId, photo }: { themeId?: ThemeId; photo?: string }) {
  const image = photo ?? photoUrl(themeId!)
  return (
    <div className={themeId ? `backdrop fx-${themeId}` : 'backdrop'} aria-hidden="true">
      <i className="photo" style={{ backgroundImage: `url(${image})`, backgroundPosition: themeId ? PHOTO_POSITION[themeId] : 'center' }} />
      <i className="layer1" />
      <i className="layer2" />
    </div>
  )
}
