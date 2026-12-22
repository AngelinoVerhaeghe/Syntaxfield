<script setup lang="ts">
// The homepage hero: one comic splash panel per post, rotating like a news carousel.
// The progress bar's CSS animation is the timer (see onFilled): hovering or keyboard focus
// pauses it, and without it (stopped, or reduced motion) the bar is full and nothing rotates.
interface Slide {
  key: string | number
  title: string
  text: string | null
  to: string
  cta: string
  icon: string // Artwork for a slide without a cover
  coverImage?: string | null
  category?: string | null
  categorySlug?: string | null
  publishedAt?: string | Date | null
  readingMinutes?: number
}

const props = defineProps<{
  slides: Slide[]
}>()

// Looks that rotate through the slides: backdrop and ray colors, and the burst on the artwork
const looks = [
  { backdrop: 'bg-lavender [--ray:var(--rose)]', art: 'bg-rose [--ray:var(--lavender)]', burst: 'Pow!', color: 'var(--lemon)' },
  { backdrop: 'bg-rose [--ray:var(--peach)]', art: 'bg-sky [--ray:var(--lavender)]', burst: 'Bam!', color: 'var(--mint)' },
  { backdrop: 'bg-sky [--ray:var(--lavender)]', art: 'bg-mint [--ray:var(--sky)]', burst: 'Zap!', color: 'var(--rose)' },
  { backdrop: 'bg-mint [--ray:var(--sky)]', art: 'bg-lavender [--ray:var(--rose)]', burst: 'Boom!', color: 'var(--peach)' },
  { backdrop: 'bg-lavender [--ray:var(--sky)]', art: 'bg-peach [--ray:var(--rose)]', burst: 'Wham!', color: 'var(--sky)' }
] as const

function look(index: number) {
  return looks[index % looks.length]!
}

const active = ref(0)
const paused = ref(false)
// Keyboard focus inside holds the rotation, so a link can't slide away from under someone
const focusInside = ref(false)
// Start the timer after hydration, so it can't run out before anyone is listening
const ready = ref(false)
onMounted(() => { ready.value = true })

const running = computed(() => ready.value && !paused.value && !focusInside.value)

function go(index: number) {
  active.value = (index + props.slides.length) % props.slides.length
}

function onFilled() {
  go(active.value + 1)
}

function onFocusIn(event: FocusEvent) {
  focusInside.value = (event.target as Element).matches(':focus-visible')
}

function onFocusOut(event: FocusEvent) {
  if (!(event.currentTarget as Element).contains(event.relatedTarget as Node | null)) focusInside.value = false
}

// Swipe left or right on touch screens; mostly vertical moves are scrolling
let touchStart: { x: number, y: number } | undefined

function onTouchStart(event: TouchEvent) {
  const touch = event.touches.length === 1 ? event.touches[0] : undefined
  touchStart = touch && { x: touch.clientX, y: touch.clientY }
}

function onTouchEnd(event: TouchEvent) {
  const touch = event.changedTouches[0]
  if (!touchStart || !touch || props.slides.length < 2) return
  const x = touch.clientX - touchStart.x
  const y = touch.clientY - touchStart.y
  touchStart = undefined
  if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) go(active.value + (x < 0 ? 1 : -1))
}

const controlClass = 'flex size-10 items-center justify-center rounded-xl border-3 border-line bg-panel text-ink shadow-comic-sm transition hover:-translate-y-0.5 hover:bg-lemon active:translate-x-0.5 active:translate-y-0.5 active:shadow-none'
</script>

