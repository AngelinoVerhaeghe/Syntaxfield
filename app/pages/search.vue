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

const { data: results, status } = await useFetch('/api/search', {
  query: { q: query },
  default: () => []
})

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

        <p class="mt-4 min-h-6 text-ink-soft" aria-live="polite">{{ summary }}</p>
      </div>
    </section>

    <section class="mt-12">
      <div v-if="results.length" class="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
        <div v-for="(post, index) in results" :key="post.id" v-reveal="{ from: directions[index % 3], delay: (index % 3) * 120 }">
          <PostCard :post="post" :index="index" />
        </div>
      </div>
      <EmptyIssues
        v-else-if="query && status !== 'pending'"
        title="No hits!"
        burst="Hmm…"
        text="Nothing matches that. Try fewer or shorter words, or browse the blog instead."
      />
    </section>
  </div>
</template>
