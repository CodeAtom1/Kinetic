import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { DEFAULT_PROFILE, type Profile } from '../../core/body/profile'
import { removeWeight, setWeight, type WeightEntry } from '../../core/body/weights'
import type { KineticStore, Picture } from '../../core/storage/KineticStore'

interface BodyData {
  profile: Profile
  weights: WeightEntry[]
  background?: Picture
}

interface BodyContextValue extends BodyData {
  storageError: boolean
  /** Address of the user's own background picture, when there is one. */
  backgroundUrl?: string
  updateProfile(change: Partial<Profile>): void
  logWeight(date: string, kg: number): void
  deleteWeight(date: string): void
  setBackground(picture: Picture | undefined): void
}

const BodyContext = createContext<BodyContextValue | null>(null)

export function BodyProvider({ store, children }: { store: KineticStore; children: ReactNode }) {
  const [data, setData] = useState<BodyData | null>(null)
  const [storageError, setStorageError] = useState(false)
  const [backgroundUrl, setBackgroundUrl] = useState<string>()
  const latest = useRef<BodyData>({ profile: DEFAULT_PROFILE, weights: [] })

  useEffect(() => {
    Promise.all([store.getProfile(), store.listWeights(), store.getBackground()]).then(
      ([profile, weights, background]) => {
        latest.current = { profile, weights, background }
        setData(latest.current)
      },
      () => {
        setStorageError(true)
        setData(latest.current)
      },
    )
  }, [store])

  const picture = data?.background
  useEffect(() => {
    if (!picture) return setBackgroundUrl(undefined)
    const url = URL.createObjectURL(new Blob([picture.data], { type: picture.mime }))
    setBackgroundUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [picture])

  if (!data) return null

  const apply = (change: Partial<BodyData>, write: Promise<void>) => {
    latest.current = { ...latest.current, ...change }
    setData(latest.current)
    write.then(
      () => setStorageError(false),
      () => setStorageError(true),
    )
  }
  const saveWeights = (weights: WeightEntry[]) => apply({ weights }, store.saveWeights(weights))

  const value: BodyContextValue = {
    ...data,
    storageError,
    backgroundUrl,
    updateProfile: (change) => {
      const profile = { ...latest.current.profile, ...change }
      apply({ profile }, store.saveProfile(profile))
    },
    logWeight: (date, kg) => saveWeights(setWeight(latest.current.weights, date, kg)),
    deleteWeight: (date) => saveWeights(removeWeight(latest.current.weights, date)),
    setBackground: (background) => apply({ background }, store.setBackground(background)),
  }

  return <BodyContext.Provider value={value}>{children}</BodyContext.Provider>
}

export function useBody(): BodyContextValue {
  const value = useContext(BodyContext)
  if (!value) throw new Error('useBody needs a BodyProvider')
  return value
}
