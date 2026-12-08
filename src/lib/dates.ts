export function isoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayISO(now = new Date()): string {
  return isoDate(now)
}

export function addDays(iso: string, delta: number): string {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(year || 0, (month || 1) - 1, day || 1)
  date.setDate(date.getDate() + delta)
  return isoDate(date)
}

export function formatShortDate(iso: string): string {
  const parts = iso.split('-')
  return `${parts[2] ?? ''}/${parts[1] ?? ''}`
}

export function formatLongDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  const formatted = new Date(year || 0, (month || 1) - 1, day || 1).toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}
