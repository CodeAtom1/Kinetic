import type { CSSProperties } from 'react'
import type { Theme, ThemeId } from '../../core/themes/themes'

export const photoUrl = (id: ThemeId) => `${import.meta.env.BASE_URL}themes/${id}.jpg`

/** Crop position of each photo, taken from the mockups. */
export const PHOTO_POSITION: Record<ThemeId, string> = {
  indigo: 'center 70%',
  midnight: 'center',
  ocean: 'center',
  aurora: '45% center',
  'crimson-gold': 'center 55%',
  'star-shield': 'center 45%',
  'web-red': 'center 30%',
  'night-knight': 'center 60%',
  'jade-rage': 'center',
}

export function cssVariables(theme: Theme): CSSProperties {
  return Object.fromEntries(Object.entries(theme.colors).map(([name, value]) => [`--${name}`, value])) as CSSProperties
}

/** A photo darkened at the bottom so white text stays readable. */
export function shadedPhoto(id: ThemeId): CSSProperties {
  return {
    backgroundImage: `linear-gradient(to top, rgba(0,0,0,.62), rgba(0,0,0,.08)), url(${photoUrl(id)})`,
    backgroundPosition: PHOTO_POSITION[id],
    backgroundSize: 'cover',
  }
}

export const exercisePhotoUrl = (id: string) => `${import.meta.env.BASE_URL}exercises/${id}.jpg`
export const drawingUrl = (id: string, pose: 1 | 2) => `${import.meta.env.BASE_URL}exercises/drawings/${id}-${pose}.jpg`
