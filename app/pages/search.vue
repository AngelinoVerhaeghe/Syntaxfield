<script setup lang="ts">
usePageSeo({
  title: 'Search',
  description: 'Search every Syntaxfield issue: tools, trends, UI, UX and programming languages.',
  kicker: 'Find an issue',
  accent: '#e9e0f8'
})

const route = useRoute()
const router = useRouter()

// What's in the box, and what was last searched (a moment after typing stops).
// The query lives in the URL, so results can be shared and the back button works;
// without JavaScript the form still submits to /search?q=…
const input = ref(typeof route.query.q === 'string' ? route.query.q : '')
const query = ref(input.value.trim())

let timer: ReturnType<typeof setTimeout> | undefined
watch(input, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => query.value = value.trim(), 250)
})
onBeforeUnmount(() => clearTimeout(timer))

watch(query, value => router.replace({ query: value ? { q: value } : {} }))
watch(() => route.query.q, (q) => {
  const value = typeof q === 'string' ? q : ''
  if (value.trim() !== query.value) input.value = query.value = value.trim()
})

const [{ data: results, status }, { data: tags }, { data: posts }, { data: categories }] = await Promise.all([
  useFetch('/api/search', { query: { q: query }, default: () => [] }),
  useFetch('/api/tags', { key: 'tags' }),
  useFetch('/api/posts', { key: 'posts' }),
  useFetch('/api/categories', { key: 'categories' })
])

const noHits = computed(() => !!query.value && status.value !== 'pending' && !results.value.length)

// Something to browse before the first search, and after one that finds nothing
const browsing = computed(() => !query.value || noHits.value)
const latestPosts = computed(() => posts.value?.slice(0, 3) ?? [])
const topics = computed(() => (categories.value ?? [])
  .map(cat => ({ ...cat, posts: posts.value?.filter(post => post.categorySlug === cat.slug).length ?? 0 }))
  .filter(cat => cat.posts))

const field = ref<HTMLInputElement | null>(null)
onMounted(() => {
  if (!input.value) field.value?.focus()
})

function submit() {
  clearTimeout(timer)
  query.value = input.value.trim()
}

const summary = computed(() => {
  if (!query.value) return ''
  const count = results.value.length
  if (status.value === 'pending') return 'Searching…'
  if (!count) return `No issues for "${query.value}"`
  return count === 1 ? `1 issue for "${query.value}"` : `${count === 20 ? 'Top 20' : count} issues for "${query.value}"`
})

const directions = ['left', 'up', 'right'] as const
</script>