<template>
  <section
    class="group/hero comic-panel relative touch-pan-y touch-pinch-zoom overflow-hidden lg:shadow-comic-lg"
    aria-roledescription="carousel"
    aria-label="Latest posts"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
  >
    <!-- Action rays, crossfading to the color of the current slide -->
    <div
      v-for="(slide, index) in slides"
      :key="slide.key"
      :class="[look(index).backdrop, index === active ? 'opacity-100' : 'opacity-0']"
      class="comic-rays pointer-events-none absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none"
      aria-hidden="true"
    />
    <div class="halftone pointer-events-none absolute inset-0" aria-hidden="true" />

    <div class="relative p-5 sm:px-8 sm:py-6">
      <!-- The page's main heading, for screen readers and search engines: the slides only have h2s -->
      <h1 class="sr-only">Syntaxfield: tools, trends and tales from the code field</h1>

      <!-- All slides share one grid cell, so the panel is as tall as the tallest and never jumps -->
      <div class="grid" :aria-live="running ? 'off' : 'polite'">
        <div
          v-for="(slide, index) in slides"
          :key="slide.key"
          :class="index === active ? 'visible opacity-100' : ['invisible opacity-0', index < active ? '-translate-x-16 -skew-x-2' : 'translate-x-16 skew-x-2']"
          class="col-start-1 row-start-1 grid min-w-0 items-start gap-5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:grid-cols-2 md:gap-8 lg:gap-12"
          role="group"
          aria-roledescription="slide"
          :aria-label="`${index + 1} of ${slides.length}`"
          :inert="index !== active"
        >
          <div class="min-w-0">
            <div v-if="slide.publishedAt" class="mb-3 flex flex-wrap items-center gap-3">
              <NuxtLink v-if="slide.categorySlug" :to="`/category/${slide.categorySlug}`" class="comic-caption bg-mint shadow-none transition hover:-rotate-2">
                {{ slide.category }}
              </NuxtLink>
              <span class="text-xs font-semibold uppercase tracking-widest text-ink-soft">
                {{ formatDate(slide.publishedAt) }}<template v-if="slide.readingMinutes"> · {{ slide.readingMinutes }} min read</template>
              </span>
            </div>
            <!-- The padding keeps the clamp from cutting off the lettering's shadow -->
            <h2 class="comic-title line-clamp-4 break-words pb-2 pr-2 text-3xl text-ink sm:line-clamp-3 lg:text-4xl xl:text-5xl">
              <NuxtLink :to="slide.to" class="transition hover:text-lavender-deep">{{ slide.title }}</NuxtLink>
            </h2>
            <p v-if="slide.text" class="mt-2 line-clamp-2 max-w-xl font-semibold leading-relaxed text-ink max-sm:hidden lg:text-lg">{{ slide.text }}</p>

            <div class="mt-4 pb-2">
              <ComicButton :text="slide.cta" :to="slide.to" />
            </div>
          </div>

          <!-- Above the text on phones, beside it from md up, with room for the controls below -->
          <div class="relative order-first md:order-last md:pb-16 md:pr-2 md:pt-1" aria-hidden="true">
            <NuxtLink
              :to="slide.to"
              tabindex="-1"
              class="block rotate-1 overflow-hidden rounded-2xl border-3 border-line shadow-comic transition duration-300 hover:rotate-0"
            >
              <CoverImage
                v-if="slide.coverImage"
                :src="slide.coverImage"
                sizes="xs:100vw md:400px lg:520px"
                :priority="index === 0"
                class="aspect-[40/21] w-full object-cover"
              />
              <div v-else :class="look(index).art" class="comic-rays relative flex aspect-[40/21] items-center justify-center">
                <div class="halftone absolute inset-0" />
                <!-- The shadow sits on a wrapper: icons are masks, which would cut off their own -->
                <span class="relative -rotate-6 drop-shadow-[5px_5px_0_var(--title-shadow)]">
                  <UIcon :name="slide.icon" class="block size-24 text-ink lg:size-36" />
                </span>
              </div>
            </NuxtLink>
            <!-- Covers have text in them, so nothing sits on top of those -->
            <ComicBurst v-if="!slide.coverImage" :text="look(index).burst" :color="look(index).color" :spikes="13" class="pointer-events-none absolute -right-2 -top-5 w-20 rotate-6 text-sm lg:-right-4 lg:-top-4 lg:w-28 lg:text-base" />
          </div>
        </div>
      </div>

      <!-- Bottom right, under the cover -->
      <div v-if="slides.length > 1" class="mt-5 flex items-center gap-2 md:absolute md:bottom-8 md:right-8 md:mt-0" role="group" aria-label="Post slides">
        <div class="mr-auto flex items-center md:mr-2">
          <button
            v-for="(slide, index) in slides"
            :key="slide.key"
            type="button"
            class="group/pip px-1 py-3"
            :aria-label="`Show ${slide.title}, slide ${index + 1} of ${slides.length}`"
            :aria-current="index === active ? 'true' : undefined"
            @click="go(index)"
          >
            <span
              :class="index === active ? 'w-10 lg:w-14' : 'w-5 group-hover/pip:bg-lemon'"
              class="block h-3.5 overflow-hidden rounded-full border-3 border-line bg-panel transition-[width] duration-300 motion-reduce:transition-none"
            >
              <span
                v-if="index === active"
                :class="{ 'animate-slide-timer': ready && !paused, '[animation-play-state:paused]': !running }"
                class="block h-full origin-left bg-rose-deep group-hover/hero:[animation-play-state:paused]"
                @animationend="onFilled"
              />
            </span>
          </button>
        </div>

        <!-- Nothing rotates by itself with reduced motion, so there's nothing to pause -->
        <button type="button" :class="controlClass" class="motion-reduce:hidden" :aria-label="paused ? 'Start rotating the posts' : 'Stop rotating the posts'" @click="paused = !paused">
          <!-- Both rendered, so the play icon is already loaded when it's needed -->
          <UIcon v-show="!paused" name="i-lucide-pause" class="size-5" />
          <UIcon v-show="paused" name="i-lucide-play" class="size-5" />
        </button>
        <button type="button" :class="controlClass" aria-label="Previous post" @click="go(active - 1)">
          <UIcon name="i-lucide-chevron-left" class="size-6" />
        </button>
        <button type="button" :class="controlClass" aria-label="Next post" @click="go(active + 1)">
          <UIcon name="i-lucide-chevron-right" class="size-6" />
        </button>
      </div>
    </div>
  </section>
</template>
