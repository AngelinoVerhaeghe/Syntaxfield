<script setup lang="ts">
usePageSeo({
  title: 'About',
  description: 'What Syntaxfield is about: a comic-book style blog for developers about tools, trends, UI, UX and programming languages.',
  kicker: 'Behind the panels',
  accent: '#fde3d3'
})

const topics = [
  { title: 'Tools', text: 'Editors, CLIs and services that make the daily work smoother.', icon: 'i-lucide-wrench', color: 'bg-lemon' },
  { title: 'Trends', text: "What's new in web development, and what's worth your time.", icon: 'i-lucide-trending-up', color: 'bg-mint' },
  { title: 'UI & UX', text: 'Interfaces that look good and feel even better to use.', icon: 'i-lucide-palette', color: 'bg-rose' },
  { title: 'Languages', text: 'Tips, tricks and deep dives into the languages we write.', icon: 'i-lucide-code-xml', color: 'bg-sky' }
]

const directions = ['left', 'up', 'up', 'right'] as const
</script>

<template>
  <div>
    <section class="comic-panel comic-rays relative overflow-hidden bg-peach px-6 py-12 [--ray:var(--lemon)] sm:px-10 sm:py-16">
      <div class="halftone pointer-events-none absolute inset-0" aria-hidden="true" />
      <ComicBurst v-reveal="{ from: 'pop', delay: 300 }" text="Hey!" color="var(--sky)" :spikes="13" class="absolute -right-4 -top-4 hidden w-32 text-base sm:block lg:right-6 lg:top-4 lg:w-40 lg:text-lg" />

      <div class="relative max-w-2xl">
        <ComicHeading v-reveal="'down'" as="h1" kicker="Behind the panels">About</ComicHeading>
        <p v-reveal="{ from: 'left', delay: 150 }" class="mt-5 text-lg text-ink-soft">
          Syntaxfield is a blog for developers who like their knowledge short, practical and a little bit fun.
        </p>
      </div>
    </section>

    <section class="mt-16 grid gap-8 lg:mt-20 lg:grid-cols-[1.3fr_1fr]">
      <div v-reveal="'left'" class="comic-panel p-6 sm:p-8 lg:p-10">
        <h2 class="comic-title text-4xl text-ink">The idea</h2>
        <div class="prose prose-comic mt-4 max-w-none">
          <p>
            Every post is an "issue": a focused story about one thing worth knowing. No endless intros,
            just what it is, why it matters and how to use it.
          </p>
          <p>
            Read it in hero mode by day or villain mode by night. The content is the same, only the lair changes.
          </p>
        </div>
      </div>

      <div v-reveal="'right'" class="comic-panel bg-lavender p-6 sm:p-8 lg:p-10">
        <h2 class="comic-title text-4xl text-ink">Say hi</h2>
        <p class="mt-4 text-ink-soft">
          Spotted a mistake or have an idea for an issue? Feedback is always welcome.
        </p>
        <div class="mt-8">
          <ComicButton to="/blog" text="Start reading" />
        </div>
      </div>
    </section>

    <section class="mt-20 lg:mt-28">
      <ComicHeading v-reveal="'left'" kicker="In every issue">What you'll find</ComicHeading>
      <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="(topic, index) in topics"
          :key="topic.title"
          v-reveal="{ from: directions[index], delay: index * 100 }"
        >
          <div class="comic-panel h-full p-6 transition duration-300 hover:-translate-y-1 hover:-rotate-1 hover:shadow-comic-lg">
            <span :class="topic.color" class="flex h-12 w-12 -rotate-6 items-center justify-center rounded-xl border-3 border-line text-ink shadow-comic-sm">
              <UIcon :name="topic.icon" class="size-6" />
            </span>
            <h3 class="mt-5 font-comic text-3xl tracking-wide text-ink">{{ topic.title }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-ink-soft">{{ topic.text }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