<template>
  <div>
    <section class="comic-panel comic-rays relative overflow-hidden bg-lavender px-6 py-12 [--ray:var(--sky)] sm:px-10 sm:py-16">
      <div class="halftone pointer-events-none absolute inset-0" aria-hidden="true" />
      <ComicBurst v-reveal="{ from: 'pop', delay: 300 }" text="Eureka!" color="var(--lemon)" :spikes="15" class="absolute -right-4 -top-4 hidden w-36 text-base sm:block lg:right-6 lg:top-4 lg:w-44 lg:text-lg" />

      <div class="relative max-w-2xl">
        <ComicHeading v-reveal="'down'" as="h1" kicker="Find an issue">Search</ComicHeading>

        <form v-reveal="{ from: 'left', delay: 150 }" role="search" action="/search" class="mt-6" @submit.prevent="submit">
          <label for="search-field" class="sr-only">Search the blog</label>
          <div class="flex items-center gap-3 rounded-2xl border-3 border-line bg-panel px-4 py-2 shadow-comic-sm focus-within:-rotate-1 focus-within:bg-paper transition">
            <UIcon name="i-lucide-search" class="size-6 shrink-0 text-lavender-deep" />
            <input
              id="search-field"
              ref="field"
              v-model="input"
              type="search"
              name="q"
              maxlength="100"
              autocomplete="off"
              placeholder="Try “PHP”, “Rust” or “design”"
              class="min-w-0 flex-1 bg-transparent py-1 text-lg text-ink outline-none placeholder:text-ink-soft"
            >
            <UIcon v-if="status === 'pending' && query" name="i-lucide-loader-circle" class="size-5 shrink-0 animate-spin text-ink-soft" />
          </div>
        </form>

        <!-- Real links, so they also work without JavaScript -->
        <nav v-if="tags?.length" v-reveal="{ from: 'up', delay: 250 }" class="mt-6" aria-label="Suggested searches">
          <p class="font-comic text-xl tracking-wider text-ink">Most used tags</p>
          <ul class="mt-2 flex flex-wrap gap-2">
            <li v-for="tag in tags" :key="tag.slug">
              <PillLink :to="`/search?q=${encodeURIComponent(tag.name)}`" :active="tag.name.toLowerCase() === query.toLowerCase()">{{ tag.name }}</PillLink>
            </li>
          </ul>
        </nav>

        <!-- Always takes up a line (in the panel's padding), so the page doesn't jump while typing -->
        <p class="-mb-6 mt-4 min-h-6 text-ink-soft" aria-live="polite">{{ summary }}</p>
      </div>
    </section>

    <section v-if="query" class="mt-12">
      <div v-if="results.length" class="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
        <div v-for="(post, index) in results" :key="post.id" v-reveal="{ from: directions[index % 3], delay: (index % 3) * 120 }">
          <PostCard :post="post" :index="index" />
        </div>
      </div>
      <EmptyIssues
        v-else-if="noHits"
        title="No hits!"
        burst="Hmm…"
        text="Nothing matches that. Try fewer or shorter words, or have a look around below."
      />
    </section>

    <template v-if="browsing">
      <section v-if="topics.length" class="mt-16 lg:mt-20">
        <ComicHeading v-reveal="'left'" kicker="Just looking?">Browse by topic</ComicHeading>
        <ul :class="{ 'lg:grid-cols-3': topics.length > 2 }" class="mt-8 grid gap-6 sm:grid-cols-2">
          <li v-for="(topic, index) in topics" :key="topic.id" v-reveal="{ from: directions[index % 3], delay: (index % 3) * 120 }">
            <NuxtLink
              :to="`/category/${topic.slug}`"
              :class="pastel(index)"
              class="group comic-panel halftone flex h-full flex-col p-6 transition duration-300 hover:-translate-y-1 hover:-rotate-1 hover:shadow-comic-lg"
            >
              <span class="flex items-center justify-between gap-3">
                <span class="min-w-0 break-words font-comic text-3xl leading-none tracking-wide text-ink">{{ topic.name }}</span>
                <UIcon name="i-lucide-arrow-right" class="size-6 shrink-0 text-ink transition-transform group-hover:translate-x-1" />
              </span>
              <span class="mt-3 text-ink-soft">{{ topic.description || `Every issue about ${topic.name}.` }}</span>
              <span class="mt-auto pt-4 text-xs font-semibold uppercase tracking-widest text-ink-soft">{{ topic.posts }} {{ topic.posts === 1 ? 'issue' : 'issues' }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <section v-if="latestPosts.length" class="mt-16 lg:mt-20">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <ComicHeading v-reveal="'left'" kicker="Fresh issues">Latest posts</ComicHeading>
          <PillLink v-reveal="'right'" to="/blog" color="bg-peach" class="shadow-comic-sm">
            View all
            <UIcon name="i-lucide-arrow-right" class="transition-transform group-hover:translate-x-1" />
          </PillLink>
        </div>
        <div class="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div v-for="(post, index) in latestPosts" :key="post.id" v-reveal="{ from: directions[index % 3], delay: index * 120 }">
            <PostCard :post="post" :index="index" />
          </div>
        </div>
      </section>
    </template>
  </div>
</template>
