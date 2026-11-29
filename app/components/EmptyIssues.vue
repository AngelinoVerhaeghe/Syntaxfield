<script setup lang="ts">
// Shown wherever a list of posts is still empty
withDefaults(defineProps<{
  title?: string
  text?: string
  burst?: string
}>(), {
  title: 'No posts yet',
  burst: 'Soon!',
  text: 'The first issue is still at the printer. Check back soon!'
})
</script>

<template>
  <div v-reveal="'pop'" class="comic-panel comic-rays relative overflow-hidden bg-lemon px-6 py-14 text-center [--ray:var(--panel)] sm:px-12">
    <div class="halftone pointer-events-none absolute inset-0" aria-hidden="true" />
    <div class="relative">
      <ComicBurst :text="burst" color="var(--rose)" :spikes="13" class="mx-auto w-28 text-lg" />
      <p class="comic-title mt-6 text-4xl text-ink sm:text-5xl">{{ title }}</p>
      <p class="mx-auto mt-3 max-w-md text-ink-soft">{{ text }}</p>
    </div>
  </div>
</template>
