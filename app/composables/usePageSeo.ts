import type { MaybeRefOrGetter } from 'vue'

interface PageSeoOptions {
  // Page title; the "· Syntaxfield" suffix is added by the title template in app.vue
  title?: MaybeRefOrGetter<string | null | undefined>
  description?: MaybeRefOrGetter<string | null | undefined>
  // Big lettering on the social preview card (defaults to the title)
  cardTitle?: string | null
  // Small caption box above it on the card
  kicker?: string | null
  // Background color around the card (hex, see OgImage/Comic.takumi.vue)
  accent?: string
  type?: 'website' | 'article'
}

// One call per public page: title and description, canonical link, Open Graph and
// X/Twitter tags, and a comic-style social preview image.
export function usePageSeo(options: PageSeoOptions = {}) {
  const route = useRoute()
  const site = useSiteConfig()

  const url = computed(() => new URL(route.path, site.url).href.replace(/(.)\/$/, '$1'))
  const title = () => toValue(options.title) || undefined
  const description = () => toValue(options.description) || site.description

  useSeoMeta({
    title,
    description,
    ogTitle: () => title() ?? site.name,
    ogDescription: description,
    ogType: options.type ?? 'website',
    ogUrl: url,
    twitterCard: 'summary_large_image',
    twitterTitle: () => title() ?? site.name,
    twitterDescription: description
  })

  useHead({
    link: [{ rel: 'canonical', href: url }]
  })

  defineOgImage('Comic', {
    title: options.cardTitle || title() || site.name,
    description: description() ?? '',
    kicker: options.kicker ?? 'The Syntaxfield journal',
    accent: options.accent ?? '#e9e0f8'
  })

  // The canonical address, for share links
  return { url }
}
