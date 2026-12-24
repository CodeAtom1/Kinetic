import { useCallback, useEffect, useState } from 'react'
import { MEDIA_TYPES } from '../../core/backup/backup'
import type { MediaItem } from '../../core/storage/KineticStore'
import { newId } from '../../platform/web/device'
import { shrinkPhoto } from '../../platform/web/image'
import { useGym } from './GymProvider'

const MAX_VIDEO_MB = 25

function Slot({ exerciseId, kind, item, onChanged, onError }: {
  exerciseId: string
  kind: 'photo' | 'video'
  item?: MediaItem
  onChanged(): void
  onError(message: string): void
}) {
  const { store } = useGym()
  const [url, setUrl] = useState<string>()

  useEffect(() => {
    if (!item) return setUrl(undefined)
    const next = URL.createObjectURL(new Blob([item.data], { type: item.mime }))
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [item])

  const save = async (file: File) => {
    try {
      if (kind === 'video' && file.size > MAX_VIDEO_MB * 1024 * 1024) {
        return onError(`That clip is over ${MAX_VIDEO_MB} MB. Trim it to a few seconds and try again.`)
      }
      const blob = kind === 'photo' ? await shrinkPhoto(file) : file
      if (!(MEDIA_TYPES[kind] as readonly string[]).includes(blob.type)) return onError('That file type is not supported.')
      await store.saveMedia({ id: item?.id ?? newId(), exerciseId, kind, mime: blob.type, data: await blob.arrayBuffer() })
      onError('')
      onChanged()
    } catch {
      onError('Could not save that file.')
    }
  }

  return (
    <div className="media">
      {url && kind === 'photo' && <img src={url} alt="Your photo" />}
      {url && kind === 'video' && <video src={url} controls playsInline preload="metadata" />}
      <label className="media-pick">
        {item ? 'Replace' : kind === 'photo' ? 'Your photo' : 'Your video clip'}
        <input type="file" accept={`${kind === 'photo' ? 'image' : 'video'}/*`} hidden onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) void save(file)
        }} />
      </label>
      {item && (
        <button className="link" onClick={() => {
          if (window.confirm(`Remove your ${kind}?`)) store.deleteMedia(item.id).then(onChanged, () => onError('Could not remove it.'))
        }}>Remove</button>
      )}
    </div>
  )
}

export function OwnMedia({ exerciseId }: { exerciseId: string }) {
  const { store } = useGym()
  const [items, setItems] = useState<MediaItem[]>([])
  const [error, setError] = useState('')
  const load = useCallback(() => {
    store.listMedia(exerciseId).then(setItems, () => setError('Could not load your pictures.'))
  }, [store, exerciseId])
  useEffect(load, [load])

  return (
    <>
      <div className="media-grid">
        {(['photo', 'video'] as const).map((kind) => (
          <Slot key={kind} exerciseId={exerciseId} kind={kind} item={items.find((i) => i.kind === kind)} onChanged={load} onError={setError} />
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      <p className="muted center">Add your own photo or a short clip of your form</p>
    </>
  )
}
