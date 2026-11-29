<script setup lang="ts">
// A post's cover (1200x630), resized per screen by Vercel's image optimization and
// served as WebP or AVIF (see `image` in nuxt.config.ts). If Vercel ever refuses to
// resize it, for example over the plan's monthly limit, the original file is shown
// instead, so a cover never goes missing.
defineOptions({ inheritAttrs: false })

withDefaults(defineProps<{
  src: string
  alt?: string
  // Rendered width per breakpoint, so the browser picks the smallest file that's sharp
  sizes: string
  // The cover at the top of a post is the largest thing on screen: load it first
  priority?: boolean
}>(), {
  alt: ''
})

const failed = ref(false)
</script>

<template>
  <img
    v-if="failed"
    v-bind="$attrs"
    :src="src"
    :alt="alt"
    width="1200"
    height="630"
    :loading="priority ? 'eager' : 'lazy'"
    decoding="async"
  >
  <NuxtImg
    v-else
    v-bind="$attrs"
    :src="src"
    :alt="alt"
    :sizes="sizes"
    width="1200"
    height="630"
    :loading="priority ? 'eager' : 'lazy'"
    :fetchpriority="priority ? 'high' : undefined"
    :preload="priority ? { fetchPriority: 'high' } : false"
    decoding="async"
    @error="failed = true"
  />
</template>
