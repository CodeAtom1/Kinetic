import { dayLabel } from '../../core/dates/dayLabel'

/** "Thursday, 24 Dec" from a day key, read as local time. */
export const keyLabel = (key: string) => dayLabel(new Date(`${key}T12:00:00`))

export const signed = (kg: number) => (kg > 0 ? `+${kg}` : kg < 0 ? `−${-kg}` : '0')

export const thousands = (n: number) => n.toLocaleString('en-US')
