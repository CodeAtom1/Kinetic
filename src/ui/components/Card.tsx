import type { ReactNode } from 'react'

export function Card({ title, note, children }: { title: string; note?: string; children?: ReactNode }) {
  return (
    <section className="card">
      <div className="card-head">
        <h2>{title}</h2>
        {note && <span className="muted">{note}</span>}
      </div>
      {children}
    </section>
  )
}
