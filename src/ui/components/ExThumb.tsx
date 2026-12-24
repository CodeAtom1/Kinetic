import { getExercise, type Kit } from '../../core/exercises/catalog'
import { exercisePhotoUrl } from '../theme/themeStyle'
import { Icon } from './Icon'

export const KIT_ICONS: Record<Kit, string> = {
  Barbell: 'M2 12h20M5 7v10M8 8.5v7M16 8.5v7M19 7v10',
  'EZ bar': 'M2 12h4l2-2 2 4 2-4 2 4 2-4 2 2h4M5 8v8M19 8v8',
  Dumbbell: 'M7 8v8M4.5 9.5v5M17 8v8M19.5 9.5v5M7 12h10',
  Dumbbells: 'M7 8v8M4.5 9.5v5M17 8v8M19.5 9.5v5M7 12h10',
  Cable: 'M12 2.5a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM12 6.5v9M8.5 15.5h7v4h-7z',
  Machine: 'M5 3v18M5 7h9v6H5M14 10h5M19 5v10M9 21h9',
  'Body weight': 'M12 2.5a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM12 6.5v7M7 9.5h10M12 13.5l-3.5 7M12 13.5l3.5 7',
  Plate: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17zM12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
  Wheel: 'M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM2 12h4M18 12h4M12 10.5a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3z',
}

export function ExThumb({ id, size }: { id: string; size: number }) {
  const exercise = getExercise(id)
  return (
    <span className="thumb" style={{ width: size, height: size, borderRadius: Math.round(size * 0.24) }}>
      {exercise.photo ? (
        <img src={exercisePhotoUrl(id)} alt="" loading="lazy" style={{ objectPosition: exercise.photo.position }} />
      ) : (
        <Icon path={KIT_ICONS[exercise.kit]} size={Math.round(size * 0.56)} />
      )}
    </span>
  )
}
