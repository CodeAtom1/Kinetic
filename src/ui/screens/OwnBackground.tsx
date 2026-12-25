import { useState } from 'react'
import { shrinkPhoto } from '../../platform/web/image'
import { useBody } from '../body/BodyProvider'

export function OwnBackground() {
  const { background, backgroundUrl, setBackground } = useBody()
  const [error, setError] = useState('')

  const pick = async (file: File) => {
    try {
      const photo = await shrinkPhoto(file)
      setBackground({ mime: photo.type, data: await photo.arrayBuffer() })
      setError('')
    } catch {
      setError('Could not read that picture.')
    }
  }

  return (
    <>
      {backgroundUrl && <div className="preview" role="img" aria-label="Your background picture" style={{ backgroundImage: `url(${backgroundUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />}
      <label className="media-pick">
        {background ? 'Choose a different picture' : 'Choose a picture'}
        <input type="file" accept="image/*" hidden onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) void pick(file)
        }} />
      </label>
      {background && <button className="link" onClick={() => setBackground(undefined)}>Remove picture</button>}
      {error && <p role="alert">{error}</p>}
      <p className="muted">It sits behind every screen, softened so text stays readable.</p>
    </>
  )
}
