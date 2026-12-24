/** Theme data only: no CSS or React, so a React Native UI can reuse it. */
export interface ThemeColors {
  bg: string
  card: string
  ink: string
  muted: string
  line: string
  accent: string
  accent2: string
  accent3: string
  /** Text drawn on top of the accent colour. */
  on: string
}

export type ThemeId =
  | 'indigo'
  | 'midnight'
  | 'ocean'
  | 'aurora'
  | 'crimson-gold'
  | 'star-shield'
  | 'web-red'
  | 'night-knight'
  | 'jade-rage'

export interface Theme {
  id: ThemeId
  name: string
  isDark: boolean
  /** Themes with a full-screen backdrop; the others show their photo only in the header. */
  hasBackdrop: boolean
  hasMotion: boolean
  photoCredit: string
  colors: ThemeColors
}

export const THEMES: readonly Theme[] = [
  {
    id: 'indigo', name: 'Indigo', isDark: false, hasBackdrop: false, hasMotion: false,
    photoCredit: 'Mindaugas Vitkus on Unsplash',
    colors: { bg: '#F4F5F9', card: '#FFFFFF', ink: '#14151A', muted: '#5A5F6B', line: '#E3E6EC', accent: '#4F46E5', accent2: '#F97316', accent3: '#94A3B8', on: '#FFFFFF' },
  },
  {
    id: 'midnight', name: 'Midnight', isDark: true, hasBackdrop: true, hasMotion: true,
    photoCredit: 'Salman Sidheek on Unsplash',
    colors: { bg: '#0E1014', card: '#1A1D23', ink: '#F1F2F5', muted: '#A2A8B4', line: '#2C3038', accent: '#8B83FF', accent2: '#FB923C', accent3: '#64748B', on: '#0E1014' },
  },
  {
    id: 'ocean', name: 'Ocean', isDark: true, hasBackdrop: true, hasMotion: true,
    photoCredit: 'Fethi Benattallah on Unsplash',
    colors: { bg: '#071821', card: '#0E2633', ink: '#E6F4FA', muted: '#93B6C6', line: '#1D3B4B', accent: '#38BDF8', accent2: '#F59E0B', accent3: '#4E7385', on: '#071821' },
  },
  {
    id: 'aurora', name: 'Aurora', isDark: true, hasBackdrop: true, hasMotion: true,
    photoCredit: 'Vincent Guth on Unsplash',
    colors: { bg: '#060F17', card: '#0F1E27', ink: '#E9FBF5', muted: '#9CC3B9', line: '#1C3440', accent: '#34D399', accent2: '#C084FC', accent3: '#4F7D74', on: '#05130E' },
  },
  {
    id: 'crimson-gold', name: 'Crimson Gold', isDark: true, hasBackdrop: true, hasMotion: true,
    photoCredit: 'Shane Stagner on Unsplash',
    colors: { bg: '#150A0B', card: '#241315', ink: '#FFF4E8', muted: '#D4B7A9', line: '#3B2326', accent: '#F2B705', accent2: '#EF4444', accent3: '#8C6E6E', on: '#150A0B' },
  },
  {
    id: 'star-shield', name: 'Star Shield', isDark: true, hasBackdrop: true, hasMotion: true,
    photoCredit: 'Adam Neumann on Unsplash',
    colors: { bg: '#0A1128', card: '#141D3D', ink: '#EEF2FF', muted: '#A7B1D2', line: '#26325C', accent: '#60A5FA', accent2: '#F87171', accent3: '#56628A', on: '#0A1128' },
  },
  {
    id: 'web-red', name: 'Web Red', isDark: true, hasBackdrop: true, hasMotion: false,
    photoCredit: 'Christopher Campbell on Unsplash',
    colors: { bg: '#12080A', card: '#211013', ink: '#FFEFF0', muted: '#D6AAB0', line: '#3B1E23', accent: '#FB7185', accent2: '#60A5FA', accent3: '#7A5A5F', on: '#12080A' },
  },
  {
    id: 'night-knight', name: 'Night Knight', isDark: true, hasBackdrop: true, hasMotion: true,
    photoCredit: 'naraa .in.ub on Unsplash',
    colors: { bg: '#0B0B0D', card: '#18181C', ink: '#F4F4F5', muted: '#A1A1AA', line: '#2A2A30', accent: '#FACC15', accent2: '#F97316', accent3: '#52525B', on: '#0B0B0D' },
  },
  {
    id: 'jade-rage', name: 'Jade Rage', isDark: false, hasBackdrop: false, hasMotion: false,
    photoCredit: 'Oskar Kadaksoo on Unsplash',
    colors: { bg: '#F2F7F1', card: '#FFFFFF', ink: '#132013', muted: '#4B5E4B', line: '#DAE6D8', accent: '#15803D', accent2: '#7E22CE', accent3: '#9CA3AF', on: '#FFFFFF' },
  },
]

export const DEFAULT_THEME_ID: ThemeId = 'midnight'

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((theme) => theme.id === value)
}

export function getTheme(id: ThemeId): Theme {
  const theme = THEMES.find((t) => t.id === id)
  if (!theme) throw new Error(`Unknown theme: ${id}`)
  return theme
}
