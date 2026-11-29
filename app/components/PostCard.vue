<script setup lang="ts">
const props = withDefaults(defineProps<{
  post: {
    id: number
    title: string
    slug: string
    excerpt: string | null
    coverImage: string | null
    publishedAt: string | Date | null
    readingMinutes?: number
    category: string | null
  }
  // Rotates through pastel badge colors so a grid of cards isn't one note
  index?: number
}>(), {
  index: 0
})

const excerpt = computed(() => {
  const text = props.post.excerpt ?? ''
  return text.length > 120 ? `${text.slice(0, 120)}…` : text
})
</script>

<template>
  <article class="group comic-panel relative flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:-rotate-1 hover:shadow-comic-lg">
    <!-- Covers are drawn at 1200x630 with text in them, so they're shown whole and nothing sits on top -->
    <NuxtLink :to="`/posts/${post.slug}`" class="block overflow-hidden border-b-3 border-line" tabindex="-1" aria-hidden="true">
      <CoverImage v-if="post.coverImage" :src="post.coverImage" sizes="xs:100vw sm:50vw lg:400px" class="aspect-[40/21] w-full object-cover transition duration-500 group-hover:scale-105" />
      <div v-else class="comic-rays h-32 w-full bg-lavender [--ray:var(--panel)]" />
    </NuxtLink>

    <div class="flex flex-1 flex-col p-6">
      <div class="flex flex-wrap items-center gap-3">
        <span v-if="post.category" :class="pastel(index)" class="comic-caption -rotate-3">{{ post.category }}</span>
        <p class="text-xs font-semibold uppercase tracking-widest text-ink-soft">
          {{ formatDate(post.publishedAt) }}<template v-if="post.readingMinutes"> · {{ post.readingMinutes }} min read</template>
        </p>
      </div>
      <h3 class="mt-3 font-comic text-3xl leading-none tracking-wide text-ink">
        <NuxtLink :to="`/posts/${post.slug}`" class="transition hover:text-lavender-deep">{{ post.title }}</NuxtLink>
      </h3>
      <p class="py-4 text-sm leading-relaxed text-ink-soft">{{ excerpt }}</p>
      <NuxtLink :to="`/posts/${post.slug}`" class="mt-auto inline-flex items-center gap-1 self-start rounded-full border-3 border-line bg-lavender px-4 py-1 font-comic text-lg tracking-wider text-ink transition group-hover:bg-lemon">
        Read more
        <UIcon name="i-lucide-arrow-right" class="transition-transform group-hover:translate-x-1" />
      </NuxtLink>
    </div>
  </article>
</template>
