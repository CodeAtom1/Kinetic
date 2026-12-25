import { PICTURES } from '../../core/yoga/pictures'
import type { Pose } from '../../core/yoga/poses'
import { Icon } from '../components/Icon'

const STAND = 'M12 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4M12 7.5v7M8 10h8M12 14.5l-3 6M12 14.5l3 6'
const ICONS: Record<Pose['category'], string> = {
  Flow: STAND,
  Standing: STAND,
  Balance: 'M12 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4M12 7.5v7M8 5l4 4 4-4M12 14.5v6M12 14.5l3 2.5-3 1',
  Backbend: 'M4 20h12M16 20l-2-6-4-2M10 12l-2-4M7 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4',
  'Forward fold': 'M12 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4M12 7c-1 3 0 6 3 8M15 14.5v6M15 14.5h-5',
  Seated: 'M12 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4M12 7.5v8M8 12h8M5 20l7-4.500 7 4.500z',
  Twist: 'M12 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4M12 7.5v7M7 9l5 2 5-2M6 20h12l-6-5.500',
  Inversion: 'M4 20h16M12 20v-6M12 14l-2-11M12 14l3-11M8 17l4-2 4 2',
  Rest: 'M4 20h16M8 20c0-4 3-6 7-6M15 14l3-3M6 14a2 2 0 1 0 0 4a2 2 0 1 0 0-4',
  Pranayama: 'M12 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4M12 7.5v6M5 19c2-5 12-5 14 0M4 9h3M17 9h3',
}

export const pictureUrl = (file: string) => `${import.meta.env.BASE_URL}yoga/${file}`

export function PoseThumb({ pose, size = 44 }: { pose: Pose; size?: number }) {
  const picture = PICTURES[pose.id]
  if (picture) {
    return (
      <span className="pose-thumb photo" style={{ width: size, height: size }} aria-hidden="true">
        <img src={pictureUrl(picture.file)} alt="" loading="lazy" />
      </span>
    )
  }
  return (
    <span className="pose-thumb" style={{ width: size, height: size }} aria-hidden="true">
      <Icon path={ICONS[pose.category]} size={Math.round(size * 0.6)} />
    </span>
  )
}
