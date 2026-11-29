<script setup lang="ts">
const { data: posts } = await useFetch('/api/posts', { key: 'posts' })
const { data: categories } = await useFetch('/api/categories', { key: 'categories' })

const featured = computed(() => posts.value?.[0])
const latestPosts = computed(() => posts.value?.slice(1, 4) ?? [])

// Cards slide in from alternating sides
const directions = ['left', 'up', 'right'] as const

usePageSeo({
  description: 'A comic-book style knowledge hub for developers: tools, trends, UI, UX and programming languages.',
  cardTitle: 'Tools, trends and tales from the code field',
  kicker: 'Issue #01 · The Syntaxfield journal'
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
        <div v-reveal="{ from: 'left', delay: 300 }" class="relative mx-auto mt-10 max-w-lg rounded-[2rem] border-3 border-line bg-panel px-6 py-4 shadow-comic-sm">
          <p class="text-balance text-lg font-semibold sm:text-xl">Tools, trends and tales from the code field.</p>
          <p class="mt-1 text-balance text-sm text-ink-soft">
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

    <!-- Welcome word -->
    <section class="mt-20 lg:mt-28">
      <ComicHeading v-reveal="'left'" kicker="Editor's note">Welcome, reader!</ComicHeading>

      <div v-reveal="{ from: 'right', delay: 100 }" class="comic-panel relative mt-8 p-6 sm:p-8 lg:p-12">
        <ComicBurst text="Hello!" color="var(--sky)" :spikes="13" class="absolute -right-4 -top-10 w-24 rotate-12 text-base sm:-right-6 sm:w-28 lg:w-32 lg:text-lg" />

        <div class="prose prose-comic max-w-3xl lg:prose-lg">
          <p>
            Syntaxfield is a corner of the internet for developers. It's where I write about the
            <strong>tools</strong> I use every day, the <strong>trends</strong> worth keeping an eye on,
            ideas around <strong>UI</strong> and <strong>UX</strong>, and the <strong>programming languages</strong>
            that keep this job interesting.
          </p>
          <p>
            Expect practical write-ups, handy snippets and the occasional opinion. New issues land here as soon
            as the ink is dry, so grab a coffee, pick a topic and make yourself at home.
          </p>
        </div>

        <div v-if="categories?.length" class="mt-8 border-t-3 border-dashed border-line/30 pt-6">
          <p class="font-comic text-2xl tracking-wider text-ink">Pick a topic</p>
          <ul class="mt-3 flex flex-wrap gap-2">
            <li v-for="(cat, index) in categories" :key="cat.id">
              <NuxtLink
                :to="`/category/${cat.slug}`"
                :class="pastel(index)"
                class="inline-block rounded-lg border-3 border-line px-3 py-1 font-comic text-lg tracking-wider text-ink shadow-comic-sm transition hover:-translate-y-0.5 hover:-rotate-3 active:translate-y-0 active:shadow-none"
              >
                {{ cat.name }}
              </NuxtLink>
            </li>
          </ul>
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
            <span class="text-xs font-semibold uppercase tracking-widest text-ink-soft">{{ formatDate(featured.publishedAt) }} · {{ featured.readingMinutes }} min read</span>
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

        <!-- The whole cover, framed like a panel: above the text on phones, beside it from md up -->
        <NuxtLink v-if="featured.coverImage" :to="`/posts/${featured.slug}`" tabindex="-1" aria-hidden="true" class="order-first block p-6 pb-0 sm:p-8 sm:pb-0 md:order-last md:self-center md:pb-8 md:pl-0 lg:py-12 lg:pr-12">
          <CoverImage :src="featured.coverImage" sizes="xs:100vw md:50vw lg:520px" class="aspect-[40/21] w-full rounded-xl border-3 border-line object-cover shadow-comic-sm transition duration-500 group-hover:-rotate-1" />
        </NuxtLink>
        <NuxtLink v-else :to="`/posts/${featured.slug}`" tabindex="-1" aria-hidden="true" class="relative hidden overflow-hidden rounded-r-[1rem] border-l-3 border-line md:block">
          <div class="comic-rays h-full w-full bg-sky [--ray:var(--panel)]" />
        </NuxtLink>
      </article>
    </section>

    <!-- Latest posts (or a "coming soon" panel while there are none) -->
    <section v-if="latestPosts.length || !featured" class="mt-20 lg:mt-28">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <ComicHeading v-reveal="'left'" kicker="Fresh issues">Latest posts</ComicHeading>
        <PillLink v-if="latestPosts.length" v-reveal="'right'" to="/blog" color="bg-peach" class="shadow-comic-sm">
          View all
          <UIcon name="i-lucide-arrow-right" class="transition-transform group-hover:translate-x-1" />
        </PillLink>
      </div>

      <div v-if="latestPosts.length" class="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="(post, index) in latestPosts" :key="post.id" v-reveal="{ from: directions[index % 3], delay: index * 120 }">
          <PostCard :post="post" :index="index" />
        </div>
      </div>
      <EmptyIssues v-else class="mt-10" />
    </section>
  </div>
</template>
