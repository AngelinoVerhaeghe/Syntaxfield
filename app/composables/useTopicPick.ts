import type { MaybeRefOrGetter } from 'vue'

interface Topic {
  slug: string
  posts: number
}

const MAX_TOPICS = 5

// 0 until the page has loaded (see plugins/topic-pick.client.ts), then a random number
// that lasts until the next refresh
export const useTopicSeed = () => useState('topic-seed', () => 0)

// A slug's place in the draw: looks random, but is the same everywhere on the page
function draw(slug: string, seed: number) {
  let hash = seed
  for (const char of slug) hash = Math.imul(hash ^ char.codePointAt(0)!, 0x5BD1E995)
  hash = Math.imul(hash ^ (hash >>> 15), 0x2C1B3C6D)
  hash = Math.imul(hash ^ (hash >>> 12), 0x297A2D39)
  return (hash ^ (hash >>> 15)) >>> 0
}

// Up to five topics that have something to read: a different pick after every refresh, in
// their usual order. `current` (the topic being viewed) is always one of them. The search
// page lists every topic, so the ones left out can still be found.
export function useTopicPick<T extends Topic>(topics: MaybeRefOrGetter<T[] | null | undefined>, current?: MaybeRefOrGetter<string>) {
  const seed = useTopicSeed()

  return computed(() => {
    const viewing = toValue(current)
    const available = (toValue(topics) ?? []).filter(topic => topic.posts || topic.slug === viewing)
    if (available.length <= MAX_TOPICS) return available

    const order = seed.value ? available.toSorted((a, b) => draw(a.slug, seed.value) - draw(b.slug, seed.value)) : available
    // A set, so the current topic isn't counted twice
    const slugs = [...new Set([viewing, ...order.map(topic => topic.slug)])].filter(Boolean).slice(0, MAX_TOPICS)
    return available.filter(topic => slugs.includes(topic.slug))
  })
}
