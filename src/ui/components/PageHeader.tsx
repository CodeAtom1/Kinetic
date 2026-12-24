import type { ReactNode } from 'react'
import { Icon } from './Icon'

export function PageHeader({ title, subtitle, onBack, children }: {
  title: string
  subtitle?: string
  onBack(): void
  children?: ReactNode
}) {
  return (
    <header className="page-head">
      <button className="round" aria-label="Back" onClick={onBack}>
        <Icon path="M15 6l-6 6 6 6" size={20} />
      </button>
      <div className="grow">
        <h1 className="h1-small">{title}</h1>
        {subtitle && <div className="muted">{subtitle}</div>}
      </div>
      {children}
    </header>
  )
}
