import { useEffect, type ReactNode } from 'react'

/** A full-screen page on top of the current one, which keeps whatever you were editing. */
export function Sheet({ children }: { children: ReactNode }) {
  useEffect(() => {
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = before
    }
  }, [])
  return (
    <div className="sheet" role="dialog" aria-modal="true">
      <div className="screen screen-sub">{children}</div>
    </div>
  )
}
