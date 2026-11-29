<script setup lang="ts">
const route = useRoute()
const slug = computed(() => route.params.slug as string)

const { data: tag, error } = await useFetch(() => `/api/tags/${slug.value}`)
const { data: posts } = await useFetch('/api/posts', { query: { tag: slug } })

if (error.value || !tag.value) {
  throw createError({ statusCode: 404, statusMessage: 'Tag not found', fatal: true })
}

usePageSeo({
  title: `#${tag.value.name}`,
  description: `Every Syntaxfield issue tagged ${tag.value.name}, newest first.`,
  kicker: 'Tag',
  accent: '#fde3d3'
})

useSchemaOrg([
  defineBreadcrumb({
    itemListElement: [
      { name: 'Home', item: '/' },
      { name: 'Blog', item: '/blog' },
      { name: `#${tag.value.name}` }
    ]
  })
])

const directions = ['left', 'up', 'right'] as const
</script>

<template>
  <div>
    <section class="comic-panel comic-rays relative overflow-hidden bg-peach px-6 py-12 [--ray:var(--lavender)] sm:px-10 sm:py-16">
      <div class="halftone pointer-events-none absolute inset-0" aria-hidden="true" />
      <ComicBurst v-reveal="{ from: 'pop', delay: 300 }" text="Zap!" color="var(--lemon)" :spikes="15" class="absolute -right-4 -top-4 hidden w-36 text-base sm:block lg:right-6 lg:top-4 lg:w-44 lg:text-lg" />

      <div class="relative max-w-2xl">
        <ComicHeading v-reveal="'down'" as="h1" kicker="Tag">#{{ tag?.name }}</ComicHeading>
        <p v-reveal="{ from: 'left', delay: 150 }" class="mt-5 text-lg text-ink-soft">
          Every issue tagged {{ tag?.name }}, newest first.
        </p>
      </div>
    </section>

    <PillLink v-reveal="{ from: 'up', delay: 100 }" to="/blog" class="mt-10 shadow-comic-sm">
      <UIcon name="i-lucide-arrow-left" class="transition-transform group-hover:-translate-x-1" />
      All posts
    </PillLink>

    <section class="mt-12">
      <div v-if="posts?.length" class="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
        <div v-for="(post, index) in posts" :key="post.id" v-reveal="{ from: directions[index % 3], delay: (index % 3) * 120 }">
          <PostCard :post="post" :index="index" />
        </div>
      </div>
      <EmptyIssues v-else title="Nothing here yet" text="No posts with this tag so far." />
    </section>
  </div>
</template>
