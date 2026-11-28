<script setup lang="ts">
const { data: posts } = await useFetch('/api/posts', { key: 'posts' })

const featured = computed(() => posts.value?.[0])
const latestPosts = computed(() => posts.value?.slice(1, 4) ?? [])

// Cards slide in from alternating sides
const directions = ['left', 'up', 'right'] as const

useSeoMeta({
  description: 'A knowledge hub for developers: tools, trends, UI, UX and programming languages.'
})
</script>

<template>
  <div>
    <!-- Splash panel -->
    <section class="comic-panel comic-rays relative overflow-hidden bg-lavender px-6 pb-16 pt-24 text-center [--ray:var(--rose)] sm:px-10 sm:py-24 lg:py-28 lg:shadow-comic-lg">
      <div class="halftone pointer-events-none absolute inset-0" aria-hidden="true" />

      <ComicBurst v-reveal="{ from: 'pop', delay: 500 }" text="Pow!" class="absolute left-3 top-4 w-20 text-sm sm:left-8 sm:top-8 sm:w-28 sm:text-base lg:w-32 lg:text-lg" />
      <ComicBurst v-reveal="{ from: 'pop', delay: 700 }" text="Bam!" color="var(--mint)" :spikes="12" class="absolute -bottom-2 right-2 w-20 text-sm sm:bottom-6 sm:right-8 sm:w-28 sm:text-base lg:w-32 lg:text-lg" />

      <div class="relative">
        <p v-reveal="'down'" class="comic-caption -rotate-2 bg-lemon px-4 py-1 tracking-widest sm:text-xl">
          Issue #01 · The Syntaxfield journal
        </p>

        <h1 v-reveal="{ from: 'down', delay: 150 }" class="mt-8">
          <span class="block font-comic text-3xl tracking-widest text-ink-soft sm:text-4xl">Welcome to</span>
          <span class="comic-title block text-7xl text-ink sm:text-8xl lg:text-9xl">Syntaxfield</span>
        </h1>

        <!-- Speech bubble -->
        <div v-reveal="{ from: 'left', delay: 300 }" class="relative mx-auto mt-10 max-w-md rounded-[2rem] border-3 border-line bg-panel px-6 py-4 shadow-comic-sm">
          <p class="text-lg font-semibold sm:text-xl">Tools, trends and tales from the code field.</p>
          <p class="mt-1 text-sm text-ink-soft">
            <span class="dark:hidden">Heroes ship code. These are their stories.</span>
            <span class="hidden dark:inline">Villains read the docs too. These are their secrets.</span>
          </p>
          <span class="absolute -bottom-4 left-1/2 h-7 w-7 -translate-x-1/2 rotate-45 border-b-3 border-r-3 border-line bg-panel" aria-hidden="true" />
        </div>

        <div v-reveal="{ from: 'up', delay: 450 }" class="mt-12">
          <ComicButton text="Read the blog" to="/blog" />
        </div>
      </div>
    </section>

    <!-- Recent article -->
    <section v-if="featured" class="mt-20 lg:mt-28">
      <ComicHeading v-reveal="'left'" kicker="Breaking news">Recent article</ComicHeading>

      <article v-reveal="{ from: 'right', delay: 100 }" class="comic-panel group relative mt-8 grid overflow-visible md:grid-cols-[1.1fr_1fr]">
        <span class="comic-caption absolute -right-3 -top-4 z-10 rotate-6 bg-rose">Hot off the press!</span>

        <div class="flex flex-col p-6 sm:p-8 lg:p-12">
          <div class="flex flex-wrap items-center gap-3">
            <NuxtLink v-if="featured.categorySlug" :to="`/category/${featured.categorySlug}`" class="comic-caption bg-mint shadow-none transition hover:-rotate-2">
              {{ featured.category }}
            </NuxtLink>
            <span class="text-xs font-semibold uppercase tracking-widest text-ink-soft">{{ formatDate(featured.publishedAt) }}</span>
          </div>
          <h3 class="comic-title mt-5 text-4xl text-ink sm:text-5xl">
            <NuxtLink :to="`/posts/${featured.slug}`" class="transition hover:text-lavender-deep">{{ featured.title }}</NuxtLink>
          </h3>
          <p class="mt-5 text-lg leading-relaxed text-ink-soft">{{ featured.excerpt }}</p>
          <div class="mt-8">
            <PillLink :to="`/posts/${featured.slug}`" color="bg-lemon">
              Read the full issue
              <UIcon name="i-lucide-arrow-right" class="transition-transform group-hover:translate-x-1" />
            </PillLink>
          </div>
        </div>

        <NuxtLink :to="`/posts/${featured.slug}`" tabindex="-1" aria-hidden="true" class="relative hidden overflow-hidden rounded-r-[1rem] border-l-3 border-line md:block">
          <img v-if="featured.coverImage" :src="featured.coverImage" alt="" class="h-full w-full object-cover transition duration-500 group-hover:scale-105">
          <div v-else class="comic-rays h-full w-full bg-sky [--ray:var(--panel)]" />
        </NuxtLink>
      </article>
    </section>

    <!-- Latest posts -->
    <section class="mt-20 lg:mt-28">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <ComicHeading v-reveal="'left'" kicker="Fresh issues">Latest posts</ComicHeading>
        <PillLink v-reveal="'right'" to="/blog" color="bg-peach" class="shadow-comic-sm">
          View all
          <UIcon name="i-lucide-arrow-right" class="transition-transform group-hover:translate-x-1" />
        </PillLink>
      </div>

      <div v-if="latestPosts.length" class="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="(post, index) in latestPosts" :key="post.id" v-reveal="{ from: directions[index % 3], delay: index * 120 }">
          <PostCard :post="post" :index="index" />
        </div>
      </div>
      <div v-else-if="!featured" v-reveal="'pop'" class="comic-panel mt-10 p-10 text-center">
        <p class="comic-title text-4xl text-ink">No issues yet</p>
        <p class="mt-3 text-ink-soft">The first one is still at the printer.</p>
      </div>
    </section>
  </div>
</template>
