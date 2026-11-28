export function formatDate(value: string | Date | null | undefined) {
  if (!value) return ''
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Pastel fills that rotate through a list, so a grid of badges isn't one note
export const pastels = ['bg-lemon', 'bg-mint', 'bg-rose', 'bg-sky', 'bg-peach'] as const

export function pastel(index: number) {
  return pastels[index % pastels.length]
}
