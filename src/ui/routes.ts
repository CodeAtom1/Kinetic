import { useEffect, useState } from 'react'

const segments = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)

/** Hash routes such as #/gym/routine/abc. */
export function useRoute(): string[] {
  const [route, setRoute] = useState(segments)
  useEffect(() => {
    const onChange = () => {
      setRoute(segments())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export const go = (path: string) => {
  window.location.hash = `/${path}`
}
