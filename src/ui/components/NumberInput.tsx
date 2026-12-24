import { useState } from 'react'

/** A number box that can be cleared while typing. Accepts a comma as the decimal mark. */
export function NumberInput({ label, value, onChange, decimal, min = 0, max = 999 }: {
  label: string
  value: number
  onChange(value: number): void
  decimal?: boolean
  min?: number
  max?: number
}) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <input
      className="num"
      aria-label={label}
      inputMode={decimal ? 'decimal' : 'numeric'}
      value={draft ?? String(value)}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        const text = e.target.value
        setDraft(text)
        const number = Number(text.replace(',', '.'))
        if (text.trim() && Number.isFinite(number) && number >= min && number <= max) {
          onChange(decimal ? number : Math.round(number))
        }
      }}
      onBlur={() => setDraft(null)}
    />
  )
}
