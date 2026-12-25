import { getExercise } from '../../core/exercises/catalog'
import { drawingUrl, exercisePhotoUrl } from '../theme/themeStyle'

export function ExThumb({ id, size }: { id: string; size: number }) {
  const { picture } = getExercise(id)
  return (
    <span className="thumb" style={{ width: size, height: size, borderRadius: Math.round(size * 0.24) }}>
      {picture.kind === 'photo' ? (
        <img src={exercisePhotoUrl(id)} alt="" loading="lazy" style={{ objectPosition: picture.position }} />
      ) : (
        <img className="drawing" src={drawingUrl(id, 2)} alt="" loading="lazy" />
      )}
    </span>
  )
}
