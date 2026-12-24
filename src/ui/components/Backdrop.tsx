import type { ThemeId } from '../../core/themes/themes'
import { PHOTO_POSITION, photoUrl } from '../theme/themeStyle'

/** Full-screen theme photo plus the moving layers styled in backdrop.css. */
export function Backdrop({ themeId }: { themeId: ThemeId }) {
  return (
    <div className={`backdrop fx-${themeId}`} aria-hidden="true">
      <i className="photo" style={{ backgroundImage: `url(${photoUrl(themeId)})`, backgroundPosition: PHOTO_POSITION[themeId] }} />
      <i className="layer1" />
      <i className="layer2" />
    </div>
  )
}
