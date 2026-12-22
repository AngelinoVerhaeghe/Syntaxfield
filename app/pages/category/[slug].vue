<script setup lang="ts">
const route = useRoute()
const slug = computed(() => route.params.slug as string)

const { data: categories } = await useFetch('/api/categories', { key: 'categories' })
const topics = useTopicPick(categories, slug)
const { data: posts } = await useFetch('/api/posts', { query: { category: slug } })

const category = computed(() => categories.value?.find(c => c.slug === slug.value))

if (!category.value) {
  throw createError({ statusCode: 404, statusMessage: 'Category not found', fatal: true })
}

usePageSeo({
  title: category.value?.name,
  description: category.value?.description || `Every Syntaxfield issue about ${category.value?.name}, newest first.`,
  kicker: 'Topic',
  accent: '#dceefa'
})

useSchemaOrg([
  defineBreadcrumb({
    itemListElement: [
      { name: 'Home', item: '/' },
      { name: 'Blog', item: '/blog' },
      { name: category.value?.name ?? 'Topic' }
    ]
  })
])

const directions = ['left', 'up', 'right'] as const
</script>

<template>
  <div>
    <section class="comic-panel comic-rays relative overflow-hidden bg-sky px-6 py-12 [--ray:var(--lavender)] sm:px-10 sm:py-16">
      <div class="halftone pointer-events-none absolute inset-0" aria-hidden="true" />
      <ComicBurst v-reveal="{ from: 'pop', delay: 300 }" text="Whoosh!" color="var(--lemon)" :spikes="15" class="absolute -right-4 -top-4 hidden w-36 text-base sm:block lg:right-6 lg:top-4 lg:w-44 lg:text-lg" />

      <div class="relative max-w-2xl">
        <ComicHeading v-reveal="'down'" as="h1" kicker="Topic">{{ category?.name }}</ComicHeading>
        <p v-reveal="{ from: 'left', delay: 150 }" class="mt-5 text-lg text-ink-soft">
          {{ category?.description || `Every issue about ${category?.name}, newest first.` }}
        </p>
      </div>
    </section>

    <nav v-reveal="{ from: 'up', delay: 100 }" class="mt-10 flex flex-wrap gap-3" aria-label="Topics">
      <PillLink to="/blog">All</PillLink>
      <PillLink v-for="cat in topics" :key="cat.id" :to="`/category/${cat.slug}`" :active="cat.slug === slug">{{ cat.name }}</PillLink>
    </nav>

    <section class="mt-12">
      <div v-if="posts?.length" class="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
        <div v-for="(post, index) in posts" :key="post.id" v-reveal="{ from: directions[index % 3], delay: (index % 3) * 120 }">
          <PostCard :post="post" :index="index" />
        </div>
      </div>
      <EmptyIssues v-else title="Nothing here yet" text="No posts in this topic so far. The first one is on its way!" />
    </section>
  </div>
</template>
